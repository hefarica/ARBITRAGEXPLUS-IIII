import os
import sys
import time
import json
import requests
from datetime import datetime, timezone
from typing import List, Dict, Any
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
import redis

# Configuración de Redis
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", "6379"))
REDIS_DB = int(os.getenv("REDIS_DB", "0"))

class RedisClient:
    """Cliente para interactuar con Redis"""
    def __init__(self):
        self.client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=REDIS_DB, decode_responses=True)

    def set_json(self, key: str, data: Dict[str, Any], ex: int = 3600):
        """Almacenar datos JSON en Redis con expiración"""
        try:
            self.client.setex(key, ex, json.dumps(data))
            # print(f"[INFO] Datos almacenados en Redis para la clave: {key}")
        except Exception as e:
            print(f"[ERROR] Error al escribir en Redis para la clave {key}: {e}")

    def get_json(self, key: str) -> Dict[str, Any] | None:
        """Obtener datos JSON de Redis"""
        try:
            data = self.client.get(key)
            if data:
                return json.loads(data)
            return None
        except Exception as e:
            print(f"[ERROR] Error al leer de Redis para la clave {key}: {e}")
            return None




# Configuración
SPREADSHEET_ID = os.getenv("SPREADSHEET_ID", "")
SERVICE_ACCOUNT_FILE = os.getenv("GOOGLE_APPLICATION_CREDENTIALS", "keys/gsheets-sa.json")
SCOPES = ["https://www.googleapis.com/auth/spreadsheets"]

# APIs externas
DEFILLAMA_PROTOCOLS_URL = "https://api.llama.fi/protocols"
DEFILLAMA_TVL_URL = "https://api.llama.fi/tvl"
DEFILLAMA_CHAINS_URL = "https://api.llama.fi/v2/chains"
COINGECKO_PRICE_URL = "https://api.coingecko.com/api/v3/simple/price"

# Configuración de cadenas soportadas (PublicNode/LlamaNodes)
SUPPORTED_CHAINS = [
    {"chain_id": 1, "name": "Ethereum", "rpc": "https://ethereum-rpc.publicnode.com"},
    {"chain_id": 56, "name": "BSC", "rpc": "https://bsc-rpc.publicnode.com"},
    {"chain_id": 137, "name": "Polygon", "rpc": "https://polygon-bor-rpc.publicnode.com"},
    {"chain_id": 42161, "name": "Arbitrum", "rpc": "https://arbitrum-one-rpc.publicnode.com"},
    {"chain_id": 8453, "name": "Base", "rpc": "https://base-rpc.publicnode.com"},
    {"chain_id": 10, "name": "Optimism", "rpc": "https://optimism-rpc.publicnode.com"}
]

class SheetsWriter:
    """Cliente para escribir en Google Sheets"""
    
    def __init__(self, spreadsheet_id: str):
        self.spreadsheet_id = spreadsheet_id
        self.service = self._build_service()
    
    def _build_service(self):
        """Construir servicio de Google Sheets API"""
        try:
            creds = service_account.Credentials.from_service_account_file(
                SERVICE_ACCOUNT_FILE, scopes=SCOPES
            )
            return build("sheets", "v4", credentials=creds)
        except Exception as e:
            print(f"[ERROR] No se pudo construir el servicio de Sheets: {e}")
            sys.exit(1)
    
    def write_range(self, range_name: str, values: List[List[Any]]):
        """Escribir valores en un rango de la hoja"""
        try:
            body = {"values": values}
            result = self.service.spreadsheets().values().update(
                spreadsheetId=self.spreadsheet_id,
                range=range_name,
                valueInputOption="RAW",
                body=body
            ).execute()
            print(f"[INFO] Escritura exitosa en {range_name}: {result.get("updatedCells")} celdas")
            return result
        except HttpError as error:
            print(f"[ERROR] Error al escribir en {range_name}: {error}")
            return None
    
    def clear_range(self, range_name: str):
        """Limpiar un rango de la hoja"""
        try:
            self.service.spreadsheets().values().clear(
                spreadsheetId=self.spreadsheet_id,
                range=range_name
            ).execute()
            print(f"[INFO] Rango {range_name} limpiado")
        except HttpError as error:
            print(f"[ERROR] Error al limpiar {range_name}: {error}")


class DataCollector:
    """Recolector de datos de fuentes externas"""
    
    def __init__(self, redis_client: RedisClient):
        self.redis_client = redis_client
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": "ARBITRAGEXPLUS-Collector/1.0"
        })
    
    def fetch_dex_candidates(self) -> List[Dict[str, Any]]:
        """Obtener candidatos de DEX desde DeFiLlama"""
        print("[INFO] Obteniendo candidatos de DEX desde DeFiLlama...")
        try:
            response = self.session.get(DEFILLAMA_PROTOCOLS_URL, timeout=15)
            response.raise_for_status()
            data = response.json()
            
            # Filtrar solo DEXs
            dexs = [p for p in data if p.get("category") == "Dexes"]
            
            # Normalizar datos
            candidates = []
            for dex in dexs[:100]:  # Limitar a 100 para evitar sobrecarga
                for chain in dex.get("chains", []):
                    chain_id = self._get_chain_id(chain)
                    if chain_id:
                        candidates.append({
                            "chain_id": chain_id,
                            "dex_name": dex.get("name", ""),
                            "router": "",  # Placeholder, se obtendría de otra fuente
                            "factory": "",  # Placeholder
                            "tvl_usd": dex.get("tvl", 0),
                            "vol_24h_usd": dex.get("change_1d", 0) * dex.get("tvl", 0) / 100 if dex.get("change_1d") else 0,
                            "confidence_pct": self._calculate_confidence(dex)
                        })
            
            print(f"[INFO] Obtenidos {len(candidates)} candidatos de DEX")
            return candidates
        except Exception as e:
            print(f"[ERROR] Error al obtener DEX candidates: {e}")
            return []
    
    def fetch_chains_tvl(self) -> List[Dict[str, Any]]:
        """Obtener TVL por cadena desde DeFiLlama"""
        print("[INFO] Obteniendo TVL por cadena...")
        try:
            response = self.session.get(DEFILLAMA_CHAINS_URL, timeout=15)
            response.raise_for_status()
            data = response.json()
            
            chains_data = []
            for chain in data:
                chain_id = self._get_chain_id(chain.get("name", ""))
                if chain_id:
                    chains_data.append({
                        "chain_id": chain_id,
                        "name": chain.get("name", ""),
                        "tvl_usd": chain.get("tvl", 0),
                        "protocols": chain.get("protocols", 0)
                    })
            
            print(f"[INFO] Obtenidos datos de {len(chains_data)} cadenas")
            return chains_data
        except Exception as e:
            print(f"[ERROR] Error al obtener chains TVL: {e}")
            return []
    
    def check_rpc_latency(self, chains: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Verificar latencia de RPCs"""
        print("[INFO] Verificando latencia de RPCs...")
        results = []
        
        for chain in chains:
            start = time.time()
            try:
                # Ping básico (RPC eth_blockNumber)
                payload = {
                    "jsonrpc": "2.0",
                    "id": 1,
                    "method": "eth_blockNumber",
                    "params": []
                }
                response = self.session.post(chain["rpc"], json=payload, timeout=2)
                ok = response.status_code == 200
                latency_ms = int((time.time() - start) * 1000)
            except Exception:
                ok = False
                latency_ms = 9999
            
            results.append({
                "chain_id": chain["chain_id"],
                "name": chain["name"],
                "provider": "PublicNode",
                "region": "auto",
                "latency_ms": latency_ms,
                "status": "ACTIVO" if ok else "DETENIDO"
            })
        
        print(f"[INFO] Verificadas {len(results)} RPCs")
        return results
    
    def fetch_assets_raw(self) -> List[Dict[str, Any]]:
        """Obtener assets crudos (simulado)"""
        print("[INFO] Obteniendo assets crudos...")
        # En producción, esto vendría de tokenlists/DeFiLlama
        assets = [
            {
                "chain_id": 1,
                "symbol": "ETH",
                "address": "0x0000000000000000000000000000000000000000",
                "decimals": 18,
                "tvl_usd": 50000000000,
                "vol_24h_usd": 10000000000,
                "stable": False,
                "rug_score": 0
            },
            {
                "chain_id": 1,
                "symbol": "USDC",
                "address": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
                "decimals": 6,
                "tvl_usd": 30000000000,
                "vol_24h_usd": 8000000000,
                "stable": True,
                "rug_score": 0
            },
            {
                "chain_id": 56,
                "symbol": "WBNB",
                "address": "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
                "decimals": 18,
                "tvl_usd": 5000000000,
                "vol_24h_usd": 1000000000,
                "stable": False,
                "rug_score": 5
            }
        ]
        print(f"[INFO] Obtenidos {len(assets)} assets")
        return assets
    
    def _query_subgraph(self, url: str, query: str) -> Dict[str, Any]:
        """Ejecuta una consulta GraphQL a un subgraph."""
        try:
            response = self.session.post(url, json={"query": query}, timeout=15)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            print(f"[ERROR] Error al consultar subgraph {url}: {e}")
            return {}

    def fetch_pools_raw(self) -> List[Dict[str, Any]]:
        """Obtener pools crudos desde Subgraphs"""
        print("[INFO] Obteniendo pools crudos desde Subgraphs...")
        all_pools = []

        subgraph_configs = {
            "Ethereum": {
                "chain_id": 1,
                "uniswap_v3": "https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3",
                "uniswap_v2": "https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v2"
            },
            "BSC": {
                "chain_id": 56,
                "pancakeswap_v3": "https://api.thegraph.com/subgraphs/name/pancakeswap/exchange-v3-bsc",
                "pancakeswap_v2": "https://api.thegraph.com/subgraphs/name/pancakeswap/exchange-v2"
            },
            "Polygon": {
                "chain_id": 137,
                "uniswap_v3": "https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3-polygon",
                "quickswap_v2": "https://api.thegraph.com/subgraphs/name/sameepsi/quickswap"
            },
            "Arbitrum": {
                "chain_id": 42161,
                "uniswap_v3": "https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3-arbitrum",
                "sushiswap_v2": "https://api.thegraph.com/subgraphs/name/sushiswap/arbitrum-exchange"
            },
            "Base": {
                "chain_id": 8453,
                "uniswap_v3": "https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3-base"
            },
            "Optimism": {
                "chain_id": 10,
                "uniswap_v3": "https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3-optimism"
            }
        }

        for chain_name, config in subgraph_configs.items():
            chain_id = config["chain_id"]
            print(f"[INFO] Obteniendo pools para {chain_name} (Chain ID: {chain_id})...")

            # Uniswap V3 / PancakeSwap V3 Query
            for dex_type in ["uniswap_v3", "pancakeswap_v3"]:
                subgraph_url = config.get(dex_type)
                if subgraph_url:
                    query = """
                    {
                      pools(first: 100, orderBy: totalValueLockedUSD, orderDirection: desc) {
                        id
                        token0 {
                          symbol
                          id
                          decimals
                        }
                        token1 {
                          symbol
                          id
                          decimals
                        }
                        feeTier
                        totalValueLockedUSD
                        volumeUSD
                      }
                    }
                    """
                    result = self._query_subgraph(subgraph_url, query)
                    if result and "data" in result and "pools" in result["data"]:
                        for pool_data in result["data"]["pools"]:
                            all_pools.append({
                                "pool_address": pool_data["id"],
                                "chain_id": chain_id,
                                "dex_name": dex_type.replace("_", "-").upper(),
                                "token0": pool_data["token0"]["symbol"],
                                "token1": pool_data["token1"]["symbol"],
                                "fee": int(pool_data["feeTier"]) / 10000, # Convertir a porcentaje
                                "liq_usd": float(pool_data["totalValueLockedUSD"]),
                                "vol_7h_usd": float(pool_data["volumeUSD"]) / 3, # Estimación simple
                                "vol_24h_usd": float(pool_data["volumeUSD"]),
                                "risk_level": "Bajo" # Placeholder, se refinará con anti-rug
                            })

            # Uniswap V2 / PancakeSwap V2 / Quickswap V2 / SushiSwap V2 Query
            for dex_type in ["uniswap_v2", "pancakeswap_v2", "quickswap_v2", "sushiswap_v2"]:
                subgraph_url = config.get(dex_type)
                if subgraph_url:
                    query = """
                    {
                      pairs(first: 100, orderBy: reserveUSD, orderDirection: desc) {
                        id
                        token0 {
                          symbol
                          id
                          decimals
                        }
                        token1 {
                          symbol
                          id
                          decimals
                        }
                        reserveUSD
                        volumeUSD
                      }
                    }
                    """
                    result = self._query_subgraph(subgraph_url, query)
                    if result and "data" in result and "pairs" in result["data"]:
                        for pair_data in result["data"]["pairs"]:
                            all_pools.append({
                                "pool_address": pair_data["id"],
                                "chain_id": chain_id,
                                "dex_name": dex_type.replace("_", "-").upper(),
                                "token0": pair_data["token0"]["symbol"],
                                "token1": pair_data["token1"]["symbol"],
                                "fee": 0.003, # V2 typically 0.3%
                                "liq_usd": float(pair_data["reserveUSD"]),
                                "vol_7h_usd": float(pair_data["volumeUSD"]) / 3, # Estimación simple
                                "vol_24h_usd": float(pair_data["volumeUSD"]),
                                "risk_level": "Bajo" # Placeholder, se refinará con anti-rug
                            })

        print(f"[INFO] Obtenidos {len(all_pools)} pools de Subgraphs")
        return all_pools
    
    def _get_chain_id(self, chain_name: str) -> int:
        """Mapear nombre de cadena a chain_id"""
        mapping = {
            "Ethereum": 1,
            "BSC": 56,
            "Polygon": 137,
            "Arbitrum": 42161,
            "Base": 8453,
            "Optimism": 10
        }
        return mapping.get(chain_name, 0)
    
    def _calculate_confidence(self, dex: Dict[str, Any]) -> float:
        """Calcular confianza heurística del DEX"""
        # Heurística simple basada en TVL y edad
        tvl = dex.get("tvl", 0)
        if tvl > 1000000000:  # > $1B
            return 95.0
        elif tvl > 100000000:  # > $100M
            return 85.0
        elif tvl > 10000000:  # > $10M
            return 70.0
        else:
            return 50.0

    def check_contract_safety(self, chain_id: int, contract_address: str) -> Dict[str, Any]:
        """Verifica la seguridad de un contrato (honeypot, rug pull, etc.) usando APIs externas o heurísticas.
        Esto es un placeholder y en un entorno real usaría servicios como GoPlus Security o análisis on-chain.
        """
        print(f"[INFO] Verificando seguridad del contrato {contract_address} en Chain ID {chain_id}...")
        # Simulación de verificación de seguridad
        safety_score = 100 # Asumimos seguro por defecto
        is_honeypot = False
        is_proxy = False
        has_mint_function = False
        is_upgradable = False
        
        # Lógica de ejemplo para simular riesgos
        if "0x00000" in contract_address: # Ejemplo de dirección de contrato sospechosa
            safety_score = 20
            is_honeypot = True
        elif "0x12345" in contract_address: # Ejemplo de dirección de contrato con proxy
            safety_score = 60
            is_proxy = True
            is_upgradable = True
        
        risk_level = "Bajo"
        if safety_score < 50:
            risk_level = "Alto"
        elif safety_score < 80:
            risk_level = "Medio"
            
        return {
            "safety_score": safety_score,
            "is_honeypot": is_honeypot,
            "is_proxy": is_proxy,
            "has_mint_function": has_mint_function,
            "is_upgradable": is_upgradable,
            "risk_level": risk_level
        }

    def analyze_whale_concentration(self, chain_id: int, token_address: str) -> Dict[str, Any]:
        """Analiza la concentración de ballenas para un token dado.
        Esto es un placeholder y en un entorno real usaría APIs de exploradores de bloques o servicios de datos on-chain.
        """
        print(f"[INFO] Analizando concentración de ballenas para {token_address} en Chain ID {chain_id}...")
        # Simulación de análisis de concentración de ballenas
        top_10_holders_pct = 0.0
        
        if "0x00000" in token_address: # Ejemplo de token con alta concentración
            top_10_holders_pct = 70.0
        elif "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48" in token_address: # USDC, baja concentración
            top_10_holders_pct = 15.0
        else:
            top_10_holders_pct = 30.0 # Valor por defecto
            
        concentration_risk = "Bajo"
        if top_10_holders_pct > 50:
            concentration_risk = "Alto"
        elif top_10_holders_pct > 30:
            concentration_risk = "Medio"
            
        return {
            "top_10_holders_pct": top_10_holders_pct,
            "concentration_risk": concentration_risk
        }

def main():
    """Función principal del colector"""
    sheets = SheetsWriter(SPREADSHEET_ID)
    redis_client = RedisClient()
    collector = DataCollector(redis_client)


    while True:
        timestamp = datetime.now(timezone.utc).isoformat()
        print(f"\n[INFO] Iniciando ciclo de recolección: {timestamp}")
        try:
            # 1. Obtener TVL por cadena
            chains_tvl = collector.fetch_chains_tvl()
            if chains_tvl:
                collector.redis_client.set_json("chains_tvl", chains_tvl)
                header = [["chain_id", "name", "tvl_usd", "protocols"]]
                rows = [[c["chain_id"], c["name"], c["tvl_usd"], c["protocols"]] for c in chains_tvl]
                sheets.clear_range("01_CHAINS_TVL!A1:D1000")
                sheets.write_range("01_CHAINS_TVL!A1", header + rows)
            
            # 2. Verificar latencia RPC
            rpc_latency = collector.check_rpc_latency(SUPPORTED_CHAINS)
            if rpc_latency:
                collector.redis_client.set_json("rpc_latency", rpc_latency)
                header = [["chain_id", "name", "provider", "region", "latency_ms", "status"]]
                rows = [[
                    r["chain_id"], r["name"], r["provider"], r["region"],
                    r["latency_ms"], r["status"]
                ] for r in rpc_latency]
                
                sheets.clear_range("07_RPC_LATENCY!A1:F1000")
                sheets.write_range("07_RPC_LATENCY!A1", header + rows)
            
            # 3. Recolectar assets
            assets = collector.fetch_assets_raw()
            if assets:
                collector.redis_client.set_json("assets_raw", assets)
                header = [["chain_id", "symbol", "address", "decimals", "tvl_usd", "vol_24h_usd", "stable", "rug_score"]]
                rows = [[
                    a["chain_id"], a["symbol"], a["address"], a["decimals"],
                    a["tvl_usd"], a["vol_24h_usd"], a["stable"], a["rug_score"]
                ] for a in assets]
                
                sheets.clear_range("23_ASSETS_RAW!A1:H1000")
                sheets.write_range("23_ASSETS_RAW!A1", header + rows)
            
            # 4. Recolectar pools (ahora desde Subgraphs)
            pools = collector.fetch_pools_raw()
            if pools:
                # Integrar verificación de seguridad y concentración de ballenas para cada pool/token
                processed_pools = []
                for p in pools:
                    # Asumiendo que token0 y token1 son los tokens principales del pool
                    # Esto es una simplificación, en un caso real se verificarían los contratos de los tokens
                    safety_token0 = collector.check_contract_safety(p["chain_id"], p["token0_address"] if "token0_address" in p else "0x0") # Placeholder
                    safety_token1 = collector.check_contract_safety(p["chain_id"], p["token1_address"] if "token1_address" in p else "0x0") # Placeholder
                    whale_concentration_token0 = collector.analyze_whale_concentration(p["chain_id"], p["token0_address"] if "token0_address" in p else "0x0") # Placeholder
                    whale_concentration_token1 = collector.analyze_whale_concentration(p["chain_id"], p["token1_address"] if "token1_address" in p else "0x0") # Placeholder

                    # Actualizar risk_level basado en las verificaciones
                    # Lógica simplificada: si alguno es alto, el pool es alto riesgo
                    if safety_token0["risk_level"] == "Alto" or safety_token1["risk_level"] == "Alto" or \
                       whale_concentration_token0["concentration_risk"] == "Alto" or whale_concentration_token1["concentration_risk"] == "Alto":
                        p["risk_level"] = "Alto"
                    elif safety_token0["risk_level"] == "Medio" or safety_token1["risk_level"] == "Medio" or \
                         whale_concentration_token0["concentration_risk"] == "Medio" or whale_concentration_token1["concentration_risk"] == "Medio":
                        p["risk_level"] = "Medio"
                    else:
                        p["risk_level"] = "Bajo"
                    
                    # Añadir detalles de seguridad y concentración al pool (o a una hoja separada si es muy detallado)
                    p["token0_safety_score"] = safety_token0["safety_score"]
                    p["token1_safety_score"] = safety_token1["safety_score"]
                    p["token0_whale_concentration"] = whale_concentration_token0["top_10_holders_pct"]
                    p["token1_whale_concentration"] = whale_concentration_token1["top_10_holders_pct"]
                    processed_pools.append(p)
                collector.redis_client.set_json("pools_raw", processed_pools)
                header = [["pool_address", "chain_id", "dex_name", "token0", "token1", "fee", "liq_usd", "vol_7h_usd", "vol_24h_usd", "risk_level", "token0_safety_score", "token1_safety_score", "token0_whale_concentration", "token1_whale_concentration"]]
                rows = [[
                    p["pool_address"], p["chain_id"], p["dex_name"], p["token0"], p["token1"],
                    p["fee"], p["liq_usd"], p["vol_7h_usd"], p["vol_24h_usd"], p["risk_level"],
                    p["token0_safety_score"], p["token1_safety_score"], p["token0_whale_concentration"], p["token1_whale_concentration"]
                ] for p in processed_pools]
                
                sheets.clear_range("25_POOLS_RAW!A1:N1000") # Ajustar rango para nuevas columnas
                sheets.write_range("25_POOLS_RAW!A1", header + rows)
            
            # 5. Actualizar heartbeat
            heartbeat = [[f"Python Collector - Last update: {timestamp}"]]
            sheets.write_range("05_ENGINE_HEALTH!A10", heartbeat)
            collector.redis_client.set_json("collector_heartbeat", {"timestamp": timestamp, "status": "activo"})
            
            print(f"[INFO] Ciclo completado. Próximo ciclo en 60 segundos...")
            time.sleep(60)  # Esperar 1 minuto antes del próximo ciclo
            
        except KeyboardInterrupt:
            print("\n[INFO] Deteniendo collector...")
            break
        except Exception as e:
            print(f"[ERROR] Error en el ciclo de recolección: {e}")
            time.sleep(30)  # Esperar 30 segundos antes de reintentar


if __name__ == "__main__":
    main()

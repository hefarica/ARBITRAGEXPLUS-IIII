#!/usr/bin/env python3
"""
ARBITRAGEXPLUS — Python Collector
Recolecta datos de DeFiLlama, Subgraphs, RPC health checks y heurísticas anti-rug
Alimenta las hojas RAW de Google Sheets
"""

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

# Configuración
SPREADSHEET_ID = os.getenv("SPREADSHEET_ID", "")
SERVICE_ACCOUNT_FILE = os.getenv("GOOGLE_APPLICATION_CREDENTIALS", "keys/gsheets-sa.json")
SCOPES = ['https://www.googleapis.com/auth/spreadsheets']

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
            return build('sheets', 'v4', credentials=creds)
        except Exception as e:
            print(f"[ERROR] No se pudo construir el servicio de Sheets: {e}")
            sys.exit(1)
    
    def write_range(self, range_name: str, values: List[List[Any]]):
        """Escribir valores en un rango de la hoja"""
        try:
            body = {'values': values}
            result = self.service.spreadsheets().values().update(
                spreadsheetId=self.spreadsheet_id,
                range=range_name,
                valueInputOption='RAW',
                body=body
            ).execute()
            print(f"[INFO] Escritura exitosa en {range_name}: {result.get('updatedCells')} celdas")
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
    
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'ARBITRAGEXPLUS-Collector/1.0'
        })
    
    def fetch_dex_candidates(self) -> List[Dict[str, Any]]:
        """Obtener candidatos de DEX desde DeFiLlama"""
        print("[INFO] Obteniendo candidatos de DEX desde DeFiLlama...")
        try:
            response = self.session.get(DEFILLAMA_PROTOCOLS_URL, timeout=15)
            response.raise_for_status()
            data = response.json()
            
            # Filtrar solo DEXs
            dexs = [p for p in data if p.get('category') == 'Dexes']
            
            # Normalizar datos
            candidates = []
            for dex in dexs[:100]:  # Limitar a 100 para evitar sobrecarga
                for chain in dex.get('chains', []):
                    chain_id = self._get_chain_id(chain)
                    if chain_id:
                        candidates.append({
                            'chain_id': chain_id,
                            'dex_name': dex.get('name', ''),
                            'router': '',  # Placeholder, se obtendría de otra fuente
                            'factory': '',  # Placeholder
                            'tvl_usd': dex.get('tvl', 0),
                            'vol_24h_usd': dex.get('change_1d', 0) * dex.get('tvl', 0) / 100 if dex.get('change_1d') else 0,
                            'confidence_pct': self._calculate_confidence(dex)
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
                chain_id = self._get_chain_id(chain.get('name', ''))
                if chain_id:
                    chains_data.append({
                        'chain_id': chain_id,
                        'name': chain.get('name', ''),
                        'tvl_usd': chain.get('tvl', 0),
                        'protocols': chain.get('protocols', 0)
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
                response = self.session.post(chain['rpc'], json=payload, timeout=2)
                ok = response.status_code == 200
                latency_ms = int((time.time() - start) * 1000)
            except Exception:
                ok = False
                latency_ms = 9999
            
            results.append({
                'chain_id': chain['chain_id'],
                'name': chain['name'],
                'provider': 'PublicNode',
                'region': 'auto',
                'latency_ms': latency_ms,
                'status': 'ACTIVO' if ok else 'DETENIDO'
            })
        
        print(f"[INFO] Verificadas {len(results)} RPCs")
        return results
    
    def fetch_assets_raw(self) -> List[Dict[str, Any]]:
        """Obtener assets crudos (simulado)"""
        print("[INFO] Obteniendo assets crudos...")
        # En producción, esto vendría de tokenlists/DeFiLlama
        assets = [
            {
                'chain_id': 1,
                'symbol': 'ETH',
                'address': '0x0000000000000000000000000000000000000000',
                'decimals': 18,
                'tvl_usd': 50000000000,
                'vol_24h_usd': 10000000000,
                'stable': False,
                'rug_score': 0
            },
            {
                'chain_id': 1,
                'symbol': 'USDC',
                'address': '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
                'decimals': 6,
                'tvl_usd': 30000000000,
                'vol_24h_usd': 8000000000,
                'stable': True,
                'rug_score': 0
            },
            {
                'chain_id': 56,
                'symbol': 'WBNB',
                'address': '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
                'decimals': 18,
                'tvl_usd': 5000000000,
                'vol_24h_usd': 1000000000,
                'stable': False,
                'rug_score': 5
            }
        ]
        print(f"[INFO] Obtenidos {len(assets)} assets")
        return assets
    
    def fetch_pools_raw(self) -> List[Dict[str, Any]]:
        """Obtener pools crudos (simulado)"""
        print("[INFO] Obteniendo pools crudos...")
        # En producción, esto vendría de Subgraphs/WS
        pools = [
            {
                'pool_address': '0x88e6A0c2dDD26FEEb64F039a2c41296FcB3f5640',
                'chain_id': 1,
                'dex_name': 'UniswapV3',
                'token0': 'USDC',
                'token1': 'WETH',
                'fee': 500,
                'liq_usd': 100000000,
                'vol_7h_usd': 5000000,
                'vol_24h_usd': 15000000,
                'risk_level': 'Bajo'
            },
            {
                'pool_address': '0x0d4a11d5EEaaC28EC3F61d100daF4d40471f1852',
                'chain_id': 1,
                'dex_name': 'UniswapV2',
                'token0': 'WETH',
                'token1': 'USDT',
                'fee': 3000,
                'liq_usd': 80000000,
                'vol_7h_usd': 4000000,
                'vol_24h_usd': 12000000,
                'risk_level': 'Bajo'
            }
        ]
        print(f"[INFO] Obtenidos {len(pools)} pools")
        return pools
    
    def _get_chain_id(self, chain_name: str) -> int:
        """Mapear nombre de cadena a chain_id"""
        mapping = {
            'Ethereum': 1,
            'BSC': 56,
            'Polygon': 137,
            'Arbitrum': 42161,
            'Base': 8453,
            'Optimism': 10
        }
        return mapping.get(chain_name, 0)
    
    def _calculate_confidence(self, dex: Dict[str, Any]) -> float:
        """Calcular confianza heurística del DEX"""
        # Heurística simple basada en TVL y edad
        tvl = dex.get('tvl', 0)
        if tvl > 1000000000:  # > $1B
            return 95.0
        elif tvl > 100000000:  # > $100M
            return 85.0
        elif tvl > 10000000:  # > $10M
            return 70.0
        else:
            return 50.0


def main():
    """Función principal del collector"""
    print("""
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   ARBITRAGEXPLUS Python Collector                        ║
║   Data Collection & Anti-Rug Heuristics                  ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    """)
    
    if not SPREADSHEET_ID:
        print("[ERROR] SPREADSHEET_ID no configurado")
        sys.exit(1)
    
    # Inicializar clientes
    sheets = SheetsWriter(SPREADSHEET_ID)
    collector = DataCollector()
    
    print("[INFO] Iniciando ciclo de recolección...")
    
    while True:
        try:
            timestamp = datetime.now(timezone.utc).isoformat()
            print(f"\n[INFO] === Ciclo de recolección: {timestamp} ===")
            
            # 1. Recolectar DEX candidates
            dex_candidates = collector.fetch_dex_candidates()
            if dex_candidates:
                # Preparar datos para Sheets
                header = [['chain_id', 'dex_name', 'router', 'factory', 'tvl_usd', 'vol_24h_usd', 'confidence_pct']]
                rows = [[
                    d['chain_id'], d['dex_name'], d['router'], d['factory'],
                    d['tvl_usd'], d['vol_24h_usd'], d['confidence_pct']
                ] for d in dex_candidates]
                
                sheets.clear_range('21_DEX_CANDIDATES_RAW!A1:G1000')
                sheets.write_range('21_DEX_CANDIDATES_RAW!A1', header + rows)
            
            # 2. Verificar latencia RPC
            rpc_latency = collector.check_rpc_latency(SUPPORTED_CHAINS)
            if rpc_latency:
                header = [['chain_id', 'name', 'provider', 'region', 'latency_ms', 'status']]
                rows = [[
                    r['chain_id'], r['name'], r['provider'], r['region'],
                    r['latency_ms'], r['status']
                ] for r in rpc_latency]
                
                sheets.clear_range('07_RPC_LATENCY!A1:F1000')
                sheets.write_range('07_RPC_LATENCY!A1', header + rows)
            
            # 3. Recolectar assets
            assets = collector.fetch_assets_raw()
            if assets:
                header = [['chain_id', 'symbol', 'address', 'decimals', 'tvl_usd', 'vol_24h_usd', 'stable', 'rug_score']]
                rows = [[
                    a['chain_id'], a['symbol'], a['address'], a['decimals'],
                    a['tvl_usd'], a['vol_24h_usd'], a['stable'], a['rug_score']
                ] for a in assets]
                
                sheets.clear_range('23_ASSETS_RAW!A1:H1000')
                sheets.write_range('23_ASSETS_RAW!A1', header + rows)
            
            # 4. Recolectar pools
            pools = collector.fetch_pools_raw()
            if pools:
                header = [['pool_address', 'chain_id', 'dex_name', 'token0', 'token1', 'fee', 'liq_usd', 'vol_7h_usd', 'vol_24h_usd', 'risk_level']]
                rows = [[
                    p['pool_address'], p['chain_id'], p['dex_name'], p['token0'], p['token1'],
                    p['fee'], p['liq_usd'], p['vol_7h_usd'], p['vol_24h_usd'], p['risk_level']
                ] for p in pools]
                
                sheets.clear_range('25_POOLS_RAW!A1:J1000')
                sheets.write_range('25_POOLS_RAW!A1', header + rows)
            
            # 5. Actualizar heartbeat
            heartbeat = [[f"Python Collector - Last update: {timestamp}"]]
            sheets.write_range('05_ENGINE_HEALTH!A10', heartbeat)
            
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


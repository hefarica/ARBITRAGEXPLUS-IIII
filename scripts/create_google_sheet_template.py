import os
import sys
import json
import argparse
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

# --- Configuración --- #
SPREADSHEET_TITLE = "ARBITRAGEXPLUS-BRAIN"
SERVICE_ACCOUNT_FILE = os.path.join(os.path.dirname(__file__), "..", "keys", "gsheets-sa.json")
SCOPES = ["https://www.googleapis.com/auth/spreadsheets"]

# --- Hojas de Cálculo --- #
SHEET_DEFINITIONS = [
    # Paneles (Bloqueados)
    {"title": "00_HOME", "type": "GRID", "protected": True},
    {"title": "01_STATUS_PANEL", "type": "GRID", "protected": True},
    {"title": "02_OPERATIONS", "type": "GRID", "protected": True},
    {"title": "03_OPPORTUNITIES", "type": "GRID", "protected": True},
    {"title": "04_ALERTS_BOARD", "type": "GRID", "protected": True},
    {"title": "05_ENGINE_HEALTH", "type": "GRID", "protected": True},
    {"title": "06_EXECUTIONS_LIVE", "type": "GRID", "protected": True},
    {"title": "07_RPC_LATENCY", "type": "GRID", "protected": True},
    {"title": "08_STABLE_MONITOR", "type": "GRID", "protected": True},
    {"title": "09_PYTH_VERIFICATIONS", "type": "GRID", "protected": True},
    {"title": "10_DATA_FEEDS", "type": "GRID", "protected": True},
    {"title": "11_DASH_EXPORT", "type": "GRID", "protected": True},
    # Datos / Configuración (Editables y Automáticos)
    {"title": "20_BLOCKCHAINS", "type": "GRID", "protected": False},
    {"title": "21_DEX_CANDIDATES_RAW", "type": "GRID", "protected": False},
    {"title": "22_DEX_FILTERED", "type": "GRID", "protected": False},
    {"title": "23_ASSETS_RAW", "type": "GRID", "protected": False},
    {"title": "24_ASSETS_OPTIMOS", "type": "GRID", "protected": False},
    {"title": "25_POOLS_RAW", "type": "GRID", "protected": False},
    {"title": "26_POOLS_RECOMENDADOS", "type": "GRID", "protected": False},
    {"title": "27_PARAMS_ARBITRAJE", "type": "GRID", "protected": False},
    {"title": "28_STRATEGY_RULES", "type": "GRID", "protected": False},
    {"title": "29_PYTH_FEEDS", "type": "GRID", "protected": False},
    {"title": "30_ROUTE_AUTOGEN", "type": "GRID", "protected": False},
    {"title": "31_ROUTE_FINAL", "type": "GRID", "protected": False},
    {"title": "40_VALIDATION", "type": "GRID", "protected": False},
    {"title": "41_GUARDRAILS", "type": "GRID", "protected": False},
    {"title": "50_EXEC_LOG", "type": "GRID", "protected": False},
    {"title": "51_ERRORS_LOG", "type": "GRID", "protected": False},
    {"title": "60_CONFIG_EXPORT", "type": "GRID", "protected": False},
    {"title": "70_LOOKER_DATA", "type": "GRID", "protected": False},
    {"title": "90_PUBLISH_LOGS", "type": "GRID", "protected": False},
]

NAMED_RANGES = [
    {"name": "NR_ROUTES_FINAL", "sheet": "31_ROUTE_FINAL", "range": "A1:L2000"},
    {"name": "NR_PARAMS", "sheet": "27_PARAMS_ARBITRAJE", "range": "A1:B100"},
    {"name": "NR_STATUS", "sheet": "01_STATUS_PANEL", "range": "B3:P8"},
    {"name": "NR_EXPORT_JSON", "sheet": "60_CONFIG_EXPORT", "range": "A1:B5000"},
    {"name": "NR_ALERTS", "sheet": "04_ALERTS_BOARD", "range": "A1:E2000"},
    {"name": "NR_RPC_LAT", "sheet": "07_RPC_LATENCY", "range": "A1:F2000"},
    {"name": "NR_PYTH", "sheet": "09_PYTH_VERIFICATIONS", "range": "A1:E2000"},
]

# --- Clases y Funciones de Ayuda --- #
class GoogleSheetsManager:
    def __init__(self):
        self.creds = self._authenticate()
        self.service = build("sheets", "v4", credentials=self.creds)

    def _authenticate(self):
        try:
            creds = service_account.Credentials.from_service_account_file(
                SERVICE_ACCOUNT_FILE, scopes=SCOPES
            )
            return creds
        except Exception as e:
            print(f"[ERROR] Error de autenticación: {e}")
            sys.exit(1)

    def get_or_create_spreadsheet(self, spreadsheet_id: str = None, title: str = SPREADSHEET_TITLE) -> str:
        if spreadsheet_id:
            try:
                self.service.spreadsheets().get(spreadsheetId=spreadsheet_id).execute()
                print(f"[INFO] Usando hoja de cálculo existente: {spreadsheet_id}")
                return spreadsheet_id
            except HttpError as e:
                if e.resp.status == 404:
                    print(f"[ERROR] Hoja de cálculo con ID {spreadsheet_id} no encontrada. Creando una nueva.")
                else:
                    print(f"[ERROR] Error al acceder a la hoja de cálculo {spreadsheet_id}: {e}")
                    sys.exit(1)
        
        spreadsheet = {"properties": {"title": title}}
        try:
            spreadsheet = self.service.spreadsheets().create(
                body=spreadsheet, fields="spreadsheetId"
            ).execute()
            print(f"[INFO] Hoja de cálculo creada: {spreadsheet.get('spreadsheetId')}")
            return spreadsheet.get("spreadsheetId")
        except HttpError as e:
            print(f"[ERROR] Error al crear la hoja de cálculo: {e}")
            sys.exit(1)

    def batch_update(self, spreadsheet_id: str, requests: list):
        try:
            self.service.spreadsheets().batchUpdate(
                spreadsheetId=spreadsheet_id, body={"requests": requests}
            ).execute()
        except HttpError as e:
            print(f"[ERROR] Error en batchUpdate: {e}")
            # No sys.exit(1) aquí para permitir que otras actualizaciones continúen

    def delete_extra_sheets(self, spreadsheet_id: str, expected_sheet_titles: list):
        print("[INFO] Verificando y eliminando hojas extra...")
        try:
            spreadsheet_metadata = self.service.spreadsheets().get(spreadsheetId=spreadsheet_id).execute()
            current_sheets = spreadsheet_metadata.get("sheets", [])
            requests = []
            for sheet in current_sheets:
                sheet_title = sheet["properties"]["title"]
                sheet_id = sheet["properties"]["sheetId"]
                if sheet_title not in expected_sheet_titles:
                    if sheet_title == "Sheet1" and len(current_sheets) == 1: # No eliminar la última hoja si es Sheet1
                        print(f"  ⚠️ No se elimina la última hoja \'{sheet_title}\' para evitar dejar la hoja de cálculo vacía.")
                        continue
                    requests.append({"deleteSheet": {"sheetId": sheet_id}})
                    print(f"  ✅ Hoja \'{sheet_title}\' (ID: {sheet_id}) marcada para eliminación.")
            
            if requests:
                self.batch_update(spreadsheet_id, requests)
                print("[INFO] Hojas extra eliminadas.")
            else:
                print("[INFO] No se encontraron hojas extra para eliminar.")
        except HttpError as e:
            print(f"[ERROR] Error al eliminar hojas extra: {e}")

    def add_sheets(self, spreadsheet_id: str, sheet_defs: list):
        requests = []
        for sheet_def in sheet_defs:
            requests.append({"addSheet": {"properties": {"title": sheet_def["title"]}}})
        self.batch_update(spreadsheet_id, requests)
        print("[INFO] Hojas añadidas.")

    def get_sheet_id(self, spreadsheet_id: str, sheet_name: str) -> int:
        spreadsheet_metadata = self.service.spreadsheets().get(
            spreadsheetId=spreadsheet_id
        ).execute()
        for sheet in spreadsheet_metadata["sheets"]:
            if sheet["properties"]["title"] == sheet_name:
                return sheet["properties"]["sheetId"]
        raise ValueError(f"Hoja [1m{sheet_name}[0m no encontrada.")

    def apply_named_ranges(self, spreadsheet_id: str, named_ranges: list):
        requests = []
        for nr_def in named_ranges:
            sheet_id = self.get_sheet_id(spreadsheet_id, nr_def["sheet"])
            range_parts = nr_def["range"].split("!")
            grid_range = {
                "sheetId": sheet_id,
                "startRowIndex": int(range_parts[1][1:]) - 1 if len(range_parts) > 1 else 0,
                "endRowIndex": int(range_parts[1].split(":")[1][1:]) if len(range_parts) > 1 and ":" in range_parts[1] else None,
                "startColumnIndex": self._col_to_num(range_parts[1][0]) - 1 if len(range_parts) > 1 else 0,
                "endColumnIndex": self._col_to_num(range_parts[1].split(":")[1][0]) if len(range_parts) > 1 and ":" in range_parts[1] else None,
            }
            requests.append({
                "addNamedRange": {
                    "namedRange": {
                        "name": nr_def["name"],
                        "range": grid_range
                    }
                }
            })
        self.batch_update(spreadsheet_id, requests)
        print("[INFO] Rangos nombrados aplicados.")

    def _col_to_num(self, col_str: str) -> int:
        num = 0
        for c in col_str:
            num = num * 26 + (ord(c.upper()) - ord("A")) + 1
        return num

    def apply_validations(self, spreadsheet_id: str):
        requests = []
        # 20_BLOCKCHAINS: Checkbox en C2:C200
        sheet_id_20 = self.get_sheet_id(spreadsheet_id, "20_BLOCKCHAINS")
        requests.append({
            "setDataValidation": {
                "range": {"sheetId": sheet_id_20, "startRowIndex": 1, "endRowIndex": 200, "startColumnIndex": 2, "endColumnIndex": 3},
                "rule": {"condition": {"type": "BOOLEAN"}, "strict": True, "showCustomUi": True}
            }
        })
        # 20_BLOCKCHAINS: URL en D2:E200
        requests.append({
            "setDataValidation": {
                "range": {"sheetId": sheet_id_20, "startRowIndex": 1, "endRowIndex": 200, "startColumnIndex": 3, "endColumnIndex": 5},
                "rule": {"condition": {"type": "TEXT_CONTAINS", "values": [{"userEnteredValue": "http"}]}, "strict": True, "showCustomUi": True}
            }
        })
        # 27_PARAMS_ARBITRAJE: Numérico en B2:B50
        sheet_id_27 = self.get_sheet_id(spreadsheet_id, "27_PARAMS_ARBITRAJE")
        requests.append({
            "setDataValidation": {
                "range": {"sheetId": sheet_id_27, "startRowIndex": 1, "endRowIndex": 50, "startColumnIndex": 1, "endColumnIndex": 2},
                "rule": {"condition": {"type": "NUMBER_GREATER_THAN_EQ", "values": [{"userEnteredValue": "0"}]}, "strict": True, "showCustomUi": True}
            }
        })
        self.batch_update(spreadsheet_id, requests)
        print("[INFO] Validaciones de datos aplicadas.")

    def apply_conditional_formatting(self, spreadsheet_id: str):
        requests = []
        # 01_STATUS_PANEL: Formato condicional para estados
        sheet_id_01 = self.get_sheet_id(spreadsheet_id, "01_STATUS_PANEL")
        status_colors = {
            "ACTIVO": "#00C853", # Verde
            "EN PAUSA": "#FB8C00", # Naranja
            "ADVERTENCIA": "#FFD600", # Amarillo
            "POR FAVOR REVISAR": "#8E24AA", # Morado
            "DETENIDO": "#D50000", # Rojo
        }
        for status, color in status_colors.items():
            requests.append({
                "addConditionalFormatRule": {
                    "rule": {
                        "ranges": [{
                            "sheetId": sheet_id_01,
                            "startRowIndex": 4, "endRowIndex": 5, # Fila de estado
                            "startColumnIndex": 1, "endColumnIndex": 16 # Columnas B a P
                        }],
                        "booleanRule": {
                            "condition": {
                                "type": "TEXT_EQ",
                                "values": [{"userEnteredValue": status}]
                            },
                            "format": {"backgroundColor": {"red": int(color[1:3], 16)/255, "green": int(color[3:5], 16)/255, "blue": int(color[5:7], 16)/255}}
                        }
                    },
                    "index": 0
                }
            })
        
        # 04_ALERTS_BOARD: Formato condicional para severidad
        sheet_id_04 = self.get_sheet_id(spreadsheet_id, "04_ALERTS_BOARD")
        severity_colors = {
            "Crítico": "#D50000", # Rojo
            "Alto": "#FB8C00", # Naranja
            "Medio": "#FFD600", # Amarillo
            "Bajo": "#00C853", # Verde
        }
        for severity, color in severity_colors.items():
            requests.append({
                "addConditionalFormatRule": {
                    "rule": {
                        "ranges": [{
                            "sheetId": sheet_id_04,
                            "startRowIndex": 1, "endRowIndex": 2000, # Desde la fila 2
                            "startColumnIndex": 1, "endColumnIndex": 2 # Columna B
                        }],
                        "booleanRule": {
                            "condition": {
                                "type": "TEXT_EQ",
                                "values": [{"userEnteredValue": severity}]
                            },
                            "format": {"textFormat": {"foregroundColor": {"red": int(color[1:3], 16)/255, "green": int(color[3:5], 16)/255, "blue": int(color[5:7], 16)/255}}}
                        }
                    },
                    "index": 0
                }
            })
        self.batch_update(spreadsheet_id, requests)
        print("[INFO] Formato condicional aplicado.")

    def protect_sheets(self, spreadsheet_id: str, sheet_defs: list, editor_email: str):
        requests = []
        for sheet_def in sheet_defs:
            if sheet_def["protected"]:
                sheet_id = self.get_sheet_id(spreadsheet_id, sheet_def["title"])
                requests.append({
                    "addProtectedRange": {
                        "protectedRange": {
                            "range": {"sheetId": sheet_id},
                            "description": "Panel protegido",
                            "warningOnly": False,
                            "editors": {"users": [editor_email]}
                        }
                    }
                })
        self.batch_update(spreadsheet_id, requests)
        print("[INFO] Paneles protegidos.")

    def write_headers(self, spreadsheet_id: str):
        # Headers para 01_STATUS_PANEL
        sheet_id_01 = self.get_sheet_id(spreadsheet_id, "01_STATUS_PANEL")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="01_STATUS_PANEL!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["Componente", "Estado", "Último Heartbeat", "Latencia (ms)"],
                    ["SHEETS", "", "", ""],
                    ["GAS", "", "", ""],
                    ["BFF", "", "", ""],
                    ["REDIS", "", "", ""],
                    ["RUST", "", "", ""],
                    ["TS EXEC", "", "", ""],
                    ["PYTHON", "", "", ""],
                    ["CHAIN", "", "", ""],
                ]
            }
        ).execute()
        
        # Headers para 03_OPPORTUNITIES
        sheet_id_03 = self.get_sheet_id(spreadsheet_id, "03_OPPORTUNITIES")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="03_OPPORTUNITIES!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["RutaID", "Path", "Hops", "Chains", "DEXes", "Gap %", "ROI Neto %", "Sharpe", "dG/dL", "Fill Prob %", "Priority", "Estado"]
                ]
            }
        ).execute()

        # Headers para 04_ALERTS_BOARD
        sheet_id_04 = self.get_sheet_id(spreadsheet_id, "04_ALERTS_BOARD")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="04_ALERTS_BOARD!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["Timestamp", "Severity", "Source", "Message", "Action"]
                ]
            }
        ).execute()

        # Headers para 07_RPC_LATENCY
        sheet_id_07 = self.get_sheet_id(spreadsheet_id, "07_RPC_LATENCY")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="07_RPC_LATENCY!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["Chain ID", "Chain Name", "Provider", "Region", "Latency (ms)", "Status"]
                ]
            }
        ).execute()

        # Headers para 09_PYTH_VERIFICATIONS
        sheet_id_09 = self.get_sheet_id(spreadsheet_id, "09_PYTH_VERIFICATIONS")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="09_PYTH_VERIFICATIONS!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["Symbol", "Feed ID", "Price", "Confidence", "Staleness (sec)", "OK"]
                ]
            }
        ).execute()

        # Headers para 20_BLOCKCHAINS
        sheet_id_20 = self.get_sheet_id(spreadsheet_id, "20_BLOCKCHAINS")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="20_BLOCKCHAINS!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["chain_id", "name", "activo?", "rpc_primary", "rpc_backup", "region_preferida", "pyth_support", "latency_ms", "status"]
                ]
            }
        ).execute()

        # Headers para 27_PARAMS_ARBITRAJE
        sheet_id_27 = self.get_sheet_id(spreadsheet_id, "27_PARAMS_ARBITRAJE")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="27_PARAMS_ARBITRAJE!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["Parámetro", "Valor"],
                    ["min_tvl", 100000000],
                    ["min_vol", 50000000],
                    ["min_liq", 1000000],
                    ["min_vol7h", 500000],
                    ["gapA_vs_oracle_pct", 0.001],
                    ["gapB_vs_oracle_pct", 0.001],
                    ["gap_total_min_pct", 0.003],
                    ["slippage_max", 0.005],
                    ["gas_cap_usd", 50],
                    ["loan_amount_min_usd", 10000],
                    ["loan_amount_max_usd", 1000000],
                    ["confidence_min_pct", 90],
                    ["max_latency_ms", 200],
                    ["max_staleness_sec", 10],
                    ["w_sharpe", 0.3],
                    ["w_dgdl", 0.2],
                    ["w_liquidez", 0.2],
                    ["w_fillProb", 0.2],
                    ["w_risk", 0.1],
                    ["enable_interchain", True],
                    ["enable_3legs", True],
                    ["cooldown_sec", 30],
                    ["max_concurrent_routes", 5],
                    ["kill_switch", False]
                ]
            }
        ).execute()

        # Headers para 29_PYTH_FEEDS
        sheet_id_29 = self.get_sheet_id(spreadsheet_id, "29_PYTH_FEEDS")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="29_PYTH_FEEDS!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["symbol", "feed_id", "conf_max", "staleness_max", "last_price", "last_conf", "last_ts"],
                    ["ETH/USD", "0xff61491a931112ddf1bd8147cd1b641375f79f5825126d6654808749061265a0", 0.005, 60, "", "", ""],
                    ["BTC/USD", "0xe62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc65303d3bf3edc17fa4", 0.005, 60, "", "", ""],
                ]
            }
        ).execute()

        # Headers para 30_ROUTE_AUTOGEN
        sheet_id_30 = self.get_sheet_id(spreadsheet_id, "30_ROUTE_AUTOGEN")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="30_ROUTE_AUTOGEN!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["route_id", "path", "hops", "chains", "dexes", "gap_pct", "roi_neto_pct", "sharpe", "dgdl", "fill_prob_pct", "priority", "estado"]
                ]
            }
        ).execute()

        # Headers para 31_ROUTE_FINAL
        sheet_id_31 = self.get_sheet_id(spreadsheet_id, "31_ROUTE_FINAL")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="31_ROUTE_FINAL!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["route_id", "path", "hops", "chains", "dexes", "gap_pct", "roi_neto_pct", "sharpe", "dgdl", "fill_prob_pct", "priority", "estado"]
                ]
            }
        ).execute()

        # Headers para 50_EXEC_LOG
        sheet_id_50 = self.get_sheet_id(spreadsheet_id, "50_EXEC_LOG")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="50_EXEC_LOG!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["ID_Log", "Nivel", "Mensaje", "Servicio_Origen", "Timestamp"]
                ]
            }
        ).execute()

        # Headers para 51_ERRORS_LOG
        sheet_id_51 = self.get_sheet_id(spreadsheet_id, "51_ERRORS_LOG")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="51_ERRORS_LOG!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["ID_Error", "Severity", "Message", "Service", "Stack Trace", "Timestamp"]
                ]
            }
        ).execute()

        # Headers para 60_CONFIG_EXPORT
        sheet_id_60 = self.get_sheet_id(spreadsheet_id, "60_CONFIG_EXPORT")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="60_CONFIG_EXPORT!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["key", "value"]
                ]
            }
        ).execute()

        # Headers para 90_PUBLISH_LOGS
        sheet_id_90 = self.get_sheet_id(spreadsheet_id, "90_PUBLISH_LOGS")
        self.service.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range="90_PUBLISH_LOGS!A1",
            valueInputOption="RAW",
            body={
                "values": [
                    ["Publish ID", "Action", "Timestamp", "Status", "Message"]
                ]
            }
        ).execute()
        print("[INFO] Encabezados escritos.")

    def insert_arb_get_formulas(self, spreadsheet_id: str):
        print("[INFO] Insertando fórmulas ARB_GET_...")
        formulas_to_insert = {
            "01_STATUS_PANEL": {"B2": "=ARB_GET_STATUS(\"BFF\")"}, # Ejemplo, se puede expandir
            "03_OPPORTUNITIES": {"A2": "=ARB_GET_ROUTES()"},
            "04_ALERTS_BOARD": {"A2": "=ARB_GET_ALERTS()"},
            "07_RPC_LATENCY": {"A2": "=ARB_GET_RPC_LATENCY()"},
            "09_PYTH_VERIFICATIONS": {"A2": "=ARB_GET_PYTH(\"ETH/USD\")"},
            "60_CONFIG_EXPORT": {"A2": "=ARB_GET_CONFIG_JSON()"}, # Asumiendo que existe esta función
        }

        for sheet_name, cell_formulas in formulas_to_insert.items():
            for cell, formula in cell_formulas.items():
                try:
                    self.service.spreadsheets().values().update(
                        spreadsheetId=spreadsheet_id,
                        range=f"{sheet_name}!{cell}",
                        valueInputOption="USER_ENTERED", # Importante para que Google Sheets interprete la fórmula
                        body={
                            "values": [[formula]]
                        }
                    ).execute()
                    print(f"  ✅ Fórmula \'{formula}\' insertada en {sheet_name}!{cell}")
                except HttpError as e:
                    print(f"  ❌ Error al insertar fórmula \'{formula}\' en {sheet_name}!{cell}: {e}")
        print("[INFO] Inserción de fórmulas ARB_GET_... completada.")


def main():
    parser = argparse.ArgumentParser(description="Crea o actualiza una plantilla de Google Sheets para ARBITRAGEXPLUS.")
    parser.add_argument("--spreadsheet_id", type=str, help="ID de una hoja de cálculo existente para actualizar.", default=None)
    args = parser.parse_args()

    print("""
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   ARBITRAGEXPLUS - Google Sheets Template Creator         ║
║   Automatiza la creación de la plantilla de Google Sheets ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    """)

    if not os.path.exists(SERVICE_ACCOUNT_FILE):
        print(f"[ERROR] Archivo de credenciales no encontrado: {SERVICE_ACCOUNT_FILE}")
        print("Por favor, asegúrate de tener el archivo JSON de la Service Account en la ruta correcta.")
        sys.exit(1)

    manager = GoogleSheetsManager()
    spreadsheet_id = manager.get_or_create_spreadsheet(args.spreadsheet_id, SPREADSHEET_TITLE)


    # Eliminar la hoja por defecto "Sheet1" si existe
    try:
        default_sheet_id = manager.get_sheet_id(spreadsheet_id, "Sheet1")
        manager.batch_update(spreadsheet_id, [{
            "deleteSheet": {"sheetId": default_sheet_id}
        }])
        print("[INFO] Hoja \"Sheet1\" eliminada.")
    except ValueError:
        pass # "Sheet1" no existe, no hacer nada

    # Insertar fórmulas ARB_GET_...
    manager.insert_arb_get_formulas(spreadsheet_id)

    # Eliminar hojas extra
    expected_sheet_titles = [s["title"] for s in SHEET_DEFINITIONS]
    manager.delete_extra_sheets(spreadsheet_id, expected_sheet_titles)

    manager.add_sheets(spreadsheet_id, SHEET_DEFINITIONS)
    manager.write_headers(spreadsheet_id)

    manager.apply_named_ranges(spreadsheet_id, NAMED_RANGES)
    manager.apply_validations(spreadsheet_id)
    manager.apply_conditional_formatting(spreadsheet_id)
    
    # Para proteger los paneles, necesitamos el email del editor (el usuario que ejecuta el script)
    # En un entorno real, esto se obtendría del usuario o de una variable de entorno.
    # Por ahora, se asume que el email del editor es el de la Service Account.
    service_account_info = json.load(open(SERVICE_ACCOUNT_FILE))
    editor_email = service_account_info["client_email"]
    manager.protect_sheets(spreadsheet_id, SHEET_DEFINITIONS, editor_email)

    print(f"\n✅ Plantilla de Google Sheets \"{SPREADSHEET_TITLE}\" creada con éxito!")
    print(f"ID de la Hoja de Cálculo: [1m{spreadsheet_id}[0m")
    print(f"URL: https://docs.google.com/spreadsheets/d/{spreadsheet_id}/edit")
    print("\nPasos siguientes:")
    print("1. Comparte esta hoja de cálculo con el `client_email` de tu Service Account como Editor.")
    print("   (El email de tu Service Account es: [1m{editor_email}[0m)")
    print("2. Copia el ID de la hoja de cálculo y configúralo en las Script Properties de tu Apps Script (BACKEND_URL, API_KEY).")
    print("3. Ejecuta las funciones `buildNamedRanges()`, `applyValidations()` y `protectPanels()` desde el menú de Apps Script.")
    print("4. Configura los triggers de Apps Script para `pushConfig` y `refreshPools`.")

if __name__ == "__main__":
    main()


import os
import json
import argparse
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

# --- Configuración --- #
SERVICE_ACCOUNT_FILE = os.path.join(os.path.dirname(__file__), "..", "keys", "gsheets-sa.json")
SCOPES = ["https://www.googleapis.com/auth/spreadsheets", "https://www.googleapis.com/auth/drive"]

# --- Estructura Esperada de la Hoja de Cálculo (Basado en GOOGLE_SHEETS_FULL_SPEC.md) --- #
EXPECTED_SHEETS = [
    "00_HOME", "01_STATUS_PANEL", "02_OPERATIONS", "03_OPPORTUNITIES",
    "04_ALERTS_BOARD", "05_ENGINE_HEALTH", "06_EXECUTIONS_LIVE", "07_RPC_LATENCY",
    "08_STABLE_MONITOR", "09_PYTH_VERIFICATIONS", "10_DATA_FEEDS", "11_DASH_EXPORT",
    "20_BLOCKCHAINS", "21_DEX_CANDIDATES_RAW", "22_DEX_FILTERED", "23_ASSETS_RAW",
    "24_ASSETS_OPTIMOS", "25_POOLS_RAW", "26_POOLS_RECOMENDADOS", "27_PARAMS_ARBITRAJE",
    "28_STRATEGY_RULES", "29_PYTH_FEEDS", "30_ROUTE_AUTOGEN", "31_ROUTE_FINAL",
    "40_VALIDATION", "41_GUARDRAILS", "50_EXEC_LOG", "51_ERRORS_LOG",
    "60_CONFIG_EXPORT", "70_LOOKER_DATA", "90_PUBLIC_DASHBOARD"
]

EXPECTED_NAMED_RANGES = [
    # Ejemplos, se deberían expandir con todos los rangos nombrados esperados
    # de GOOGLE_SHEETS_FULL_SPEC.md
    {"name": "BLOCKCHAINS_DATA", "sheet": "20_BLOCKCHAINS", "range": "A:F"},
    {"name": "DEX_CANDIDATES_RAW_DATA", "sheet": "21_DEX_CANDIDATES_RAW", "range": "A:H"},
    {"name": "DEX_FILTERED_DATA", "sheet": "22_DEX_FILTERED", "range": "A:G"},
    {"name": "ASSETS_RAW_DATA", "sheet": "23_ASSETS_RAW", "range": "A:H"},
    {"name": "ASSETS_OPTIMOS_DATA", "sheet": "24_ASSETS_OPTIMOS", "range": "A:G"},
    {"name": "POOLS_RAW_DATA", "sheet": "25_POOLS_RAW", "range": "A:N"},
    {"name": "POOLS_RECOMENDADOS_DATA", "sheet": "26_POOLS_RECOMENDADOS", "range": "A:H"},
    {"name": "PARAMS_ARBITRAJE_DATA", "sheet": "27_PARAMS_ARBITRAJE", "range": "A:C"},
    {"name": "STRATEGY_RULES_DATA", "sheet": "28_STRATEGY_RULES", "range": "A:F"},
    {"name": "PYTH_FEEDS_DATA", "sheet": "29_PYTH_FEEDS", "range": "A:F"},
    {"name": "GUARDRAILS_DATA", "sheet": "41_GUARDRAILS", "range": "A:C"},
    {"name": "CONFIG_EXPORT_DATA", "sheet": "60_CONFIG_EXPORT", "range": "A:A"},
    
    # Rangos para funciones ARB_GET_...
    {"name": "STATUS_PANEL_STATUS_CELL", "sheet": "01_STATUS_PANEL", "range": "B2"},
    {"name": "OPPORTUNITIES_TABLE_START", "sheet": "03_OPPORTUNITIES", "range": "A2"},
    {"name": "ALERTS_BOARD_TABLE_START", "sheet": "04_ALERTS_BOARD", "range": "A2"},
    {"name": "RPC_LATENCY_TABLE_START", "sheet": "07_RPC_LATENCY", "range": "A2"},
    {"name": "PYTH_VERIFICATIONS_TABLE_START", "sheet": "09_PYTH_VERIFICATIONS", "range": "A2"},
]

# Celdas para verificar la salida de funciones ARB_GET_...
# Se espera que estas celdas contengan datos si el Apps Script y el BFF están funcionando
TEST_ARB_GET_CELLS = {
    "01_STATUS_PANEL": "=ARB_GET_STATUS(\"BFF\")", # Asumiendo que B2 es donde se pone la fórmula
    "03_OPPORTUNITIES": "=ARB_GET_ROUTES()",
    "04_ALERTS_BOARD": "=ARB_GET_ALERTS()",
    "07_RPC_LATENCY": "=ARB_GET_RPC_LATENCY()",
    "09_PYTH_VERIFICATIONS": "=ARB_GET_PYTH(\"ETH/USD\")",
}

# --- Funciones de Autenticación y API --- #
def get_sheets_service():
    creds = service_account.Credentials.from_service_account_file(SERVICE_ACCOUNT_FILE, scopes=SCOPES)
    service = build("sheets", "v4", credentials=creds)
    return service

def get_drive_service():
    creds = service_account.Credentials.from_service_account_file(SERVICE_ACCOUNT_FILE, scopes=SCOPES)
    service = build("drive", "v3", credentials=creds)
    return service

# --- Funciones de Validación --- #
def validate_sheets(service, spreadsheet_id):
    print("\n--- Validando Hojas de Cálculo ---")
    try:
        spreadsheet_metadata = service.spreadsheets().get(spreadsheetId=spreadsheet_id).execute()
        actual_sheets = {sheet["properties"]["title"] for sheet in spreadsheet_metadata.get("sheets", [])}
        
        all_sheets_present = True
        for expected_sheet in EXPECTED_SHEETS:
            if expected_sheet in actual_sheets:
                print(f"✅ Hoja '{expected_sheet}' encontrada.")
            else:
                print(f"❌ Hoja '{expected_sheet}' NO encontrada.")
                all_sheets_present = False
        
        if all_sheets_present:
            print("✅ Todas las hojas esperadas están presentes.")
        else:
            print("❌ Faltan una o más hojas esperadas.")
        return all_sheets_present
    except HttpError as err:
        print(f"Error al obtener metadatos de la hoja de cálculo: {err}")
        return False

def validate_named_ranges(service, spreadsheet_id):
    print("\n--- Validando Rangos Nombrados ---")
    try:
        spreadsheet_metadata = service.spreadsheets().get(spreadsheetId=spreadsheet_id).execute()
        actual_named_ranges = {nr["name"]: nr for nr in spreadsheet_metadata.get("namedRanges", [])}

        all_named_ranges_present = True
        for expected_nr in EXPECTED_NAMED_RANGES:
            name = expected_nr["name"]
            sheet_name = expected_nr["sheet"]
            expected_range_str = expected_nr["range"]

            if name in actual_named_ranges:
                actual_range_data = actual_named_ranges[name]["range"]
                # Obtener el ID de la hoja por nombre
                sheet_id = None
                for sheet in spreadsheet_metadata.get("sheets", []):
                    if sheet["properties"]["title"] == sheet_name:
                        sheet_id = sheet["properties"]["sheetId"]
                        break
                
                if sheet_id is None:
                    print(f"❌ Rango nombrado '{name}': No se encontró la hoja '{sheet_name}'.")
                    all_named_ranges_present = False
                    continue

                # Comparar el rango. Esto es simplificado, una comparación exacta de A1Notation es compleja.
                # Solo verificamos que el sheetId coincida y que el rango no esté vacío.
                if actual_range_data.get("sheetId") == sheet_id and actual_range_data.get("startRowIndex") is not None:
                    print(f"✅ Rango nombrado '{name}' en '{sheet_name}' encontrado y parece correcto.")
                else:
                    print(f"❌ Rango nombrado '{name}' en '{sheet_name}': Rango incorrecto o sheetId no coincide.")
                    all_named_ranges_present = False
            else:
                print(f"❌ Rango nombrado '{name}' NO encontrado.")
                all_named_ranges_present = False
        
        if all_named_ranges_present:
            print("✅ Todos los rangos nombrados esperados están presentes y parecen correctos.")
        else:
            print("❌ Faltan uno o más rangos nombrados esperados o son incorrectos.")
        return all_named_ranges_present
    except HttpError as err:
        print(f"Error al obtener rangos nombrados: {err}")
        return False

def validate_data_validations(service, spreadsheet_id):
    print("\n--- Validando Validaciones de Datos ---")
    try:
        spreadsheet_metadata = service.spreadsheets().get(spreadsheetId=spreadsheet_id, fields="sheets.properties.title,sheets.dataValidationRules").execute()
        
        # Esta validación es más compleja ya que la API no devuelve una lista simple de reglas.
        # Necesitaríamos iterar por cada hoja y sus celdas para verificar las reglas.
        # Por ahora, solo verificamos si hay alguna regla de validación de datos presente.
        has_any_validation = False
        for sheet in spreadsheet_metadata.get("sheets", []):
            if "dataValidationRules" in sheet:
                if sheet["dataValidationRules"]:
                    has_any_validation = True
                    break
        
        if has_any_validation:
            print("✅ Se detectaron reglas de validación de datos en al menos una hoja. (Verificación superficial)")
        else:
            print("❌ No se detectaron reglas de validación de datos. (Verificación superficial)")
        
        print("Nota: La verificación detallada de cada regla de validación de datos es compleja vía API y requiere un análisis más profundo.")
        return has_any_validation
    except HttpError as err:
        print(f"Error al obtener validaciones de datos: {err}")
        return False

def validate_protected_panels(service, spreadsheet_id):
    print("\n--- Validando Paneles Protegidos ---")
    try:
        spreadsheet_metadata = service.spreadsheets().get(spreadsheetId=spreadsheet_id, fields="sheets.properties.title,protectedRanges").execute()
        actual_protected_ranges = spreadsheet_metadata.get("protectedRanges", [])

        # Los paneles protegidos son típicamente las filas de encabezado o rangos específicos.
        # Aquí verificamos si hay al menos 3 paneles protegidos (HOME, STATUS, OPERATIONS, etc.)
        # Esto es una verificación superficial.
        if len(actual_protected_ranges) >= 3:
            print(f"✅ Se detectaron {len(actual_protected_ranges)} rangos protegidos. (Verificación superficial)")
        else:
            print(f"❌ Se detectaron solo {len(actual_protected_ranges)} rangos protegidos. Se esperaban más. (Verificación superficial)")
        
        print("Nota: La verificación detallada de cada rango protegido es compleja vía API y requiere un análisis más profundo.")
        return len(actual_protected_ranges) >= 3
    except HttpError as err:
        print(f"Error al obtener rangos protegidos: {err}")
        return False

def test_arb_get_functions(service, spreadsheet_id):
    print("\n--- Probando funciones ARB_GET_... (lectura de celdas) ---")
    all_arb_get_functions_working = True
    for sheet_name, formula_example in TEST_ARB_GET_CELLS.items():
        try:
            # Intentar leer el valor de la celda donde se espera la fórmula
            # Esto no ejecuta la fórmula, solo lee el contenido actual de la celda.
            # Para verificar la ejecución de la fórmula, necesitaríamos que el Apps Script
            # ya haya escrito el resultado en la celda.
            range_name = f"{sheet_name}!A2" # Asumimos que la fórmula se pone en A2 o B2
            if sheet_name == "01_STATUS_PANEL":
                range_name = f"{sheet_name}!B2"

            result = service.spreadsheets().values().get(
                spreadsheetId=spreadsheet_id,
                range=range_name,
                valueRenderOption="FORMULA" # Para ver si la fórmula está presente
            ).execute()
            
            values = result.get("values", [])
            if values and values[0] and values[0][0]:
                cell_content = values[0][0]
                if formula_example.replace("\"", "\"") in cell_content.replace("\"", "\""):
                    print(f"✅ Fórmula '{formula_example}' detectada en '{sheet_name}'.")
                    # Ahora intentamos leer el valor renderizado para ver si hay datos
                    rendered_result = service.spreadsheets().values().get(
                        spreadsheetId=spreadsheet_id,
                        range=range_name,
                        valueRenderOption="FORMATTED_VALUE" # Para ver el valor calculado
                    ).execute()
                    rendered_values = rendered_result.get("values", [])
                    if rendered_values and rendered_values[0] and rendered_values[0][0] and rendered_values[0][0] != "#ERROR!" and rendered_values[0][0] != "Loading...":
                        print(f"   -> Datos detectados en '{sheet_name}': {rendered_values[0][0][:50]}...")
                    else:
                        print(f"   ⚠️ No se detectaron datos o hay un error en '{sheet_name}'. (Puede que el Apps Script no haya ejecutado la fórmula aún o el BFF no esté activo)")
                        all_arb_get_functions_working = False
                else:
                    print(f"❌ Fórmula '{formula_example}' NO detectada en '{sheet_name}'. Contenido: {cell_content}")
                    all_arb_get_functions_working = False
            else:
                print(f"❌ Celda '{range_name}' en '{sheet_name}' está vacía o no contiene la fórmula esperada.")
                all_arb_get_functions_working = False
        except HttpError as err:
            print(f"Error al probar ARB_GET_... en '{sheet_name}': {err}")
            all_arb_get_functions_working = False
    
    if all_arb_get_functions_working:
        print("✅ Todas las funciones ARB_GET_... parecen estar configuradas y potencialmente funcionando.")
    else:
        print("❌ Una o más funciones ARB_GET_... no están configuradas o no devuelven datos.")
    return all_arb_get_functions_working


def main():
    parser = argparse.ArgumentParser(description="Valida el estado de una hoja de cálculo de Google Sheets para ARBITRAGEXPLUS-IIII.")
    parser.add_argument("--spreadsheet_id", required=True, help="El ID de la hoja de cálculo de Google Sheets.")
    args = parser.parse_args()

    print("╔═══════════════════════════════════════════════════════════╗")
    print("║                                                           ║")
    print("║   ARBITRAGEXPLUS - Google Sheets Status Validator         ║")
    print("║   Verifica la estructura y el estado de la hoja de cálculo║")
    print("║                                                           ║")
    print("╚═══════════════════════════════════════════════════════════╝")

    if not os.path.exists(SERVICE_ACCOUNT_FILE):
        print(f"❌ Error: Archivo de credenciales de Service Account no encontrado en '{SERVICE_ACCOUNT_FILE}'.")
        print("Por favor, asegúrate de que 'gsheets-sa.json' esté en la ruta correcta.")
        return

    sheets_service = get_sheets_service()
    
    overall_status = True

    # 1. Validar Hojas
    if not validate_sheets(sheets_service, args.spreadsheet_id):
        overall_status = False

    # 2. Validar Rangos Nombrados
    if not validate_named_ranges(sheets_service, args.spreadsheet_id):
        overall_status = False

    # 3. Validar Validaciones de Datos (superficial)
    if not validate_data_validations(sheets_service, args.spreadsheet_id):
        overall_status = False

    # 4. Validar Paneles Protegidos (superficial)
    if not validate_protected_panels(sheets_service, args.spreadsheet_id):
        overall_status = False

    # 5. Probar funciones ARB_GET_... (lectura de celdas)
    # Esto solo funcionará si el Apps Script ya ha ejecutado las fórmulas y el BFF está activo
    if not test_arb_get_functions(sheets_service, args.spreadsheet_id):
        overall_status = False

    print("\n--- Resumen General ---")
    if overall_status:
        print("✅ La hoja de cálculo parece estar configurada correctamente (con posibles advertencias superficiales).")
        print("Por favor, verifica manualmente los triggers de Apps Script y la configuración de Script Properties.")
    else:
        print("❌ Se detectaron problemas en la configuración de la hoja de cálculo. Revisa los detalles anteriores.")
        print("Asegúrate de haber ejecutado los pasos manuales en Google Sheets y Apps Script.")

if __name__ == "__main__":
    main()


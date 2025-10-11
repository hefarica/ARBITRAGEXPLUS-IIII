import os
from dotenv import load_dotenv
from sheets_client import ensure_sheet_exists

load_dotenv()

SPREADSHEET_ID = os.getenv("SPREADSHEET_ID")

def create_all_sheets():
    sheet_names = [
        "BLOCKCHAINS",
        "ACTIVOS",
        "POOLS RECOMENDADOS",
        "PARÁMETROS DE ARBITRAJE",
        "ANÁLISIS MATEMÁTICO",
        "OUTPUT JSON",
        "HISTÓRICO"
    ]

    if not SPREADSHEET_ID:
        print("Error: SPREADSHEET_ID no está configurado en el archivo .env")
        return

    print(f"Asegurando la existencia de hojas en el Spreadsheet ID: {SPREADSHEET_ID}")
    for sheet_name in sheet_names:
        print(f"Intentando crear/verificar hoja: {sheet_name}")
        try:
            ensure_sheet_exists(SPREADSHEET_ID, sheet_name)
            print(f"Hoja \'{sheet_name}\' asegurada.")
        except Exception as e:
            print(f"Error al asegurar la hoja \'{sheet_name}\': {e}")

if __name__ == "__main__":
    create_all_sheets()


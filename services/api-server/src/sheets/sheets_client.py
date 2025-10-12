import os
from typing import List, Any, Dict, Optional

from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError


_SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive"
]


def _get_credentials() -> service_account.Credentials:
    key_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
    if not key_path or not os.path.exists(key_path):
        raise FileNotFoundError(
            "No se encontró GOOGLE_APPLICATION_CREDENTIALS o el archivo JSON no existe: "
            f"{key_path}"
        )
    return service_account.Credentials.from_service_account_file(
        key_path, scopes=_SCOPES
    )


def get_services():
    creds = _get_credentials()
    sheets = build("sheets", "v4", credentials=creds)
    drive = build("drive", "v3", credentials=creds)
    return sheets, drive


def read_values(spreadsheet_id: str, range_a1: str) -> List[List[Any]]:
    sheets, _ = get_services()
    try:
        result = sheets.spreadsheets().values().get(
            spreadsheetId=spreadsheet_id,
            range=range_a1
        ).execute()
        return result.get("values", [])
    except HttpError as e:
        raise RuntimeError(f"Error leyendo rango {range_a1}: {e}")


def write_values(
    spreadsheet_id: str,
    range_a1: str,
    values: List[List[Any]],
    value_input_option: str = "USER_ENTERED"
) -> Dict[str, Any]:
    sheets, _ = get_services()
    body = {"values": values}
    try:
        result = sheets.spreadsheets().values().update(
            spreadsheetId=spreadsheet_id,
            range=range_a1,
            valueInputOption=value_input_option,
            body=body
        ).execute()
        return result
    except HttpError as e:
        raise RuntimeError(f"Error escribiendo en {range_a1}: {e}")


def batch_update(spreadsheet_id: str, requests: List[Dict[str, Any]]) -> Dict[str, Any]:
    sheets, _ = get_services()
    try:
        result = sheets.spreadsheets().batchUpdate(
            spreadsheetId=spreadsheet_id,
            body={"requests": requests}
        ).execute()
        return result
    except HttpError as e:
        raise RuntimeError(f"Error en batchUpdate: {e}")


def _get_sheet_titles(spreadsheet: Dict[str, Any]) -> List[str]:
    titles = []
    for sh in spreadsheet.get("sheets", []):
        props = sh.get("properties", {})
        title = props.get("title")
        if title:
            titles.append(title)
    return titles


def ensure_sheet_exists(spreadsheet_id: str, sheet_title: str) -> None:
    sheets, _ = get_services()
    # Leer metadatos de la hoja
    meta = sheets.spreadsheets().get(spreadsheetId=spreadsheet_id).execute()
    titles = _get_sheet_titles(meta)

    if sheet_title in titles:
        return

    # Crear hoja si no existe
    reqs = [{
        "addSheet": {
            "properties": {"title": sheet_title}
        }
    }]
    batch_update(spreadsheet_id, reqs)


import os, time, json, requests, redis, pandas as pd
from oauth2client.service_account import ServiceAccountCredentials
import gspread

REDIS_URL = os.getenv('REDIS_URL','redis://localhost:6379')
SHEET_ID = os.getenv('SHEET_ID')

def connect_sheets():
    scope = ["https://spreadsheets.google.com/feeds","https://www.googleapis.com/auth/drive"]
    key_b64 = os.environ.get("GOOGLE_SERVICE_ACCOUNT_KEY_BASE64")
    email = os.environ.get("GOOGLE_SERVICE_ACCOUNT_EMAIL")
    if not key_b64 or not email: raise RuntimeError("Service Account envs faltantes")
    import base64, json as js
    key = base64.b64decode(key_b64).decode('utf-8')
    creds_json = js.loads(key)
    creds = ServiceAccountCredentials.from_json_keyfile_dict(creds_json, scope)
    return gspread.authorize(creds)

def main():
    r = redis.from_url(REDIS_URL)
    gc = connect_sheets()
    while True:
        try:
            ws = gc.open_by_key(SHEET_ID).worksheet("11_DASH_EXPORT")
            data = {
              "bff": "OK",
              "redis": "OK",
              "sheets": "OK"
            }
            r.set("axp:health", json.dumps(data))
            # (Opcional) escribir métricas al sheet (limitado por cuotas)
            time.sleep(30)
        except Exception as e:
            print("collector err:", e)
            time.sleep(10)

if __name__ == "__main__":
    main()

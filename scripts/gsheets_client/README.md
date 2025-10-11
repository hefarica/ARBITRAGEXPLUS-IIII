# Integración Google Sheets para ARBITRAGEX+

Este paquete te deja **leer parámetros** de tu Google Sheet y **escribir resultados en `Hoja 5`** (o la que definas), usando **Service Account**.

> **No pegues credenciales aquí en el chat.** Guarda el JSON de tu service account localmente en `keys/gsheets-sa.json` y comparte la hoja con ese correo como **Editor**.

---

## 🚀 Pasos rápidos (10 minutos)

1) **Convierte tu Excel a Google Sheets**
   - Sube `ARBITRAGEX+.xlsx` a Google Drive → clic derecho → *Abrir con → Hojas de cálculo de Google*.
   - Abre la hoja y copia el **Spreadsheet ID** desde la URL:  
     `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit#gid=0`

2) **Crea un proyecto en Google Cloud y habilita APIs**
   - Entra a **Google Cloud Console**.
   - Crea proyecto → Habilita **Google Sheets API** y **Google Drive API**.

3) **Crea una Service Account + clave JSON**
   - Navega a **IAM & Admin → Service Accounts** → *Create Service Account*.
   - Crea **Key** tipo **JSON**. Descarga el archivo y guárdalo en: `keys/gsheets-sa.json`.
   - Copia el `client_email` del JSON (ej: `my-bot@my-project.iam.gserviceaccount.com`).

4) **Comparte tu Google Sheet con la Service Account**
   - En la hoja → *Compartir* → pega el `client_email` → **Editor**.

5) **Configura variables de entorno**
   - Copia `.env.example` a `.env` y completa:
     - `SPREADSHEET_ID=<tu_id>`
     - `GOOGLE_APPLICATION_CREDENTIALS=./keys/gsheets-sa.json`

6) **Instala dependencias y prueba**
   ```bash
   python -m venv .venv && . .venv/bin/activate  # en Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   python main.py
   ```

---

## 🧩 ¿Qué hace este paquete?

- `sheets_client.py` → Cliente ligero con funciones:
  - `read_values(spreadsheet_id, "Parametros!A1:D20")`
  - `write_values(spreadsheet_id, "Hoja 5!A1", [[1,2,3]])`
  - `batch_update(spreadsheet_id, requests)` para operaciones avanzadas (agregar hoja, formateo, etc.).

- `main.py` → **Ejemplo real**:
  - Lee parámetros desde `Parametros!A1:D20` (ajústalo).
  - Calcula un pequeño resultado de muestra.
  - Escribe una tabla en `Hoja 5` (creará la hoja si no existe).

---

## 🔐 Buenas prácticas de seguridad

- **Nunca** subas `keys/gsheets-sa.json` a GitHub.
- Usa `.gitignore` para excluir la carpeta `keys/`.
- Otorga acceso **solo** a la hoja necesaria.
- Si pierdes la clave, **revoca** y **crea una nueva** desde Google Cloud.

---

## 🛠️ Snippets útiles

### Crear una hoja si no existe
```python
from sheets_client import ensure_sheet_exists
ensure_sheet_exists(spreadsheet_id, "Hoja 5")
```

### Escribir con reemplazo
```python
write_values(spreadsheet_id, "Hoja 5!A1", [["Col1","Col2"],[1,2]], value_input_option="USER_ENTERED")
```

### Leer un rango
```python
vals = read_values(spreadsheet_id, "Parametros!A2:C50")
```

---

## ❓ Troubleshooting

- **`The caller does not have permission`** → ¿Compartiste la hoja con el `client_email` de la Service Account como **Editor**?
- **`File not found`** → ¿El `SPREADSHEET_ID` es correcto?
- **`Not Found: Requested entity was not found`** al escribir → ¿La hoja/tab `Hoja 5` existe? Usa `ensure_sheet_exists`.

---

Hecho con ❤️ para acelerar tu integración.

import requests
import json
import os
import sys

# --- Configuración --- #
# Asegúrate de que tu BFF esté corriendo y accesible en esta URL
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:7080")
API_KEY = os.getenv("API_KEY", "your_api_key_here") # Si tu BFF requiere autenticación

HEADERS = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {API_KEY}" # Ajusta si tu BFF usa otro esquema de auth
}

def call_bff_endpoint(endpoint: str, method: str = "GET", data: dict = None):
    url = f"{BACKEND_URL}{endpoint}"
    print(f"[INFO] Llamando a {method} {url}")
    try:
        if method == "GET":
            response = requests.get(url, headers=HEADERS, timeout=10)
        elif method == "POST":
            response = requests.post(url, headers=HEADERS, json=data, timeout=10)
        else:
            raise ValueError("Método HTTP no soportado")
        
        response.raise_for_status() # Lanza una excepción para códigos de estado HTTP erróneos
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] Error al conectar con el BFF en {endpoint}: {e}")
        return None
    except json.JSONDecodeError:
        print(f"[ERROR] No se pudo decodificar la respuesta JSON de {endpoint}")
        return None

def test_arb_get_status():
    print("\n--- Probando ARB_GET_STATUS ---")
    response = call_bff_endpoint("/sheets/status")
    if response:
        print("Respuesta ARB_GET_STATUS:")
        print(json.dumps(response, indent=2))
        assert "services" in response and isinstance(response["services"], list), "Fallo: La respuesta no contiene una lista de servicios"
        print("✅ ARB_GET_STATUS funciona correctamente.")
    else:
        print("❌ ARB_GET_STATUS falló.")

def test_arb_get_routes():
    print("\n--- Probando ARB_GET_ROUTES ---")
    response = call_bff_endpoint("/sheets/routes/live")
    if response:
        print("Respuesta ARB_GET_ROUTES:")
        print(json.dumps(response, indent=2))
        assert "routes" in response and isinstance(response["routes"], list), "Fallo: La respuesta no contiene una lista de rutas"
        print("✅ ARB_GET_ROUTES funciona correctamente.")
    else:
        print("❌ ARB_GET_ROUTES falló.")

def test_arb_get_rpc_latency():
    print("\n--- Probando ARB_GET_RPC_LATENCY ---")
    response = call_bff_endpoint("/sheets/rpc/latency")
    if response:
        print("Respuesta ARB_GET_RPC_LATENCY:")
        print(json.dumps(response, indent=2))
        assert "items" in response and isinstance(response["items"], list), "Fallo: La respuesta no contiene una lista de latencias RPC"
        print("✅ ARB_GET_RPC_LATENCY funciona correctamente.")
    else:
        print("❌ ARB_GET_RPC_LATENCY falló.")

def test_arb_get_alerts():
    print("\n--- Probando ARB_GET_ALERTS ---")
    response = call_bff_endpoint("/sheets/alerts")
    if response:
        print("Respuesta ARB_GET_ALERTS:")
        print(json.dumps(response, indent=2))
        assert "alerts" in response and isinstance(response["alerts"], list), "Fallo: La respuesta no contiene una lista de alertas"
        print("✅ ARB_GET_ALERTS funciona correctamente.")
    else:
        print("❌ ARB_GET_ALERTS falló.")

def test_arb_get_pyth(symbol: str = "ETH/USD"):
    print(f"\n--- Probando ARB_GET_PYTH para {symbol} ---")
    response = call_bff_endpoint(f"/sheets/feeds/pyth?symbol={symbol}")
    if response:
        print(f"Respuesta ARB_GET_PYTH para {symbol}:")
        print(json.dumps(response, indent=2))
        assert "price" in response and isinstance(response["price"], (int, float)), "Fallo: La respuesta no contiene el precio"
        print(f"✅ ARB_GET_PYTH para {symbol} funciona correctamente.")
    else:
        print(f"❌ ARB_GET_PYTH para {symbol} falló.")

def test_push_config(spreadsheet_id: str = "test_id", trigger: str = "manual"):
    print("\n--- Probando pushConfig ---")
    data = {"spreadsheetId": spreadsheet_id, "trigger": trigger}
    response = call_bff_endpoint("/sheets/push-config", method="POST", data=data)
    if response:
        print("Respuesta pushConfig:")
        print(json.dumps(response, indent=2))
        assert response.get("success") is True, "Fallo: pushConfig no fue exitoso"
        print("✅ pushConfig funciona correctamente.")
    else:
        print("❌ pushConfig falló.")

def test_refresh_pools(spreadsheet_id: str = "test_id"):
    print("\n--- Probando refreshPools ---")
    data = {"spreadsheetId": spreadsheet_id}
    response = call_bff_endpoint("/sheets/refresh-pools", method="POST", data=data)
    if response:
        print("Respuesta refreshPools:")
        print(json.dumps(response, indent=2))
        assert response.get("success") is True, "Fallo: refreshPools no fue exitoso"
        print("✅ refreshPools funciona correctamente.")
    else:
        print("❌ refreshPools falló.")

def test_sync_thresholds(spreadsheet_id: str = "test_id"):
    print("\n--- Probando syncThresholds ---")
    data = {"spreadsheetId": spreadsheet_id}
    response = call_bff_endpoint("/sheets/sync-thresholds", method="POST", data=data)
    if response:
        print("Respuesta syncThresholds:")
        print(json.dumps(response, indent=2))
        assert response.get("success") is True, "Fallo: syncThresholds no fue exitoso"
        print("✅ syncThresholds funciona correctamente.")
    else:
        print("❌ syncThresholds falló.")

def test_clear_queue():
    print("\n--- Probando clearQueue ---")
    response = call_bff_endpoint("/sheets/exec/clear-queue", method="POST")
    if response:
        print("Respuesta clearQueue:")
        print(json.dumps(response, indent=2))
        assert response.get("success") is True, "Fallo: clearQueue no fue exitoso"
        print("✅ clearQueue funciona correctamente.")
    else:
        print("❌ clearQueue falló.")

def main():
    print("""
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   ARBITRAGEXPLUS - Apps Script BFF Integration Tester     ║
║   Simula llamadas de Apps Script al BFF para validación   ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    """)
    
    if not BACKEND_URL:
        print("[ERROR] BACKEND_URL no configurado. Por favor, establece la variable de entorno BACKEND_URL.")
        sys.exit(1)

    print(f"[INFO] Usando BACKEND_URL: {BACKEND_URL}")
    print(f"[INFO] Usando API_KEY: {API_KEY[:4]}...{API_KEY[-4:]}")

    # Pruebas de funciones GET (Custom Functions)
    test_arb_get_status()
    test_arb_get_routes()
    test_arb_get_rpc_latency()
    test_arb_get_alerts()
    test_arb_get_pyth("ETH/USD")
    test_arb_get_pyth("BTC/USD")

    # Pruebas de funciones POST (Acciones del menú)
    # Nota: Estas pruebas solo verifican que el BFF recibe la llamada y responde exitosamente.
    # No verifican la lógica subsiguiente en Redis o en otros servicios.
    test_push_config(spreadsheet_id="1qLKS8anyP8lb9jCVujT6KzTPjaSjNrAPYWhCxv4sChQ")
    test_refresh_pools(spreadsheet_id="1qLKS8anyP8lb9jCVujT6KzTPjaSjNrAPYWhCxv4sChQ")
    test_sync_thresholds(spreadsheet_id="1qLKS8anyP8lb9jCVujT6KzTPjaSjNrAPYWhCxv4sChQ")
    test_clear_queue()

    print("\n--- Pruebas de integración Apps Script <-> BFF completadas ---")
    print("Asegúrate de que tu BFF esté corriendo y que Redis esté configurado y accesible para resultados reales.")

if __name__ == "__main__":
    main()


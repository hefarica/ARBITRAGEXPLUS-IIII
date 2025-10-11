import os
from dotenv import load_dotenv

from sheets_client import read_values, write_values, ensure_sheet_exists

# Carga .env
load_dotenv()

SPREADSHEET_ID = os.getenv("SPREADSHEET_ID")
if not SPREADSHEET_ID:
    raise RuntimeError("Falta SPREADSHEET_ID en .env")

# === Configura tus rangos ===
RANGO_ENTRADA = "PARÁMETROS DE ARBITRAJE!A1:D20"   # Ajusta a tu layout real
HOJA_SALIDA = "Hoja 5"
RANGO_SALIDA = f"{HOJA_SALIDA}!A1"

def calcular_resultado(filas):
    """Ejemplo de cálculo: suma por columna + conteo de filas."""
    if not filas:
        return [["Sin datos"]]

    # Asume encabezados en la primera fila
    headers = filas[0]
    data = filas[1:]

    # Convierte a float donde se pueda
    def to_float(x):
        try:
            return float(str(x).replace(",", "."))
        except:
            return 0.0

    # Suma por columna (numéricas)
    sums = []
    for col_idx in range(len(headers)):
        col_vals = [to_float(row[col_idx]) for row in data if col_idx < len(row)]
        sums.append(sum(col_vals))

    # Construye una pequeña tabla de salida
    salida = []
    salida.append(["Resumen de Parámetros"])
    salida.append(["Filas (datos)", len(data)])
    salida.append([])
    salida.append(["Columna", "Suma"])
    for h, s in zip(headers, sums):
        salida.append([h, s])

    # Como ejemplo, añade una tabla simple al final
    salida.append([])
    salida.append(["Tabla ejemplo"])
    salida.append(["a", "b", "c"])
    salida.append([1, 2, 3])
    salida.append([4, 5, 6])

    return [ [str(c) for c in row] for row in salida ]


def main():
    # 1) Lee parámetros
    print(f"Leyendo: {RANGO_ENTRADA}")
    filas = read_values(SPREADSHEET_ID, RANGO_ENTRADA)

    # 2) Calcula algo
    valores_salida = calcular_resultado(filas)

    # 3) Asegura que exista la hoja de salida
    ensure_sheet_exists(SPREADSHEET_ID, HOJA_SALIDA)

    # 4) Escribe resultados desde A1
    print(f"Escribiendo en: {RANGO_SALIDA}")
    write_values(SPREADSHEET_ID, RANGO_SALIDA, valores_salida)

    print("OK: escritura completada.")


if __name__ == "__main__":
    main()

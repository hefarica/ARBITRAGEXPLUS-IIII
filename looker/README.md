# Looker Studio (11_DASH_EXPORT)

1. En Sheets, expón la pestaña **11_DASH_EXPORT** con columnas planas (sin arrays anidados).
2. En Looker Studio: Fuente de datos → Google Sheets → selecciona tu spreadsheet y la pestaña.
3. Crea campos calculados (p.ej. ROI_Neto_Pct, Spread_Pct).
4. Diseña tarjetas: Oportunidades activas, Latencia promedio, TVL total, Alertas por severidad.
5. Publica el dashboard y comparte enlace de solo lectura.

Tips:
- Evita 1000+ filas en tiempo real; resume cada 10s/60s para estabilidad.
- Usa filtros por chain/dex y fechas.

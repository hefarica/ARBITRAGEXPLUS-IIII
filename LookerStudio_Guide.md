# Guía rápida – Looker Studio con 11_DASH_EXPORT

1) En tu backend, expón un endpoint `/dash/export` que devuelva JSON con métricas agregadas.
2) En Google Sheets, crea hoja **11_DASH_EXPORT** con cabeceras claras.
3) Conecta Looker Studio:
   - Fuente: Google Sheets → selecciona tu documento → hoja `11_DASH_EXPORT`.
   - Crea gráficos de series temporales por fecha/hora, ROI, volumen, oportunidades.
4) Publica el informe y comparte solo lectura con tu equipo.

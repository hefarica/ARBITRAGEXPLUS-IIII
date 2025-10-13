#!/bin/bash

if [ ! -f "Dockerfile" ]; then
    echo "⚠️ Dockerfile no encontrado. Generando uno automático..."
    cat > Dockerfile <<EOF
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8080

CMD ["python", "app.py"]
EOF
    echo "✅ Dockerfile generado con éxito."
    python alert-system.py --type warning --message "Dockerfile generado automáticamente. Verificar que CMD apunte al archivo correcto."
else
    echo "✅ Dockerfile encontrado. No se generó uno nuevo."
fi


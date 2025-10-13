#!/bin/bash

echo "⏱️ CONFIGURANDO TIMEOUT DE BUILD (1800 segundos)..."

if [ ! -f "fly.toml" ]; then
    echo "❌ fly.toml no existe. Creando plantilla..."
    cat > fly.toml <<EOF
app = "arbitragexplus-api"

[build]
  builder = "heroku/buildpacks:20"
  timeout = 1800

[env]
  NODE_ENV = "production"

[[services]]
  internal_port = 8080
  protocol = "tcp"

  [[services.ports]]
    port = 80
    handlers = ["http"]

  [[services.ports]]
    port = 443
    handlers = ["http", "tls"]
EOF
    echo "✅ fly.toml generado con timeout=1800."
    python alert-system.py --type=success --message="fly.toml creado con timeout=1800 segundos para builds pesados."
    exit 0
fi

# Verificar si ya tiene timeout
if grep -q "^\[build\]" fly.toml && grep -q "timeout =" fly.toml; then
    echo "✅ timeout ya configurado en fly.toml."
    exit 0
fi

# Si tiene [build] pero sin timeout → añadirlo
if grep -q "^\[build\]" fly.toml; then
    echo "⚠️ fly.toml tiene [build] pero sin timeout. Añadiendo..."
    sed -i '/^\[build\]/a\  timeout = 1800' fly.toml
    echo "✅ timeout=1800 añadido a [build]."
    python alert-system.py --type=warning --message="timeout=1800 añadido a fly.toml para evitar error 'io: read/write on closed pipe'."
else
    # Si no tiene [build] → añadirlo completo
    echo "⚠️ fly.toml no tiene [build]. Creando sección completa con timeout..."
    sed -i '/^app =/a\
\
[build]\
  builder = "heroku/buildpacks:20"\
  timeout = 1800' fly.toml
    echo "✅ Sección [build] con timeout=1800 añadida."
    python alert-system.py --type=warning --message="Sección [build] con timeout=1800 añadida a fly.toml para evitar error de pipe."
fi


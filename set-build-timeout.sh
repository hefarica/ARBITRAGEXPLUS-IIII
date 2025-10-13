#!/bin/bash

echo "⏱️ CONFIGURANDO TIMEOUT DE BUILD (1800 segundos)..."

# Ensure fly.toml exists
if [ ! -f "fly.toml" ]; then
    echo "❌ fly.toml no existe. Creando plantilla..."
    cat > fly.toml <<EOF
app = "arbitragexplus-api"

[build]
  builder = "heroku/builder:22"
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
    echo "✅ fly.toml generado con builder=heroku/builder:22 y timeout=1800."
    python alert-system.py --type=success --message="fly.toml creado con builder=heroku/builder:22 y timeout=1800 segundos."
    exit 0
fi

# Ensure [build] section exists
if ! grep -q "^\[build\]" fly.toml; then
    echo "⚠️ fly.toml no tiene [build]. Creando sección completa..."
    # Add [build] section after app = "..."
    sed -i 
's/^app =.*/&\n\n[build]/' fly.toml
    echo "✅ Sección [build] creada."
    python alert-system.py --type=warning --message="Sección [build] creada en fly.toml."
fi

# Ensure builder is heroku/builder:22
if ! grep -q "builder = \"heroku/builder:22\"" fly.toml; then
    echo "⚠️ Builder no es heroku/builder:22 o no está definido. Corrigiendo..."
    # If builder exists, replace it. If not, add it.
    if grep -q "builder =" fly.toml; then
        sed -i 's/builder = .*/builder = "heroku\/builder:22"/' fly.toml
    else
        sed -i '/^\[build\]/a\  builder = "heroku/builder:22"' fly.toml
    fi
    echo "✅ Builder configurado a heroku/builder:22."
    python alert-system.py --type=success --message="Builder en fly.toml configurado a heroku/builder:22."
fi

# Ensure timeout is 1800
if ! grep -q "timeout = 1800" fly.toml; then
    echo "⚠️ Timeout no es 1800 o no está definido. Corrigiendo..."
    # If timeout exists, replace it. If not, add it.
    if grep -q "timeout =" fly.toml; then
        sed -i 's/timeout = .*/timeout = 1800/' fly.toml
    else
        sed -i '/^\[build\]/a\  timeout = 1800' fly.toml
    fi
    echo "✅ Timeout configurado a 1800."
    python alert-system.py --type=success --message="Timeout en fly.toml configurado a 1800."
fi

echo "✅ fly.toml verificado y configurado correctamente."


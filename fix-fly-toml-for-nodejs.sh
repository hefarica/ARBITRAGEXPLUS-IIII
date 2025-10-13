#!/bin/bash

if [ ! -f "fly.toml" ]; then
    echo "❌ fly.toml no existe. Creando plantilla..."
    cat > fly.toml <<EOF
app = "arbitragexplus-api"

[build]
  builder = "heroku/buildpacks:20"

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
    echo "✅ fly.toml generado para Node.js."
    exit 0
fi

# Verificar si ya tiene la configuración correcta
if grep -q "^\[build\]" fly.toml && grep -q "builder = \"heroku/buildpacks:20\"" fly.toml; then
    echo "✅ fly.toml ya está configurado para Node.js."
    exit 0
fi

# Si no está configurado correctamente, sobrescribir con la plantilla de Node.js
cat > fly.toml <<EOF
app = "arbitragexplus-api"

[build]
  builder = "heroku/buildpacks:20"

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

echo "✅ fly.toml corregido automáticamente para Node.js."
python alert-system.py --type success --message "fly.toml corregido automáticamente para Node.js."


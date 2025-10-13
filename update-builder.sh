#!/bin/bash

echo "🛠️ VERIFICANDO Y ACTUALIZANDO BUILDER EN fly.toml..."

if [ ! -f "fly.toml" ]; then
    echo "❌ fly.toml no existe. No se puede verificar el builder."
    exit 1
fi

# Verificar si tiene builder obsoleto (heroku/buildpacks:20)
if grep -q "builder = \"heroku/buildpacks:20\"" fly.toml; then
    echo "⚠️ Builder obsoleto detectado: heroku/buildpacks:20. Reemplazando por heroku/builder:22..."
    sed -i 's|builder = "heroku/buildpacks:20"|builder = "heroku/builder:22"|g' fly.toml
    echo "✅ Builder actualizado a heroku/builder:22."
    python alert-system.py --type=success --message="Builder obsoleto heroku/buildpacks:20 actualizado a heroku/builder:22 en fly.toml."
elif grep -q "builder = \"heroku/builder:22\"" fly.toml; then
    echo "✅ Builder ya es heroku/builder:22. Todo correcto."
else
    echo "ℹ️ No se encontró un builder específico o ya es una versión reciente. No se realizó ningún cambio."
fi


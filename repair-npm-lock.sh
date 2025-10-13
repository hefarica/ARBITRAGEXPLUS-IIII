#!/bin/bash

echo "🔧 REPARANDO package-lock.json..."

if [ ! -f "package.json" ]; then
    echo "❌ package.json no existe. No se puede reparar lock file."
    exit 1
fi

# Verificar si npm ci falla (desincronizado)
if ! npm ci --dry-run 2>/dev/null; then
    echo "⚠️ package-lock.json está desincronizado. Reparando..."
    
    # Eliminar lock file existente
    rm -f package-lock.json
    
    # Generar uno nuevo
    npm install --package-lock-only
    
    # Verificar que se generó
    if [ -f "package-lock.json" ]; then
        echo "✅ package-lock.json generado correctamente."
        python alert-system.py --type=success --message="package-lock.json reparado automáticamente. Sincronizado con package.json."
    else
        echo "❌ ERROR: No se pudo generar package-lock.json."
        exit 1
    fi
else
    echo "✅ package-lock.json ya está sincronizado con package.json."
fi


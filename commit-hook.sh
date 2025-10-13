#!/bin/bash

echo "🔍 Ejecutando validación de commit..."

# 1. Ejecutar validación completa del repo
./validate-repo.sh
if [ $? -ne 0 ]; then
    echo "❌ VALIDACIÓN FALLIDA. NO SE PUEDE COMMIT."
    exit 1
fi

# 2. Eliminar manifest.json si existe
if [ -f "manifest.json" ]; then
    rm -f manifest.json
    python alert-system.py --type warning --message "manifest.json detectado y eliminado para evitar conflicto."
fi

# 3. Validar formato de commit message
COMMIT_MSG=$(cat "$1")
if [[ ! "$COMMIT_MSG" =~ ^(fix|feat|chore|docs|style|refactor|test|build|ci): ]]; then
    echo "❌ El mensaje del commit debe empezar con: fix:, feat:, chore:, etc."
    echo "Ejemplo: 'fix: corregir fly.toml para Node.js - #MANU-DEPLOY'"
    exit 1
fi

if [[ ! "$COMMIT_MSG" =~ \#MANU-DEPLOY ]]; then
    echo "⚠️ Advertencia: El commit no contiene #MANU-DEPLOY. Recomendado para rastreabilidad."
fi

echo "✅ COMMIT VALIDADO. Procediendo..."


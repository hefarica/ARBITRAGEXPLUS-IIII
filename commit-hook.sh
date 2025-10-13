#!/bin/bash

echo "🔍 Ejecutando validación de commit..."

# 1. Validar que no haya cambios no staged
if [[ -n $(git diff --cached --name-only) ]]; then
    echo "✅ Cambios staged listos para commit."
else
    echo "❌ No hay cambios staged. Abortando."
    exit 1
fi

# 2. Ejecutar validación completa del repo
./validate-repo.sh
if [ $? -ne 0 ]; then
    echo "❌ VALIDACIÓN FALLIDA. NO SE PUEDE COMMIT."
    exit 1
fi

# 3. Validar formato de commit message
COMMIT_MSG=$(cat "$1")
if [[ ! "$COMMIT_MSG" =~ ^(fix|feat|chore|docs|style|refactor|test|build|ci): ]]; then
    echo "❌ El mensaje del commit debe empezar con: fix:, feat:, chore:, etc."
    echo "Ejemplo: 'fix: corregir fly.toml - #MANU-DEPLOY'"
    exit 1
fi

if [[ ! "$COMMIT_MSG" =~ \#MANU-DEPLOY ]]; then
    echo "⚠️ Advertencia: El commit no contiene #MANU-DEPLOY. Recomendado para rastreabilidad."
fi

# 4. Si hay cambios en fly.toml, comparar con ejemplo
if git diff --cached --name-only | grep -q "fly.toml"; then
    if ! cmp -s fly.toml fly.toml.example; then
        echo "⚠️ fly.toml ha cambiado. Verificar que sea: app = \"nombre\" (sin [app] block)"
        cat fly.toml
    fi
fi

echo "✅ COMMIT VALIDADO. Procediendo..."


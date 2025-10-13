#!/bin/bash

echo "🔍 VALIDANDO REPO DE PIES A CABEZA (MANU.IA-AUTONOMY-OS v10.0)..."

# 1. Ejecutar limpieza de manifest.json
./cleanup-manifest.sh

# 2. Detectar tipo de aplicación
./detect-app-type.sh
if [ $? -ne 0 ]; then
    echo "❌ ERROR: Fallo en la detección del tipo de aplicación."
    exit 1
fi
APP_TYPE=$(cat .app-type)

# 3. Corregir fly.toml para Node.js si aplica
if [ "$APP_TYPE" == "nodejs" ]; then
    ./fix-fly-toml-for-nodejs.sh
    if [ $? -ne 0 ]; then
        echo "❌ ERROR: Fallo al corregir fly.toml para Node.js."
        exit 1
    fi
fi

# 4. Asegurar timeout en fly.toml
./set-build-timeout.sh
if [ $? -ne 0 ]; then
    echo "❌ ERROR: Fallo al configurar el timeout de build en fly.toml."
    exit 1
fi

# 5. Reparar package-lock.json si es Node.js
if [ "$APP_TYPE" == "nodejs" ]; then
    ./repair-npm-lock.sh
    if [ $? -ne 0 ]; then
        echo "❌ ERROR: Fallo al reparar package-lock.json."
        exit 1
    fi
fi

# 6. Corregir submódulos Git
./fix-git-submodules.sh
if [ $? -ne 0 ]; then
    echo "❌ ERROR: Fallo al corregir submódulos Git."
    exit 1
fi

# 7. Actualizar builder en fly.toml
./update-builder.sh
if [ $? -ne 0 ]; then
    echo "❌ ERROR: Fallo al actualizar el builder en fly.toml."
    exit 1
fi

# 8. Corregir workflows de GitHub para submódulos
./fix-github-workflow.sh
if [ $? -ne 0 ]; then
    echo "❌ ERROR: Fallo al corregir workflows de GitHub para submódulos."
    exit 1
fi

# 9. Verificar que fly.toml existe
if [ ! -f "fly.toml" ]; then
    echo "❌ ERROR: fly.toml NO EXISTE en la raíz."
    exit 1
fi

# 10. Verificar que NO tiene [app] block
if grep -q "^\[app\]" fly.toml; then
    echo "❌ ERROR: fly.toml tiene [app] block. DEBE SER: app = \"nombre\""
    echo "   Ejemplo correcto: app = \"arbitragexplus-api\""
    exit 1
fi

# 11. Verificar que tiene app = "..."
if ! grep -q "^app =" fly.toml; then
    echo "❌ ERROR: fly.toml no tiene \"app = \"nombre\"\" en la raíz."
    exit 1
fi

# 12. Validar sintaxis TOML
if command -v toml-cli &> /dev/null; then
    toml-cli validate fly.toml
    if [ $? -ne 0 ]; then
        echo "❌ ERROR: fly.toml tiene errores de sintaxis TOML."
        exit 1
    fi
else
    echo "ℹ️ toml-cli no instalado. Saltando validación."
fi

# 13. Buscar carpetas inexistentes
INVALID_PATHS=("tmp/" "logs/" "cache/" "data/" "uploads/" "storage/")
for path in "${INVALID_PATHS[@]}"; do
    if grep -r "$path" . --exclude-dir=".git" --exclude-dir="node_modules" --exclude-dir=".pnpm-store" --include="*.py" --include="*.toml" --include="*.js" --include="*.sh" --include="*.md" --include="*.dockerfile" --include="*.txt" > /dev/null; then
        echo "⚠️ ADVERTENCIA: Referencia a \"$path\" encontrada. ¿Existe físicamente?"
        grep -r "$path" . --exclude-dir=".git" --exclude-dir="node_modules" --exclude-dir=".pnpm-store" --include="*.py" --include="*.toml" --include="*.js" --include="*.sh" --include="*.md" --include="*.dockerfile" --include="*.txt"
    fi
done

# 14. Verificar build (package.json o requirements.txt)
if [ "$APP_TYPE" == "nodejs" ]; then
    if [ ! -f "package.json" ]; then
        echo "❌ ERROR: App Node.js detectada pero package.json no existe."
        exit 1
    fi
elif [ "$APP_TYPE" == "python" ]; then
    if [ ! -f "requirements.txt" ]; then
        echo "❌ ERROR: App Python detectada pero requirements.txt no existe."
        exit 1
    fi
fi

# 15. Verificar .env y .env.example
if [ -f ".env" ] && [ ! -f ".env.example" ]; then
    echo "⚠️ ADVERTENCIA: .env existe pero no .env.example"
fi
if [ -f ".env.example" ] && [ ! -f ".env" ]; then
    echo "⚠️ ADVERTENCIA: .env.example existe pero no .env"
fi

# 16. Lint de Python (si hay archivos .py)
if [ "$APP_TYPE" == "python" ]; then
    if find . -name "*.py" -print -quit 2>/dev/null | grep -q .; then
        if command -v flake8 &> /dev/null; then
            flake8 .
            if [ $? -ne 0 ]; then
                echo "❌ ERROR: Errores de lint en Python."
                exit 1
            fi
        else
            echo "ℹ️ flake8 no instalado. Saltando."
        fi
    fi
fi

# 17. Lint de JSON (si hay package.json)
if [ "$APP_TYPE" == "nodejs" ]; then
    if [ -f "package.json" ]; then
        if command -v jq &> /dev/null; then
            jq empty package.json
            if [ $? -ne 0 ]; then
                echo "❌ ERROR: Errores de sintaxis JSON en package.json."
                exit 1
            fi
        else
            echo "ℹ️ jq no instalado. Saltando lint de JSON."
        fi
    fi
fi

echo "✅ VALIDACIÓN COMPLETA. TODO OK."
exit 0


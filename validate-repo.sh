#!/bin/bash

echo "🔍 VALIDANDO REPO DE PIES A CABEZA (MANU.IA-AUTONOMY-OS)..."

# 1. Verificar que fly.toml existe
if [ ! -f "fly.toml" ]; then
    echo "❌ ERROR: fly.toml NO EXISTE en la raíz."
    exit 1
fi

# 2. Verificar que NO tiene [app] block
if grep -q "^\[app\]" fly.toml; then
    echo "❌ ERROR: fly.toml tiene [app] block. DEBE SER: app = \"nombre\""
    echo "   Ejemplo correcto: app = \"arbitragexplus-api\""
    exit 1
fi

# 3. Verificar que tiene app = "..."
if ! grep -q "^app =" fly.toml; then
    echo "❌ ERROR: fly.toml no tiene \'app = \"nombre\"\' en la raíz."
    exit 1
fi

# 4. Validar sintaxis TOML
if command -v toml-cli &> /dev/null; then
    toml-cli validate fly.toml
    if [ $? -ne 0 ]; then
        echo "❌ ERROR: fly.toml tiene errores de sintaxis TOML."
        exit 1
    fi
else
    echo "ℹ️ toml-cli no instalado. Saltando validación."
fi

# 5. Buscar carpetas inexistentes referenciadas
INVALID_PATHS=("tmp/" "logs/" "cache/" "data/" "uploads/" "storage/")
for path in "${INVALID_PATHS[@]}"; do
        if grep -r "$path" . --include="*.py" --include="*.toml" --include="*.js" --include="*.sh" --include="*.md" --include="*.dockerfile" --include="*.txt" > /dev/null; then
        echo "⚠️ ADVERTENCIA: Referencia a \'$path\' encontrada. ¿Existe físicamente?"
        grep -r "$path" . --include="*.py" --include="*.toml" --include="*.js" --include="*.sh" --include="*.md" --include="*.dockerfile" --include="*.txt"
    fi
done

# 6. Verificar que todos los archivos en Dockerfile existen
if [ -f "Dockerfile" ]; then
    while IFS= read -r line; do
        if [[ $line =~ ^COPY\ +([^\ ]+) ]]; then
            file="${BASH_REMATCH[1]}"
            if [[ ! -f "$file" ]] && [[ ! -d "$file" ]]; then
                echo "❌ ERROR: Archivo copiado en Dockerfile no existe: $file"
                exit 1
            fi
        fi
    done < Dockerfile
fi

# 7. Verificar requirements.txt y archivos mencionados
if [ -f "requirements.txt" ]; then
    echo "✅ requirements.txt existe. (No se valida contenido por simplicidad)"
fi

# 8. Verificar .env y .env.example
if [ -f ".env" ] && [ ! -f ".env.example" ]; then
    echo "❌ ERROR: Existe .env pero no .env.example. Crear .env.example."
    exit 1
elif [ ! -f ".env" ] && [ -f ".env.example" ]; then
    echo "⚠️ ADVERTENCIA: Existe .env.example pero no .env. Crear .env a partir de .env.example."
fi

echo "✅ VALIDACIÓN COMPLETA. Todo OK."


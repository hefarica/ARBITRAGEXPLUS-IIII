#!/bin/bash

echo "🔧 CORRIGIENDO SUBMÓDULOS GIT..."

if [ ! -f ".gitmodules" ]; then
    echo "✅ No hay submódulos definidos. Todo limpio."
    exit 0
fi

# Inicializar y actualizar submódulos
echo "📦 Inicializando submódulos..."
git submodule init
git submodule update --init --recursive

# Verificar si hay errores
if [ $? -ne 0 ]; then
    echo "⚠️ Error al inicializar submódulos. Intentando forzar..."
    
    # Forzar la actualización
    git submodule foreach --recursive git reset --hard
    git submodule foreach --recursive git clean -dfx
    git submodule update --init --recursive
    
    if [ $? -ne 0 ]; then
        echo "❌ ERROR: No se pudieron corregir los submódulos. Revisar .gitmodules manualmente."
        python alert-system.py --type=error --message="No se pudieron corregir los submódulos Git. Revisar .gitmodules manualmente."
        exit 1
    else
        echo "✅ Submódulos corregidos con éxito (forzado)."
        python alert-system.py --type=success --message="Submódulos Git corregidos con éxito."
    fi
else
    echo "✅ Submódulos inicializados y actualizados."
    python alert-system.py --type=success --message="Submódulos Git inicializados y actualizados."
fi


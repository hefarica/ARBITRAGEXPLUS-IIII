#!/bin/bash

echo "🧹 LIMPIANDO MANIFEST.JS..."

if [ -f "manifest.json" ]; then
    rm -f manifest.json
    echo "✅ manifest.json eliminado."
    python alert-system.py --type=warning --message="manifest.json detectado y eliminado para evitar conflicto con tipo de app (Node.js)."
else
    echo "✅ No se encontró manifest.json. Todo limpio."
fi


#!/bin/bash

echo "🔍 Verificando configuración de build..."

if [ ! -f "Dockerfile" ]; then
    echo "❌ ERROR: Dockerfile no existe. Debes crearlo o usar buildpack."
    exit 1
fi

if [ -f "requirements.txt" ]; then
    echo "✅ requirements.txt encontrado. Build de Python válido."
elif [ -f "package.json" ]; then
    echo "✅ package.json encontrado. Build de Node.js válido."
else
    echo "❌ ERROR: No se encontró requirements.txt ni package.json. No se puede construir la imagen."
    exit 1
fi

echo "✅ Build configuration validada."


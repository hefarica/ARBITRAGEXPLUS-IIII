#!/bin/bash

echo "🔍 Detectando tipo de aplicación..."

if [ -f "package.json" ]; then
    echo "✅ App detectada: Node.js"
    echo "nodejs" > .app-type
    exit 0
fi

if [ -f "requirements.txt" ]; then
    echo "✅ App detectada: Python"
    echo "python" > .app-type
    exit 0
fi

if [ -f "go.mod" ]; then
    echo "✅ App detectada: Go"
    echo "go" > .app-type
    exit 0
fi

echo "❌ ERROR: No se detectó tipo de app (no se encontró package.json, requirements.txt, ni go.mod)"
exit 1


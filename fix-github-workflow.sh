#!/bin/bash

echo "🛠️ CORRIGIENDO WORKFLOWS DE GITHUB PARA SUBMÓDULOS..."

WORKFLOW_DIR=".github/workflows"

if [ ! -d "$WORKFLOW_DIR" ]; then
    echo "✅ No se encontró el directorio de workflows de GitHub. Todo limpio."
    python alert-system.py --type=success --message="No se encontraron workflows de GitHub. Todo limpio."
    exit 0
fi

FOUND_ISSUE=0

for workflow_file in "$WORKFLOW_DIR"/*.yml; do
    if [ -f "$workflow_file" ]; then
        # Check if 'uses: actions/checkout@v' is present
        if grep -q "uses: actions/checkout@v" "$workflow_file"; then
            # Check if 'submodules: true' is present
            if grep -q "submodules: true" "$workflow_file"; then
                echo "⚠️ Workflow \"$workflow_file\" tiene submodules: true. Corrigiendo a false..."
                sed -i ":a;N;s/\(uses: actions\/checkout@v[0-9]\+\)\n\s*with:\n\s*submodules: true/\1\n        with:\n          submodules: false/g;ta" "$workflow_file"
                FOUND_ISSUE=1
                python alert-system.py --type=warning --message="Workflow \"$workflow_file\" tenía submodules: true. Corregido a false."
            # Check if 'submodules:' is not present, but 'uses: actions/checkout@v' is
            elif ! grep -q "submodules:" "$workflow_file"; then
                echo "⚠️ Workflow \"$workflow_file\" usa actions/checkout pero no especifica submodules. Añadiendo submodules: false..."
                # Add 'with: submodules: false' after 'uses: actions/checkout@vX'
                sed -i ":a;N;s/\(uses: actions\/checkout@v[0-9]\+\)/\1\n        with:\n          submodules: false/g;ta" "$workflow_file"
                FOUND_ISSUE=1
                python alert-system.py --type=warning --message="Workflow \"$workflow_file\" no especificaba submodules. Añadido submodules: false."
            fi
        fi
    fi
done

if [ $FOUND_ISSUE -eq 0 ]; then
    echo "✅ Todos los workflows de GitHub están configurados correctamente para submódulos."
    python alert-system.py --type=success --message="Workflows de GitHub verificados. No se encontraron problemas de submódulos."
fi


name: Ops Task
description: Tarea operativa en Fly.io/CI/CD
title: "ops: <acción breve>"
labels: ["ops"]
body:
  - type: textarea
    attributes:
      label: Alcance
      description: Qué debe hacer MANU exactamente
      value: |
        - Validar fly.toml
        - Revisar scripts y rutas
        - Ejecutar sanity checks
        - Desplegar si corresponde
    validations:
      required: true
  - type: textarea
    attributes:
      label: Checklist de aceptación (DoD)
      value: |
        - [ ] Pipeline verde
        - [ ] /health 200 OK
        - [ ] changed-files adjunto
        - [ ] Sin rutas/imports rotos
        - [ ] Rollback plan documentado
    validations:
      required: true

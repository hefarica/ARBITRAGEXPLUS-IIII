name: Bug
description: Reporta un fallo reproducible
title: "bug: <resumen corto>"
labels: ["type:bug", "triage"]
body:
  - type: textarea
    attributes:
      label: Descripción
      description: ¿Qué sucede?
    validations:
      required: true
  - type: textarea
    attributes:
      label: Pasos para reproducir
      value: |
        1. ...
        2. ...
  - type: input
    attributes:
      label: Commit SHA
  - type: input
    attributes:
      label: Entorno (prod/pre/loc)
  - type: textarea
    attributes:
      label: Logs relevantes

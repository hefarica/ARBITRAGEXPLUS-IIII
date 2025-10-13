name: Feature
description: Solicita una mejora funcional
title: "feat: <resumen corto>"
labels: ["type:feature"]
body:
  - type: textarea
    attributes:
      label: Objetivo
      description: ¿Qué problema resuelve?
    validations:
      required: true
  - type: textarea
    attributes:
      label: Criterios de aceptación
      description: Condiciones para considerar la tarea completa
  - type: textarea
    attributes:
      label: Impacto esperado

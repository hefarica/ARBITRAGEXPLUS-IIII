name: Release Deploy
description: Checklist para despliegue a producción
title: "release: YYYY-MM-DD <nombre>"
labels: ["release"]
body:
  - type: textarea
    attributes:
      label: Alcance de la release
      description: Resumen y componentes impactados
  - type: textarea
    attributes:
      label: Checklist previo
      value: |
        - [ ] CI/CD verde
        - [ ] Smoke test plan listo
        - [ ] Backups/rollback plan listo
        - [ ] Ventana confirmada
  - type: textarea
    attributes:
      label: Post-deploy
      value: |
        - [ ] /health 200 OK
        - [ ] Dashboards revisados
        - [ ] Comunicado enviado

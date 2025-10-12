_Este archivo se genera automáticamente y se actualizará a medida que avance la implementación._

# Modelo de Branching

Este proyecto utiliza un modelo de branching basado en `trunk-based development`. El `trunk` es la rama principal (`main`), y todas las contribuciones se realizan a través de `short-lived feature branches` que se fusionan al `trunk` a través de Pull Requests (PRs).

## Flujo de Trabajo

1.  **Crear una rama:** Crea una nueva rama a partir de `main` para cada nueva `feature` o `bug fix`.
    ```bash
    git checkout -b feature/nombre-de-la-feature
    ```
2.  **Desarrollar:** Realiza los cambios necesarios en tu rama.
3.  **Probar:** Asegúrate de que todas las pruebas pasen y que no haya regresiones.
4.  **Crear un Pull Request (PR):** Abre un PR desde tu rama hacia `main`.
5.  **Revisión de Código:** El PR debe ser revisado y aprobado por al menos un `CODEOWNER`.
6.  **Fusionar:** Una vez aprobado, el PR se fusiona a `main`.


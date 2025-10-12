_Este archivo se genera automáticamente y se actualizará a medida que avance la implementación._

# ADR-004: Uso de Pyth Network como Oráculo de Precios

## Estado

Aceptado

## Contexto

El sistema de arbitraje requiere acceso a datos de precios de alta frecuencia y alta fidelidad para una amplia gama de activos en múltiples blockchains. La precisión y la latencia de estos datos son críticas para la rentabilidad y la mitigación de riesgos. Se evaluaron varios proveedores de oráculos, incluyendo Chainlink, Band Protocol y Pyth Network.

## Decisión

Se ha decidido utilizar **Pyth Network** como el principal oráculo de precios para el sistema. Pyth es un oráculo de nueva generación que agrega datos de precios de múltiples fuentes de alta calidad, incluyendo exchanges centralizados y creadores de mercado, para proporcionar una visión más precisa y en tiempo real del mercado.

## Consecuencias

*   **Positivas:**
    *   **Alta Frecuencia:** Pyth actualiza los precios con una frecuencia muy alta (sub-segundo), lo que es crucial para detectar oportunidades de arbitraje.
    *   **Alta Fidelidad:** Al agregar datos de múltiples fuentes, Pyth proporciona precios más robustos y resistentes a la manipulación.
    *   **Intervalos de Confianza:** Pyth proporciona un intervalo de confianza para cada precio, lo que permite al sistema evaluar el riesgo y la incertidumbre de los datos.
    *   **Amplia Cobertura de Activos:** Pyth cubre una amplia gama de activos en múltiples blockchains.

*   **Negativas:**
    *   **Complejidad de Integración:** La integración con Pyth puede ser más compleja que con otros oráculos, ya que requiere la gestión de cuentas de precios y la interpretación de datos más detallados.
    *   **Costo:** El uso de Pyth puede incurrir en costos de transacción para actualizar los precios en la cadena, aunque el modelo de Pyth está diseñado para ser eficiente.
    *   **Dependencia:** El sistema dependerá de la disponibilidad y la precisión de la red Pyth.

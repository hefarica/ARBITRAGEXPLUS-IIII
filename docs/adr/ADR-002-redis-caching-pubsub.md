_Este archivo se genera automáticamente y se actualizará a medida que avance la implementación._

# ADR-002: Uso de Redis para Caching y Pub/Sub

## Estado

Aceptado

## Contexto

El sistema requiere una solución de caching de alta velocidad para almacenar datos volátiles como precios de oráculos, estados de pools y rutas de arbitraje. Además, se necesita un mecanismo de publicación/suscripción (pub/sub) para la comunicación en tiempo real entre los diferentes microservicios (ej. `pyth-signal-watcher`, `optimizer-ts`, `ts-motor`, `api-server`). Las opciones consideradas incluyen una base de datos en memoria personalizada o un sistema de mensajería como Kafka/RabbitMQ para pub/sub.

## Decisión

Se ha decidido utilizar **Redis** para ambas funcionalidades: caching y pub/sub. Redis es una base de datos en memoria de código abierto, rápida y versátil, que ofrece estructuras de datos avanzadas y capacidades de mensajería robustas.

## Consecuencias

*   **Positivas:**
    *   **Rendimiento:** Redis es extremadamente rápido para operaciones de lectura y escritura, ideal para caching de datos en tiempo real.
    *   **Versatilidad:** Soporta múltiples estructuras de datos (strings, hashes, lists, sets, sorted sets) que son útiles para diferentes tipos de caching y gestión de estado.
    *   **Pub/Sub Integrado:** Su funcionalidad de pub/sub es simple y eficiente, permitiendo una comunicación de baja latencia entre servicios.
    *   **Facilidad de Uso:** Es relativamente fácil de configurar y mantener, con clientes disponibles para la mayoría de los lenguajes de programación.
    *   **Durabilidad Opcional:** Aunque es en memoria, Redis puede configurarse para persistir datos en disco, ofreciendo durabilidad si es necesario.

*   **Negativas:**
    *   **Consistencia:** Redis es un almacén de datos eventualmente consistente, lo que significa que no es adecuado para datos que requieren una consistencia fuerte inmediata.
    *   **Escalabilidad Horizontal de Pub/Sub:** Para volúmenes extremadamente altos de mensajes o requisitos de durabilidad de mensajes complejos, una solución dedicada como Kafka podría ser más adecuada, aunque Redis Streams puede mitigar esto.
    *   **Costo:** Para grandes volúmenes de datos en memoria, Redis puede ser costoso en términos de RAM.


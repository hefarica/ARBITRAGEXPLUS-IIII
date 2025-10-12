_Este archivo se genera automáticamente y se actualizará a medida que avance la implementación._

# ADR-005: Uso de Colas de Mensajes para la Orquestación

## Estado

Aceptado

## Contexto

El sistema necesita un mecanismo robusto y escalable para orquestar las tareas entre los diferentes microservicios. Esto incluye la gestión de la ejecución de rutas de arbitraje, el procesamiento de señales de precios y la generación de alertas. Se necesita una solución que desacople los servicios y permita el procesamiento asíncrono.

## Decisión

Se ha decidido utilizar **colas de mensajes** para la orquestación de tareas. Específicamente, se utilizará Redis Streams como la implementación inicial de las colas de mensajes, aprovechando la infraestructura de Redis ya existente. Para necesidades más avanzadas de durabilidad y procesamiento de flujos, se podría considerar la migración a una solución como RabbitMQ o Kafka en el futuro.

## Consecuencias

*   **Positivas:**
    *   **Desacoplamiento:** Las colas de mensajes desacoplan los servicios, permitiendo que evolucionen de forma independiente.
    *   **Escalabilidad:** Permiten escalar los servicios de forma individual para manejar diferentes cargas de trabajo.
    *   **Resiliencia:** Si un servicio se cae, los mensajes pueden permanecer en la cola y ser procesados una vez que el servicio se recupere.
    *   **Procesamiento Asíncrono:** Permiten el procesamiento asíncrono de tareas, lo que mejora la capacidad de respuesta y el rendimiento del sistema.
    *   **Simplicidad (con Redis Streams):** El uso de Redis Streams como implementación inicial es simple y aprovecha la infraestructura existente.

*   **Negativas:**
    *   **Complejidad:** La introducción de colas de mensajes añade una capa de complejidad al sistema.
    *   **Gestión de Mensajes:** Se requiere una gestión cuidadosa de los mensajes, incluyendo el manejo de errores, reintentos y mensajes muertos.
    *   **Monitoreo:** Se necesita un monitoreo adecuado de las colas para asegurar que los mensajes se procesan correctamente y no se acumulan.

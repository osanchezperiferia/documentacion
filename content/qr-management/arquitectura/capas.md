---
title: Capas del código
summary: Cómo está ordenado por capas el código de QR Management y en qué orden las recorre una petición.
---
# Capas del código

Cómo está ordenado el código de QR Management y por qué capas pasa una petición HTTP.

## Cómo recorre una petición el código

El código está ordenado por capas, y una petición las atraviesa en este orden:

| Capa | Carpeta | Qué hace |
|---|---|---|
| Filtro | `infraestructure/configuration/events` | Marca la petición con su `traceId` (ver [Trazabilidad](../api/index.md#trazabilidad)) |
| Controlador | `infraestructure/entry/points/controller` | Recibe la petición HTTP y se la pasa al handler |
| Handler | `application/handler` | Ejecuta el caso de uso: arma los datos, llama al dominio o al repositorio y decide la respuesta |
| Factory | `application/factory` | Arma cabeceras, bodies, filas y respuestas a partir de otros datos |
| Servicio de dominio | `domain/service` | Lógica de negocio, como validar la entrada. No todos los casos de uso pasan por esta capa |
| Puerto | `domain/port` | Interfaz con la que el código habla con lo externo, sin depender de cómo se implementa |
| Adaptador | `infraestructure/adapter` | Implementa los puertos: los clientes HTTP de servicios externos, el acceso a las tablas de DynamoDB y a Redis, el descifrado de tokens y el envío de notificaciones a la cola de SQS |
| Manejador de excepciones | `application/handler/exception` | Convierte un error en la respuesta HTTP que recibe el cliente. Hay uno por tipo de error, y cada página de endpoint dice en su Salida qué respuestas producen |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.

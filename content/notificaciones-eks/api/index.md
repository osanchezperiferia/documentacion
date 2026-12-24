---
title: Introducción
summary: Qué expone Notificaciones EKS por HTTP, cómo responde y qué acceso pide.
---
# Introducción

Notificaciones EKS no tiene una API de negocio: los avisos se piden con un mensaje en una cola, como explica [Procesos asíncronos](../procesos/index.md). Por HTTP solo se le puede preguntar si está arriba. Esta página explica esa única dirección.

## Endpoints

| Método | Ruta | Qué hace | Evidencia |
|---|---|---|---|
| `GET` | `/health` | Dice si el servicio está arriba | [build.gradle · 59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L59) |

El código no tiene controladores. `GET /health` lo publica Micronaut, porque el proyecto incluye `micronaut-management`, que lo activa por defecto. No recibe parámetros ni body, y no necesita cabeceras.

No hay ningún endpoint para enviar un aviso ni para consultar su resultado.

## Cómo responde la API

- **Éxito:** HTTP 200 con el estado en `status`. Se comprobó arrancando el servicio en local.
- **Servicio con problemas:** HTTP 503, también con el estado en `status`.

| Caso | HTTP | Cuerpo |
|---|---|---|
| Las comprobaciones de Micronaut salen bien | 200 | `{"status":"UP"}` |
| Una comprobación da `DOWN`, como la del espacio libre en disco | 503 | `{"status":"DOWN"}` |
| Llega la cabecera `idtoken` y no se puede descifrar | 500 | `{"code":500,"message":"Internal Server Error"}` |
| Faltan `cipher.aes.secret-key` o `cipher.aes.transformation` | — | No llega respuesta. En la prueba local, la petición siguió sin respuesta a los 8 segundos |

El 503 sale de `HealthEndpoint` y la comprobación del disco, de `DiskSpaceIndicator`, los dos en micronaut-management 3.6.0. El 503 y el 500 no se probaron con una llamada.

**Salida · lo que responde**

```json
{
  "status": "UP"
}
```

> **Importante.** Un `UP` no quiere decir que los avisos se estén enviando. En la prueba local, el servicio respondió `UP` con la cola apagada. El resultado de cada aviso solo se ve en el log. [NotificationListener.java · 53-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L53-L54)

## Autenticación y autorización

`GET /health` no pide credenciales. El proyecto no incluye un módulo de seguridad ni filtros propios. [build.gradle · 41-84](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L41-L84)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), también a `/health`, aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae, lo descifra con AES y copia algunos de sus datos en la petición. Ningún código del servicio los usa.

El filtro se crea con la primera petición y exige `cipher.aes.secret-key` y `cipher.aes.transformation`. Comprobado en `SessionFilter.class` y `AESDecryptionService.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`. [build.gradle · 48-50](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L48-L50)

---
title: Visión general
summary: Cómo llega una petición al servicio, quién la protege, qué cabeceras se envían y dónde está la documentación de cada grupo de endpoints.
---
# Visión general

La API de QR Management es REST, responde en JSON y todas sus rutas empiezan por `/v1/qr`. Esta página explica lo que comparten todos los endpoints. El detalle de cada uno está en su grupo, en la tabla del final.

## Cómo llega una petición

El cliente no llama al microservicio directamente. La petición pasa por el API Gateway de AWS y por el clúster de Kubernetes (EKS) donde corre el servicio:

```mermaid
sequenceDiagram
  accTitle: Camino de una petición hasta el microservicio
  participant C as Cliente
  participant G as API Gateway
  participant A as Ambassador
  participant S as qr-api-svc
  C->>G: GET /v1/qr/transaction
  G->>A: GET /qr/v1/qr/transaction (VPC Link)
  A->>S: todo lo que empieza por /qr/
  S-->>C: respuesta
```

**Paso a paso**

1. El cliente llama al **API Gateway** con la ruta pública, por ejemplo `GET /v1/qr/transaction`. Ahí se valida al usuario (ver [Autenticación](#autenticación)).
2. El API Gateway reenvía la petición a la red interna del clúster por un **VPC Link** y le agrega el prefijo `/qr/`: `/qr/v1/qr/transaction`.
3. **Ambassador**, el enrutador de entrada del clúster, envía todo lo que empieza por `/qr/` al servicio `qr-api-svc`. Es igual en desarrollo, stage y producción.
4. `qr-api-svc` entrega la petición al microservicio, que escucha en el puerto 8080, y la respuesta vuelve por el mismo camino.

Todo esto está definido en el propio repositorio: el contrato del API Gateway en `api-docs.json` y la configuración del clúster en la carpeta `eks/` (un archivo por ambiente).

> **Por validar.** Que Ambassador quite el prefijo `/qr/` antes de entregar la petición. La configuración no lo dice de forma explícita; depende del comportamiento por defecto de Ambassador.

Dos rutas del API Gateway no llegan a este servicio por HTTP: `POST /v1/qr` y `POST /v1/qr/transaction` dejan un mensaje en una cola SQS que el servicio procesa después. Esos procesos se documentarán más adelante.

## Autenticación

El microservicio no valida quién lo llama. Esa tarea la hace el API Gateway antes de reenviar la petición:

- El API Gateway usa un **autorizador** (una función Lambda) que revisa dos cabeceras: `Authorization`, el token de acceso del usuario, e `idtoken`, su token de identidad. Si el autorizador rechaza la petición, esta nunca llega al servicio.
- Algunos endpoints abren el `idtoken` para saber qué comercio y qué usuario hacen la petición: lo descifran y leen sus datos. No vuelven a comprobar la firma del token; confían en que el autorizador ya lo hizo.

> **Por validar.** Cómo se protegen los cinco endpoints de Sucursales (`/v1/qr/branch-office`). No están publicados en el API Gateway y el servicio no les pone ninguna protección. Puede que solo se llamen desde dentro del clúster, a través de Ambassador.

## Cabeceras comunes

| Cabecera | Obligatoria | Para qué sirve |
|---|---|---|
| `Authorization` | Sí, en las rutas del API Gateway | Token de acceso del usuario. Lo revisa el autorizador. |
| `idtoken` | Sí, en las rutas del API Gateway | Token de identidad del usuario, cifrado. Lo revisa el autorizador y algunos endpoints lo abren para saber el comercio y el usuario. |
| `x-amzn-requestid` | No | Identificador de la petición para seguirla en los logs. Lo pone el API Gateway. |
| `X-Request-ID` | No | Identificador alternativo para los logs. Se usa si no llega `x-amzn-requestid`; si no llega ninguno, el servicio genera uno. |

Las cabeceras propias de un endpoint se explican en su página.

## Errores

Todos los endpoints comparten un mismo formato y una misma lista de errores. Están en [Errores comunes](errores.md).

## Endpoints

| Grupo | Qué cubre | Endpoints | Documentación |
|---|---|---|---|
| Sucursales | Registrar, consultar, listar y actualizar las sucursales de un comercio, bajo `/v1/qr/branch-office`. | 5 | [Sucursales](sucursales/index.md) |

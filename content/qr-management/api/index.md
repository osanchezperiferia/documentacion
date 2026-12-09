---
title: Visión general
summary: Cómo llega una petición al servicio, cómo se autentica, qué cabeceras lleva, cómo responde y qué endpoints están documentados.
---
# Visión general

La API de QR Management es una API REST que responde en JSON. Todas sus rutas empiezan por `/v1/qr`. Esta página reúne lo que comparten todos los endpoints; el detalle de cada uno está en su propia página.

## Cómo llega una petición

El cliente nunca llama al microservicio directamente: la petición entra por el API Gateway de AWS y de ahí pasa al clúster de Kubernetes (EKS) donde corre el servicio.

```mermaid
sequenceDiagram
  accTitle: Camino de una petición hasta el microservicio
  participant C as Cliente
  participant G as API Gateway
  participant A as Ambassador
  participant S as QR Management
  C->>G: GET /v1/qr/transaction
  G->>A: GET /qr/v1/qr/transaction
  A->>S: Reenvía todo lo que empieza por /qr/
  S-->>C: Respuesta
```

1. El cliente llama al **API Gateway** con la ruta pública, por ejemplo `GET /v1/qr/transaction`. Ahí se autentica al usuario (ver [Autenticación](#autenticación)).
2. El API Gateway reenvía la petición a la red interna del clúster y le antepone el prefijo `/qr/`.
3. **Ambassador**, la puerta de entrada del clúster, envía todo lo que empieza por `/qr/` al servicio de QR Management. La regla es la misma en desarrollo, stage y producción.
4. El microservicio atiende la petición en el puerto 8080 y la respuesta vuelve por el mismo camino.

Este recorrido está definido en el repositorio del servicio: el contrato del API Gateway en `api-docs.json` y la configuración del clúster en la carpeta `eks/`, con un archivo por ambiente.

> **Por validar.** Si Ambassador quita el prefijo `/qr/` antes de entregar la petición. La configuración no lo indica de forma explícita.

Hay dos rutas del API Gateway que no llegan al servicio por HTTP: `POST /v1/qr` y `POST /v1/qr/transaction` dejan un mensaje en una cola SQS, y el servicio lo procesa después. Esos procesos se documentarán más adelante.

## Autenticación

El microservicio no comprueba quién lo llama; de eso se encarga el API Gateway antes de reenviar la petición.

- El API Gateway usa un **autorizador**, una función Lambda que revisa dos cabeceras: `Authorization`, con el token de acceso del usuario, e `idtoken`, con su token de identidad. Si el autorizador rechaza la petición, esta nunca llega al servicio.
- Algunos endpoints descifran el `idtoken` para saber qué comercio y qué usuario hacen la petición. No vuelven a verificar la firma del token, porque el autorizador ya lo hizo.

> **Por validar.** Cómo se protegen los endpoints de Sucursales (`/v1/qr/branch-office`). No están publicados en el API Gateway y el servicio no les aplica ninguna protección; es posible que solo se llamen desde dentro del clúster.

## Cabeceras comunes

| Cabecera | Obligatoria | Para qué sirve |
|---|---|---|
| `Authorization` | Sí, en las rutas del API Gateway | Token de acceso del usuario. Lo revisa el autorizador. |
| `idtoken` | Sí, en las rutas del API Gateway | Token de identidad del usuario, cifrado. Lo revisa el autorizador, y algunos endpoints lo descifran para saber el comercio y el usuario. |
| `x-amzn-requestid` | No | Identificador de la petición para seguirla en los logs. Lo agrega el API Gateway. |
| `X-Request-ID` | No | Identificador alternativo para los logs. Se usa cuando no llega `x-amzn-requestid`; si no llega ninguno de los dos, el servicio genera uno. |

Si un endpoint necesita otras cabeceras, se explican en su página.

## Respuestas y errores

Cuando un endpoint falla de forma controlada, responde con este cuerpo:

```json
{
  "statusCode": "400",
  "message": "Branch profile not found"
}
```

- `statusCode` es un texto con el código del error. No siempre coincide con el código HTTP de la respuesta.
- `message` describe el error.

Si ocurre un error no previsto, el servicio responde **HTTP 500** con un texto plano, no JSON: `Error, please wait a few minutes before you try again.`

Cada endpoint documenta en su página todas sus respuestas, incluidos sus errores.

## Endpoints

| Grupo | Qué cubre | Endpoints | Documentación |
|---|---|---|---|
| Sucursales | Registrar, consultar, listar y actualizar las sucursales de un comercio. | 5 | [Sucursales](sucursales/index.md) |

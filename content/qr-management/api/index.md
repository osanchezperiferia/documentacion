---
title: Visión general
summary: Cómo se expone el servicio, cómo se autentica, qué cabeceras lleva, cómo responde y qué endpoints están documentados.
---
# Visión general

La API de QR Management es una API REST que responde en JSON. Todas sus rutas empiezan por `/v1/qr`. Esta página reúne lo que comparten todos los endpoints; el detalle de cada uno está en su propia página.

## Cómo se expone el servicio

El repositorio del microservicio define dos piezas de infraestructura: el contrato del **API Gateway** de AWS, en `api-docs.json`, y la configuración del **clúster de Kubernetes (EKS)**, en la carpeta `eks/`, con una carpeta por ambiente.

### API Gateway

`api-docs.json` publica estas rutas. Todas pasan por el autorizador `lambda-authorizer-request` (ver [Autenticación](#autenticación)).

| Ruta pública | Destino |
|---|---|
| `GET /v1/qr` | `http://AWS_REQUEST_URI_PB/qr/v1/qr`, por VPC Link |
| `GET /v1/qr/transaction` | `http://AWS_REQUEST_URI_PB/qr/v1/qr/transaction`, por VPC Link |
| `GET /v1/qr/transaction/motive` | `http://AWS_REQUEST_URI_PB/qr/v1/qr/transaction/motive`, por VPC Link |
| `POST /v1/qr/error` | `http://AWS_REQUEST_URI_PB/qr/v1/qr/error`, por VPC Link |
| `POST /v1/qr/error/email` | `http://AWS_REQUEST_URI_PB/qr/v1/qr/error/email`, por VPC Link |
| `POST /v1/qr/revtx/email` | `http://AWS_REQUEST_URI_PB/qr/v1/qr/revtx/email`, por VPC Link |
| `POST /v1/qr/physical` | Un balanceador de carga de AWS con dirección fija: `…elb.us-east-2.amazonaws.com/qr/v1/qr/physical` |
| `GET /v1/useraval` | `http://AWS_REQUEST_URI_PB/qr/v1/useraval` |
| `POST /v1/qr` | La cola SQS `dale-portal-sqs-registrations-qr` |
| `POST /v1/qr/transaction` | La cola SQS `dale-portal-sqs-cancellations-qr` |

`AWS_REQUEST_URI_PB` es un marcador que se reemplaza al desplegar; su valor no está en el repositorio. Las dos rutas que van a SQS no llegan al servicio por HTTP: el servicio lee esas colas y procesa los mensajes. Esos procesos se documentarán más adelante.

> **Por validar.** El destino de `GET /v1/useraval`. El API Gateway la envía a `/qr/v1/useraval`, pero el servicio atiende esa operación en `/v1/qr/useraval`.

### Clúster de Kubernetes

```mermaid
flowchart LR
  accTitle: Entrada al servicio dentro del clúster
  A["Ambassador<br/>prefijo /qr/"] --> S["Servicio qr-api-svc<br/>puerto 80"]
  S --> P["Contenedor del microservicio<br/>puerto 8080"]
```

1. **Ambassador.** Una regla (`mapping.yaml`) envía todo lo que empieza por `/qr/` al servicio `qr-api-svc`. Existe en desarrollo, stage y producción. En desarrollo y producción el tiempo de espera es de 14 segundos, y en producción además se permite CORS desde cualquier origen.
2. **qr-api-svc** (`service.yaml`). Recibe en el puerto 80 y entrega en el puerto 8080.
3. **Microservicio** (`deployment.yaml`). El contenedor escucha en el puerto 8080. Sus rutas empiezan por `/v1/qr`, sin el prefijo `/qr/`.

## Autenticación

El autorizador está definido en `api-docs.json`:

- Es una función Lambda de tipo *request* (`lambda-authorizer-request`).
- Revisa dos cabeceras: `Authorization` e `idtoken`.
- No guarda en caché su resultado: revisa cada petición.

El microservicio no tiene un módulo de seguridad propio. Cuatro endpoints leen la cabecera `idtoken` y la descifran para obtener los datos del comercio y del usuario: `POST /v1/qr/error`, `POST /v1/qr/error/email`, `POST /v1/qr/revtx/email` y `POST /v1/qr/physical`.

> **Por validar.** Cómo se protegen los endpoints de Sucursales (`/v1/qr/branch-office`). No están en `api-docs.json` y el servicio no les aplica ninguna protección.

## Cabeceras comunes

| Cabecera | Obligatoria | Para qué sirve |
|---|---|---|
| `Authorization` | Sí, en las rutas del API Gateway | La revisa el autorizador. |
| `idtoken` | Sí, en las rutas del API Gateway | La revisa el autorizador, y algunos endpoints la descifran para saber el comercio y el usuario. |
| `x-amzn-requestid` | No | Si llega, el servicio la usa como identificador de la petición en los logs. |
| `X-Request-ID` | No | Se usa en los logs cuando no llega `x-amzn-requestid`. Si no llega ninguna de las dos, el servicio genera un identificador. |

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

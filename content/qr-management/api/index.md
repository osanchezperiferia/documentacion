---
title: Visión general
summary: Lo que comparten todos los endpoints: autenticación, cabeceras, configuración y formato de las respuestas.
---
# Visión general

La API de QR Management es una API REST que responde en JSON. Todas sus rutas empiezan por `/v1/qr`. Esta página reúne lo que comparten todos los endpoints; el detalle de cada uno está en su propia página.

> **Por validar.** Cómo llegan las peticiones al servicio en cada ambiente: API Gateway, balanceadores y clúster. El repositorio trae archivos de despliegue, pero falta confirmar que estén al día con lo que hay en AWS.

## Autenticación

El microservicio no tiene un módulo de seguridad: no valida tokens ni sesiones por sí mismo.

Cuatro endpoints reciben la cabecera `idtoken` y la descifran para obtener los datos del comercio y del usuario: `POST /v1/qr/error`, `POST /v1/qr/error/email`, `POST /v1/qr/revtx/email` y `POST /v1/qr/physical`. Los endpoints de [Sucursales](sucursales/index.md) no reciben ningún token.

## Cabeceras comunes

El servicio lee estas cabeceras en todas las rutas para identificar cada petición en los logs:

| Cabecera | Obligatoria | Para qué sirve |
|---|---|---|
| `x-amzn-requestid` | No | Si llega, es el identificador de la petición en los logs. |
| `X-Request-ID` | No | Se usa cuando no llega `x-amzn-requestid`. Si no llega ninguna de las dos, el servicio genera un identificador. |

Las cabeceras propias de cada endpoint se explican en su página.

## Configuración

Los valores que cambian por ambiente, como el nombre de la tabla de sucursales o las direcciones de los proveedores externos, no están en el repositorio: el servicio los lee al arrancar de **AWS Systems Manager Parameter Store**, bajo la ruta `/<ambiente>/`. El ambiente sale de la variable `DALE_ENVIRONMENT`; si no está definida, se usa `/dale-portal-dev/`. Por eso, para conocer un valor concreto hay que consultarlo en AWS.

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

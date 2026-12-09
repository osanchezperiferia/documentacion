---
title: Introducción
summary: Qué es la API de QR Management y qué grupos de endpoints están documentados.
---
# Introducción

La API de QR Management es una **API REST** que recibe y devuelve **JSON**.

> **Por validar.** Cómo llegan las peticiones al servicio en cada ambiente: API Gateway, balanceadores y clúster. El repositorio trae archivos de despliegue, pero falta confirmar que estén al día con lo que hay en AWS.

## Autenticación

Ninguna ruta exige autenticación dentro del servicio: no tiene un módulo de seguridad ni un filtro que revise tokens. Los endpoints que reciben algún token lo indican en su página.

## Trazabilidad

Todas las peticiones pasan por un filtro que les asigna un identificador. En el código del servicio, ese identificador solo se usa para escribirlo en cada línea de log de la petición: no se devuelve en la respuesta ni se envía a otros servicios.

| Prioridad | De dónde sale el identificador |
|---|---|
| 1 | La cabecera `x-amzn-requestid`, si llega. |
| 2 | La cabecera `X-Request-ID`, si no llega la anterior. |
| 3 | Un UUID que genera el servicio, si no llega ninguna de las dos. |

Ninguna de las dos cabeceras es obligatoria.

## Endpoints

| Grupo | Qué cubre | Endpoints | Documentación |
|---|---|---|---|
| Sucursales | Registrar, consultar, listar y actualizar las sucursales de un comercio. | 5 | [Sucursales](sucursales/index.md) |

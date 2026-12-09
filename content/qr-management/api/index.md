---
title: Introducción
summary: Qué es la API de QR Management y qué grupos de endpoints están documentados.
---
# Introducción

La API de QR Management es una **API REST** que recibe y devuelve **JSON**. Todas sus rutas empiezan por `/v1/qr`.

## Autenticación

Ninguna ruta exige autenticación dentro del servicio: no tiene un módulo de seguridad, y el único filtro que se aplica a todas las peticiones es el de trazabilidad. Los endpoints que reciben algún token lo indican en su página.

## Trazabilidad

Todas las peticiones pasan por un filtro que les asigna un identificador para los logs. Si la petición trae la cabecera `x-amzn-requestid`, usa ese valor; si no, usa `X-Request-ID`; y si no trae ninguna de las dos, genera uno. Ninguna de las dos cabeceras es obligatoria.

> **Por validar.** Cómo llegan las peticiones al servicio en cada ambiente: API Gateway, balanceadores y clúster. El repositorio trae archivos de despliegue, pero falta confirmar que estén al día con lo que hay en AWS.

## Endpoints

| Grupo | Qué cubre | Endpoints | Documentación |
|---|---|---|---|
| Sucursales | Registrar, consultar, listar y actualizar las sucursales de un comercio. | 5 | [Sucursales](sucursales/index.md) |

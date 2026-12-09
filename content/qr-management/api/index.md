---
title: Introducción
summary: Qué es la API de QR Management y qué grupos de endpoints están documentados.
---
# Introducción

La API de QR Management es una **API REST** que responde en **JSON**. Todas sus rutas empiezan por `/v1/qr`.

El servicio no tiene autenticación propia: no valida tokens ni sesiones. Los endpoints que necesitan datos del usuario los leen de las cabeceras que reciben, y cada página lo explica.

> **Por validar.** Cómo llegan las peticiones al servicio en cada ambiente: API Gateway, balanceadores y clúster. El repositorio trae archivos de despliegue, pero falta confirmar que estén al día con lo que hay en AWS.

## Endpoints

| Grupo | Qué cubre | Endpoints | Documentación |
|---|---|---|---|
| Sucursales | Registrar, consultar, listar y actualizar las sucursales de un comercio. | 5 | [Sucursales](sucursales/index.md) |

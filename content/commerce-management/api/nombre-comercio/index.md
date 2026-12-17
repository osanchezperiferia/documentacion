---
title: Nombre del comercio
summary: Qué valida el grupo Nombre del comercio, su endpoint y de dónde salen las palabras bloqueadas.
---
# Nombre del comercio

Qué valida el grupo Nombre del comercio, qué endpoint tiene y de dónde salen las palabras que bloquea.

## Qué es

Antes de aceptar el nombre de un comercio, el portal puede preguntar si es válido. El servicio calcula qué proporción del nombre son palabras de la lista de palabras bloqueadas, en total (densidad) y entre las palabras distintas (unicidad). Si alguna pasa su umbral, lo bloquea. [CommerceNameValidatorHandler.java · 28-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceNameValidatorHandler.java#L28-L45), [CommerceNameEvaluationService.java · 21-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceNameEvaluationService.java#L21-L40)

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/commerce/validate-name` | Valida el nombre de la cabecera `commerceName` y dice si es válido | [Validar nombre del comercio](validar-nombre.md) |

## Dónde se guarda

El endpoint no guarda el nombre. Lee las palabras bloqueadas de la [caché de palabras bloqueadas](../../arquitectura/datos.md#caché-de-palabras-bloqueadas) o, si no están, de la [tabla de palabras bloqueadas](../../arquitectura/datos.md#tabla-de-palabras-bloqueadas).

Ficha en el diccionario de datos: [Caché de palabras bloqueadas](../../arquitectura/datos.md#caché-de-palabras-bloqueadas), [Tabla de palabras bloqueadas](../../arquitectura/datos.md#tabla-de-palabras-bloqueadas).

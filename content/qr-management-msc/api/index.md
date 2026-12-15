---
title: Introducción
summary: Grupos de endpoints de QR Management MSC y reglas comunes de sus respuestas.
---
# Introducción

La API de QR Management MSC trabaja con JSON. Esta página reúne sus grupos y sus respuestas comunes. El detalle de cada operación está en su propia página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---:|---|
| Generación de QR | Consultar el avance y generar un QR de forma directa | 2 | [Generación de QR](generacion-qr/index.md) |
| Tarjeta de exhibición | Crear URL firmadas para cargar o consultar el PDF | 2 | [Tarjeta de exhibición](tarjeta-exhibicion/index.md) |
| Comprobantes de reversión | Crear URL firmadas para cargar o consultar el PDF | 2 | [Comprobantes de reversión](comprobantes-reversion/index.md) |

Las seis rutas salen de los tres controladores. El proyecto publica además `GET /health`. [application.yml · 7-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L7-L9)

El recorrido que inicia una cola está en [Procesos asíncronos](../procesos/index.md).

## Cómo responde la API

Estas reglas aplican cuando intervienen los manejadores propios de excepciones.

| Caso | HTTP | Cuerpo |
|---|---:|---|
| Identificador de comercio vacío al consultar estado | 412 | `statusCode` `01` y `message` `INVALID COMMERCE ID` |
| No hay traza para el comercio | 412 | `statusCode` `02` y `message` `CAN NOT FIND QR GENERATION` |
| No se puede descifrar `idtoken` | 400 | `statusCode` `10` y el mensaje de cifrado |
| El token no se puede leer | 400 | `statusCode` `11` y el mensaje de token inválido |
| No hay conexión con Redis | 412 | `statusCode` `12` y el mensaje de la excepción |
| No se firma la URL de documento | 412 | `statusCode` `04` o `05`, según la operación |
| Excepción no controlada | 500 | Texto plano `Error, please wait a few minutes before you try again.` |

[QrGenerationStatusExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/QrGenerationStatusExceptionHandler.java#L26-L35), [GeneralExceptionHandler.java · 22-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L22-L30)

**Salida · lo que responde** cuando no hay traza:

```json
{
  "statusCode": "02",
  "message": "CAN NOT FIND QR GENERATION"
}
```

## Autenticación y trazabilidad

Los controladores no tienen una anotación de autorización. Cuatro endpoints reciben la cabecera `idtoken`, la descifran y toman el atributo `custom:commerce` del JWT. El código no verifica la firma del JWT antes de leer ese atributo.

[QrGetTentCardHandler.java · 71-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGetTentCardHandler.java#L71-L77), [TokenService.java · 26-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L26-L38)

El filtro toma `x-amzn-requestid` o `X-Request-ID`. Si faltan, crea un UUID y lo deja en el contexto de log como `traceId`. [TraceIdFilter.java · 14-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/events/TraceIdFilter.java#L14-L29)

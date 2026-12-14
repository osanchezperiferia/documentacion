---
title: Llaves
summary: Inscribir, consultar, actualizar, eliminar, bloquear y suspender la llave de un comercio en el servicio de llaves.
---
# Llaves

## Qué es

Estos siete endpoints llevan las operaciones de la llave de un comercio al servicio de llaves. Key Management arma las cabeceras y el body, hace la llamada y devuelve la respuesta tal como llega. No guarda nada.

Cinco de ellos reciben `idToken` y, si les falta el banco, consultan la cuenta de pago del comercio. Inscribir la consulta siempre, porque envía el número y el tipo de cuenta. Todos responden HTTP 200 aunque la llamada falle; ver [Respuesta de los servicios de llaves](../index.md#respuesta-de-los-servicios-de-llaves).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/key/enroll` | Inscribe una llave del comercio | [Inscribir llave](inscribir.md) |
| POST | `/v1/key/identKey` | Consulta las llaves de un documento | [Consultar llaves por identidad](consultar-identidad.md) |
| POST | `/v1/key` | Consulta los datos de una llave | [Consultar llave](consultar.md) |
| PUT | `/v1/key/updateKey` | Cambia una llave por otra | [Actualizar llave](actualizar.md) |
| PUT | `/v1/key/deleteKey` | Elimina una llave | [Eliminar llave](eliminar.md) |
| PUT | `/v1/key/blockAccount` | Cambia el estado de una llave | [Bloquear cuenta](bloquear-cuenta.md) |
| PUT | `/v1/key/suspensionKey` | Envía la llave que se suspende | [Suspender llave](suspender.md) |

Cada endpoint llama a una URL que sale de su propiedad en Parameter Store. Consultar llave y Consultar llaves por identidad comparten `key.inquiry.configUrl`; Suspender usa `key.identInquiry.configUrl`. [KeyParameters.java · 10-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L10-L26)

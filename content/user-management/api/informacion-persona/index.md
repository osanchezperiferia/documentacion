---
title: Información de persona
summary: Buscar los datos de una persona natural en ATH o de una persona jurídica en GOU.
---
# Información de persona

## Qué es

Estos dos endpoints buscan a una persona por su banco y su documento en un servicio externo y devuelven sus datos. Uno busca personas naturales en ATH; el otro, personas jurídicas en GOU. Ninguno usa la tabla de usuarios del portal. [NaturalPersonHandler.java · 37-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L37-L64), [LegalPersonHandler.java · 19-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/LegalPersonHandler.java#L19-L25)

| Tema | Persona natural | Persona jurídica |
|---|---|---|
| Cómo informa un error | HTTP 412 o 500, con `status` | HTTP 200, con `httpCode` y `httpMessage` o con `MsgRsHdr` |
| Datos personales | Correo y teléfono cifrados con la llave de quien llama | Sin cifrar |
| Intentos fallidos | Bloquea el documento una hora al tercero | No los cuenta |

[ValidateResponseHandler.java · 22-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateResponseHandler.java#L22-L44), [LegalPersonConsumerHttp.java · 57-86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L57-L86), [UserRedis.java · 35-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L35-L57)

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/user/natural-person` | Busca a una persona natural en ATH | [Consultar persona natural](consultar-persona-natural.md) |
| GET | `/user/legal-person` | Busca a una persona jurídica en GOU y completa su ubicación | [Consultar persona jurídica](consultar-persona-juridica.md) |

## Dónde se guarda

Solo la consulta de persona natural guarda algo: un contador y una marca de bloqueo por documento en Redis, que vencen en una hora. Ficha en el diccionario de datos: [Bloqueo por intentos](../../arquitectura/datos.md#bloqueo-por-intentos).

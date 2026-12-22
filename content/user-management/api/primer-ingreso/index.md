---
title: Primer ingreso
summary: Saber si a un usuario le falta completar su primer ingreso y marcarlo como completado.
---
# Primer ingreso

## Qué es

Al registrar un usuario, su perfil queda marcado con el primer ingreso pendiente. Un endpoint dice si sigue pendiente y el otro lo marca como completado. [ProfileBodyFactory.java · 28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/ProfileBodyFactory.java#L28), [ValidateFirstLoginHandler.java · 45-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateFirstLoginHandler.java#L45-L53), [CheckedFirstLoginHandler.java · 17-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/CheckedFirstLoginHandler.java#L17-L20)

Los dos responden siempre HTTP 200 y dicen el resultado en `code`.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/user/validate-first-login` | Dice si el primer ingreso está pendiente | [Validar primer ingreso](validar.md) |
| POST | `/user/check-login` | Marca el primer ingreso como completado | [Completar primer ingreso](completar.md) |

## Dónde se guarda

En el atributo `firstLogin` del perfil. Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).

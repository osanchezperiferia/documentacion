---
title: Inscripción
summary: Qué es la inscripción en DALE de una persona natural, los endpoints que la hacen, sus tres pasos y de dónde salen sus datos.
---
# Inscripción

Qué es la inscripción en DALE para Deposit Management, qué endpoints la hacen y de dónde salen sus datos. Los dos endpoints son del controlador `EnrollmentController`, con la ruta base `/enrollment`. [EnrollmentController.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L34-L36)

## Qué es

Inscribir es registrar en DALE al usuario del portal como persona natural. El servicio no recibe sus datos en la petición: toma el nombre, el documento, las fechas, el género, el correo y el celular de la caché del usuario. El municipio sale del comercio. [EnrollmentService.java · 93-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L93-L114), [CustomerMapper.java · 22-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/mapper/CustomerMapper.java#L22-L56)

La inscripción va en tres pasos, que el cliente pide uno a la vez con el campo `step`. El servicio cumple cada paso con una o varias llamadas a DALE, que DALE numera del 1 al 7. [EnrollmentService.java · 158-167](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L158-L167), [Constant.java · 59-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L59-L67)

| Paso del cliente | Qué hace | Pasos de DALE |
|---|---|---|
| 1 | Acepta los términos, empieza la inscripción, valida la identidad y pide el código para el correo | 1, 2 y 3. Con `resendOTP`, solo el 3 |
| 2 | Valida el código del correo y pide el código para el celular | 4 y 5. Con `resendOTP`, solo el 5 |
| 3 | Valida el código del celular y termina la inscripción | 6 y 7 |

Cada código equivocado o reenviado suma un intento para el comercio. Cuando el correo o el celular llegan al límite, la inscripción del comercio queda bloqueada y responde `4120`. Ver [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos). [EnrollmentService.java · 478-502](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L478-L502)

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/enrollment/natural-person` | Hace uno de los tres pasos de la inscripción en DALE con los datos del usuario de `idtoken` | [Inscribir persona natural](inscribir-persona-natural.md) |
| GET | `/enrollment/natural-person-retries/{process}` | Dice cuántos códigos equivocados o reenviados lleva el comercio del token, por correo o por celular, y si está bloqueado | [Consultar intentos OTP](consultar-intentos-otp.md) |

## Dónde se guarda

El servicio no guarda los datos de la persona: los envía a DALE. Guarda los intentos en DynamoDB, guarda la ciudad de DALE y lee el usuario y el comercio en Redis, todo por librerías internas. Además envía eventos de analítica a una cola. Ver [Datos](../../arquitectura/datos.md).

Fichas en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos), [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario), [Caché del comercio](../../arquitectura/datos.md#caché-del-comercio), [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios) y [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).

---
title: Con quién se comunica
summary: Qué recibe Secure Transactions y con qué servicios habla, agrupados por plataforma.
---
# Con quién se comunica

Esta página muestra a Secure Transactions como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si ATH falla o cambia, no se pueden generar ni validar códigos.

Vista de contexto, C4 nivel 1. Cada caja agrupa servicios del mismo dueño o plataforma; cada llamada y propiedad está en [Integraciones](integraciones.md). La caché, las tablas, los certificados y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Secure Transactions
  accDescr: Por dónde recibe trabajo Secure Transactions y con qué servicios habla
  CLI["Cliente de la API"]
  ST(["Secure Transactions"])
  ATH["ATH<br/>genera y valida códigos y retos"]
  TOK["Servicio de token<br/>da acceso a ATH"]
  CLI -->|"1. HTTP/JSON"| ST
  ST -->|"2. HTTP con certificado: generar código"| ATH
  ST -->|"3. HTTP con certificado: validar código"| ATH
  ST -->|"4. HTTP con certificado: generar reto"| ATH
  ST -->|"5. HTTP con certificado"| TOK
```

**Paso a paso del diagrama**

1. El cliente de la API llama a uno de los siete endpoints por HTTP. Ver [API](../api/index.md). [SecureTransactionController.java · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L50), [OtpController.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L22)
2. Pide a ATH que genere un código y lo envíe por SMS. [AthRiskConsumerHttp.java · 44-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L44-L95)
3. Pregunta a ATH si un código es correcto. [AthAuthorizeOtpConsumerHttp.java · 52-100](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L52-L100)
4. Pide a ATH un reto para una transacción que ya tiene código. [ChallengeRiskHttp.java · 66-126](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L66-L126)
5. Antes de cada llamada a ATH, la librería `dale-pasarela-commons` pide un token de acceso, salvo que tenga uno vigente guardado. [AthTokenManager.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L26-L37), `Util.class` y `SDSAthTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar`

Además, el servicio lee al usuario en Redis, y lee y escribe en dos tablas de DynamoDB. Son almacenes, no servicios: están en [Piezas del servicio](contenedores.md) y en [Datos](datos.md).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Secure Transactions | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 14-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/Application.java#L14-L19) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [SecureTransactionController.java · 48-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L48-L56), [OtpController.java · 20-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L20-L27) |
| ATH | Genera los códigos y los retos y dice si un código es correcto | [Parameters.java · 14-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/parameter/Parameters.java#L14-L18), [ChallengeRiskHttp.java · 51-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L51-L52) |
| Servicio de token | Da el token de acceso que va en la cabecera `Authorization` de las llamadas a ATH | [AthTokenManager.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L26-L37), `SDSAthTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar` |

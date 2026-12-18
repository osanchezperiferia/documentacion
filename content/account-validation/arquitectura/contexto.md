---
title: Con quién se comunica
summary: Qué recibe Account Validation y con qué servicios habla, agrupados por plataforma.
---
# Con quién se comunica

Esta página muestra a Account Validation como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla o cambia, la validación de cuentas deja de funcionar para ese banco.

Vista de contexto, C4 nivel 1. Cada caja agrupa servicios del mismo dueño o plataforma; cada llamada y propiedad está en [Integraciones](integraciones.md). La caché, las tablas, los certificados y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Account Validation
  accDescr: Por dónde recibe trabajo Account Validation y con qué servicios habla
  CLI["Cliente de la API"]
  AV(["Account Validation"])
  CSC["CSC<br/>cuentas del cliente en los bancos del grupo"]
  CSCT["Servicio de token de CSC"]
  DALE["DALE<br/>usuario dueño del número"]
  DALET["Servicio de token de DALE"]
  CLI -->|"1. HTTP/JSON"| AV
  AV -->|"2. HTTP con certificado"| CSC
  AV -->|"3. HTTP con certificado"| CSCT
  AV -->|"4. HTTP con certificado"| DALE
  AV -->|"5. Desconocido"| DALET
```

**Paso a paso del diagrama**

1. El cliente de la API llama a uno de los tres endpoints por HTTP. Ver [API](../api/index.md). [ValidateAccountController.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L45), [AccountValidateController.java · 17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L17)
2. Si el banco no es DALE, pide a CSC las cuentas del cliente y busca entre ellas la cuenta pedida. [CscLowLevelClient.java · 50-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L50-L104)
3. Antes de llamar a CSC, la librería `dale-pasarela-commons` pide un token de acceso, salvo que tenga uno vigente guardado. [TokenUtil.java · 29-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L29-L45), `Util.class` y `CscTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar`
4. Si el banco es DALE, pide a DALE el usuario que tiene el número de la cuenta. [DepositDaleConsumer.java · 49-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L49-L106)
5. Para llamar a DALE, la librería pide un token de acceso con `daleFinalVersionTokenResponse`. Ese método no está en ninguna versión disponible de la librería: no se sabe a qué servicio llama. [TokenUtil.java · 47-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L47-L57)

No se puede saber a qué URL ni con qué datos pide la librería el token de DALE: `Util.daleFinalVersionTokenResponse` no está en los `.jar` disponibles de `dale-pasarela-commons`. Ver [Inconsistencias](../configuracion/inconsistencias.md).

Además, el servicio lee el usuario en Redis y lee y escribe los intentos en DynamoDB. La librería guarda el token de CSC en otra tabla de DynamoDB. Son almacenes, no servicios: están en [Piezas del servicio](contenedores.md) y en [Datos](datos.md).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Account Validation | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 16-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L16-L28) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [ValidateAccountController.java · 76-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L76-L88), [AccountValidateController.java · 23-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L23-L27) |
| CSC | Da las cuentas que tiene un cliente en el banco pedido | [ConsumesModelFactory.java · 25-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L25-L49) |
| Servicio de token de CSC | Da el token de acceso que va en la cabecera `Authorization` de la llamada a CSC | [ConsumesModelFactory.java · 38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L38), `CscTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| DALE | Dice si existe un usuario con un número de teléfono, que es el número de la cuenta DALE | [UnifiedDaleValidationService.java · 53-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L53-L71) |
| Servicio de token de DALE | Da el token de acceso de la llamada a DALE. Lo pide un método que no está en las librerías disponibles | [DepositDaleConsumer.java · 118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L118), [TokenUtil.java · 47-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L47-L57) |

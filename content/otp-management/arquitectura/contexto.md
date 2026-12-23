---
title: Con quién se comunica
summary: Qué recibe OTP Management y con qué servicios habla, agrupados por plataforma.
---
# Con quién se comunica

Esta página muestra a OTP Management como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si ATH falla o cambia, no se pueden generar ni validar códigos.

Vista de contexto, C4 nivel 1. Cada caja agrupa servicios del mismo dueño o plataforma; cada llamada y propiedad está en [Integraciones](integraciones.md). Las tablas, los certificados y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica OTP Management
  accDescr: Por dónde recibe trabajo OTP Management y con qué servicios habla
  CLI["Cliente de la API"]
  OM(["OTP Management"])
  ATH["ATH<br/>genera y valida códigos"]
  TOK["Servicio de token<br/>da acceso a ATH"]
  CLI -->|"1. HTTP/JSON: ruta privada"| OM
  CLI -->|"2. HTTP/JSON: ruta pública"| OM
  OM -->|"3. HTTP con certificado: generar código"| ATH
  OM -->|"4. HTTP con certificado: validar código"| ATH
  OM -->|"5. HTTP con certificado"| TOK
```

**Paso a paso del diagrama**

1. El cliente de la API genera o valida un código por la ruta privada. Ver [OTP privado](../api/otp-privado/index.md). [OtpDaleController.java · 29-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L29-L30)
2. O lo hace por la ruta pública, con su identificador de cliente cifrado. Ver [OTP público](../api/otp-publico/index.md). [OtpDalePublicController.java · 28-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L28-L29)
3. Pide a ATH que genere un código y lo envíe. [OtpAthCreateConsumerHttp.java · 48-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L48-L100)
4. Pregunta a ATH si un código es correcto. [OtpAthValidateConsumerHttp.java · 47-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L47-L100)
5. Antes de cada llamada a ATH, la librería `dale-pasarela-commons` pide un token de acceso, salvo que tenga uno vigente guardado. [AthTokenManager.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L31), `Util.class` y `AthTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar`

Además, el servicio lee y escribe en cuatro tablas de DynamoDB. Son almacenes, no servicios: están en [Piezas del servicio](contenedores.md) y en [Datos](datos.md).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| OTP Management | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 17-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L17-L29) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [OtpDaleController.java · 69-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L69-L73), [OtpDalePublicController.java · 68-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L68-L73) |
| ATH | Genera y envía los códigos y dice si un código es correcto | [OtpParameterStore.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/parameter/OtpParameterStore.java#L57-L61) |
| Servicio de token | Da el token de acceso que va en la cabecera `Authorization` de las llamadas a ATH | [OtpHeadersFactory.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L38), `AthTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar` |

---
title: Con quién se comunica
summary: Qué recibe el Security Layer y con qué servicios habla, agrupados por plataforma.
---
# Con quién se comunica

Esta página muestra al Security Layer como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla o cambia, algo del Security Layer deja de funcionar.

Vista de contexto, C4 nivel 1. Cada caja agrupa varios servicios del mismo dueño o plataforma; cada llamada, cola y propiedad está en [Integraciones](integraciones.md). Las tablas, la caché y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica el Security Layer
  accDescr: Por dónde recibe trabajo el Security Layer y con qué servicios habla
  CLI["Cliente de la API"]
  PRD["Colas de entrada<br/>perfil de cliente<br/>y deshabilitar usuario"]
  SL(["Security Layer"])
  COG["Amazon Cognito<br/>identidad del portal"]
  SDS["Servicio SDS<br/>cambio de contraseña"]
  QRM["QR Management<br/>datos del comercio"]
  QDE["Colas de salida<br/>notificación, correo a admin<br/>y SDS"]
  CLI -->|"1. HTTP/JSON"| SL
  PRD -->|"2. SQS"| SL
  SL -->|"3. HTTPS (AWS SDK)"| COG
  SL -->|"4. HTTP"| SDS
  SL -->|"5. HTTP"| QRM
  SL -->|"6. SQS"| QDE
```

**Paso a paso del diagrama**

1. El cliente de la API llama a los endpoints por HTTP con JSON. Ver [API](../api/index.md). [LoginController.java · 36-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L36-L37)
2. El servicio lee los mensajes de la cola de perfil de cliente y de la de deshabilitar usuario. Ver [Procesos asíncronos](../procesos/index.md). [CustomerProfileListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38-L42), [DisableUserListener.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L34-L38)
3. Autentica, crea, habilita, deshabilita usuarios y actualiza sus atributos con el SDK de Cognito. [CognitoRepository.java · 167-174](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L167-L174), [CustomerProfileRepositoryCognito.java · 49-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L49-L57)
4. El cambio de contraseña llama al servicio SDS. Otros clientes SDS están declarados, pero las llamadas de login y registro están comentadas. [ChangePassSdsApi.java · 10-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/api/ChangePassSdsApi.java#L10-L13), [LoginHandler.java · 220-228](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L220-L228)
5. Envía los datos del comercio a QR Management en el login. La URL sale de `api.qr-management.connection.url`. [QrManagementConsumerImpl.java · 53-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/consumer/QrManagementConsumerImpl.java#L53-L56), [LoginHandler.java · 349](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L349)
6. Deja en colas la notificación, el correo al administrador y los datos SDS. [NotificationProducerPort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/NotificationProducerPort.java#L22-L23), [AdminEmailPort.java · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/AdminEmailPort.java#L22-L24), [UserSDSRepository.java · 29-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/repository/UserSDSRepository.java#L29-L30)

Además, el servicio registra eventos analíticos y de log con la librería interna de analítica y la de log de transacciones. Son librerías dentro del servicio, no sistemas aparte: están en [Integraciones](integraciones.md#otros).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Security Layer | El microservicio: una sola aplicación Micronaut con la API HTTP y los listeners de colas. Ver [Piezas del servicio](contenedores.md) | [Application.java · 30-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L30-L32) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [LoginController.java · 36-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L36-L37) |
| Colas de entrada | Las colas de perfil de cliente y de deshabilitar usuario, que el servicio lee. Ver [Procesos asíncronos](../procesos/index.md) | [CustomerProfileListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38), [DisableUserListener.java · 34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L34) |
| Amazon Cognito | El almacén de identidad del portal: autenticación, usuarios y sus atributos | [CognitoRepository.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L45), [CognitoConfiguration.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/cognito/CognitoConfiguration.java#L24-L25) |
| Servicio SDS | Cambio de contraseña; hay otros clientes declarados que no se deben confundir con llamadas activas | [LoginSdsApi.java · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/api/LoginSdsApi.java#L11), [SingUpApi.java · 10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/api/SingUpApi.java#L10), [ChangePassSdsApi.java · 10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/api/ChangePassSdsApi.java#L10), [ForgotPassSdsApi.java · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/api/ForgotPassSdsApi.java#L9) |
| QR Management | Recibe los datos del comercio en el login | [QrManagementConsumerImpl.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/consumer/QrManagementConsumerImpl.java#L23) |
| Colas de salida | Las colas de notificación, de correo a admin y las SDS, en las que el servicio escribe. Ver [Integraciones](integraciones.md#colas) | [NotificationProducerPort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/NotificationProducerPort.java#L22-L23), [AdminEmailPort.java · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/AdminEmailPort.java#L22-L24) |

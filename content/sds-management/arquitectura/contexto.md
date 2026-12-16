---
title: Con quién se comunica
summary: Qué recibe SDS Management y con qué servicios habla.
---
# Con quién se comunica

Esta página muestra a SDS Management como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla o cambia, algo de SDS Management deja de funcionar.

Vista de contexto, C4 nivel 1. Cada llamada, cola y propiedad está en [Integraciones](integraciones.md). El certificado, el token guardado y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica SDS Management
  accDescr: Por dónde recibe trabajo SDS Management y con qué servicios habla
  CLI["Cliente de la API"]
  QIN["Colas de entrada<br/>registro y cambio de contraseña"]
  SM(["SDS Management"])
  SDS["SDS<br/>consulta, registro, contraseña<br/>y autenticación de usuarios"]
  TOK["Servicio de token de SDS<br/>(lo llama una librería interna)"]
  CLI -->|"1. HTTP/JSON"| SM
  QIN -->|"2. SQS"| SM
  SM -->|"3. HTTPS con certificado de cliente"| SDS
  SM -->|"4. HTTPS con certificado de cliente"| TOK
```

**Paso a paso del diagrama**

1. El cliente de la API llama a los 3 endpoints por HTTP con JSON. Ver [API](../api/index.md). [AuthorizationController.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/AuthorizationController.java#L30), [PassController.java · 14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/PassController.java#L14), [RegisterController.java · 14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/RegisterController.java#L14)
2. El servicio lee los mensajes de la cola de registro y de la de cambio de contraseña y hace lo mismo que los endpoints equivalentes. Ver [Procesos asíncronos](../procesos/index.md). [UserSDSListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38-L42), [ChangePassSDSListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L38-L42)
3. Busca, registra y autentica usuarios en SDS y les asigna o cambia la contraseña. Todas las llamadas usan el mismo cliente HTTP, con el certificado de cliente que baja de S3. [SdsHttpClientExecutor.java · 28-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L28-L37), [HttpClientSdsConfiguration.java · 78-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/HttpClientSdsConfiguration.java#L78-L98)
4. Antes de cada llamada a SDS pide un token. Lo hace la librería interna `dale-pasarela-commons`, que guarda el token mientras no vence y lo pide al servicio de token con su propio certificado. [TokenManagerUtil.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L30-L33), [RequestHeadersFactory.java · 55-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L60)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| SDS Management | El microservicio: una sola aplicación Micronaut con la API HTTP y los listeners de colas. Ver [Piezas del servicio](contenedores.md) | [Application.java · 28-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L28-L33) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [AuthorizationController.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/AuthorizationController.java#L30) |
| Colas de entrada | La cola de registro de usuarios y la de cambio de contraseña, que el servicio lee. Ver [Procesos asíncronos](../procesos/index.md) | [UserSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38), [ChangePassSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L38) |
| SDS | Servicio externo de usuarios: cinco operaciones con la misma base de URL, `domain.consumers.host` | [UserSDSParameterStore.java · 29-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L29-L43) |
| Servicio de token de SDS | Entrega el token que va en la cabecera `Authorization` de cada llamada a SDS. Su URL y sus credenciales las lee la librería de Parameter Store, bajo la ruta de `sds.params.dale-runway` | [UserSDSParameterStore.java · 20-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L20-L22), [TokenManagerUtil.java · 28-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L28-L40) |

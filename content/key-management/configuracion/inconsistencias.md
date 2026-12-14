---
title: Inconsistencias
summary: Configuraciones o conexiones del código que requieren atención al mantener Key Management.
---
# Inconsistencias

Una inconsistencia es una configuración que existe o se reutiliza de forma inesperada. Puede producir llamadas equivocadas o reducir la seguridad de la conexión.

| Inconsistencia | Por qué importa | Evidencia |
|---|---|---|
| La suspensión usa `key.identInquiry.configUrl` | No hay propiedad propia para suspensión y el código reutiliza la URL de consulta de identidad | [SuspensionKeyConsumerHttp.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuspensionKeyConsumerHttp.java#L17-L30) |
| El cliente Apache desactiva la verificación de hostname y confía en certificados | Reduce la validación TLS de las llamadas de sugerencia y notificación | [HttpClientKeyConfiguration.java · 128-135](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/HttpClientKeyConfiguration.java#L128-L135), [HttpClientKeyConfiguration.java · 216-226](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/HttpClientKeyConfiguration.java#L216-L226) |
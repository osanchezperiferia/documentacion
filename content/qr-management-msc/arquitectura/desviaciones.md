---
title: Desviaciones del estilo
summary: Dependencias comprobadas que se apartan de la separación esperada entre dominio e infraestructura.
---
# Desviaciones del estilo

Una desviación aparece cuando una capa conoce detalles que deberían quedar en otra capa. Importa porque un cambio de infraestructura puede obligar a modificar reglas de negocio o código de aplicación.

Se revisaron los `import` de los paquetes de dominio y aplicación. Hay tres desviaciones comprobadas.

| Desviación | Impacto | Por qué importa | Evidencia |
|---|---|---|---|
| Servicio de dominio depende de una tabla de DynamoDB | Alto | `QrTraceGenerationService` construye directamente `QrTraceGenerationDynamodbTable`. El dominio queda ligado a la forma de almacenamiento | [QrTraceGenerationService.java · 11-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L11-L14), [QrTraceGenerationService.java · 36-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L36-L44) |
| Factory de aplicación depende de configuración de infraestructura | Medio | `QrRequestHeadersFactory` recibe `GenerateQrParams`, que está en infraestructura. Cambiar la fuente de configuración afecta aplicación | [QrRequestHeadersFactory.java · 11-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrRequestHeadersFactory.java#L11-L16), [QrRequestHeadersFactory.java · 31-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrRequestHeadersFactory.java#L31-L54) |
| Servicios de dominio usan Micronaut y trazabilidad | Bajo | Los servicios importan `@Singleton` y `@TraceLogging`. Esto acopla las reglas a la inyección y al log | [QrGenerationService.java · 15-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrGenerationService.java#L15-L18) |

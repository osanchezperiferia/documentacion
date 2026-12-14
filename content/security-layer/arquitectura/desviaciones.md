---
title: Desviaciones del estilo
summary: Dependencias comprobadas que cruzan los límites del estilo de puertos y adaptadores.
order: 5
---
# Desviaciones del estilo

Una desviación aparece cuando una regla de negocio conoce detalles de otra parte del servicio. Importa porque cambiar esa otra parte también puede exigir cambios en el negocio.

Se buscaron imports de `infraestructure` y `application` dentro de `domain`, además de anotaciones de clientes y mensajería en los puertos. El impacto es una valoración de mantenimiento, no una medida del comportamiento en ejecución.

| Desviación | Impacto | Por qué importa | Evidencia |
|---|---|---|---|
| Puertos de dominio usan clases de tablas y respuestas de infraestructura | Alto | Cambiar esos tipos afecta contratos del dominio | [LoginStoreDao.java · 11-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/dao/LoginStoreDao.java#L11-L16), [LoginSdsApi.java · 3-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/api/LoginSdsApi.java#L3-L14) |
| Servicios de dominio importan tablas y parámetros de infraestructura | Alto | El negocio depende de detalles de almacenamiento y configuración | [ChangePasswordStoreService.java · 11-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ChangePasswordStoreService.java#L11-L20), [UserLoginFailService.java · 11-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L11-L35) |
| Puertos del dominio declaran clientes HTTP y productores JMS | Alto | Los contratos conocen el mecanismo de comunicación | [ChangePassSdsApi.java · 3-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/api/ChangePassSdsApi.java#L3-L13), [NotificationProducerPort.java · 11-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/NotificationProducerPort.java#L11-L23) |
| Servicios y modelos de dominio importan clases de aplicación | Medio | La dependencia apunta hacia una capa exterior | [SaveLoginSessionService.java · 9-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SaveLoginSessionService.java#L9-L16), [SignupService.java · 9-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L9-L20) |

Ver [Estilo de arquitectura](index.md#estilo-de-arquitectura) y [Organización del código](componentes.md).

---
title: Desviaciones del estilo
summary: Dependencias comprobadas que hacen que aplicación o dominio conozcan detalles de infraestructura.
---
# Desviaciones del estilo

Una desviación ocurre cuando una capa conoce detalles que deberían quedarse fuera de ella. Esto importa porque hace más difícil cambiar una integración o probar la lógica sin sus dependencias.

| Desviación | Impacto | Por qué importa | Evidencia |
|---|---|---|---|
| `PaymentAccountService` importa `AccountParameters` | Alto | El dominio conoce una clase de infraestructura | [PaymentAccountService.java · 9-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L9-L13) |
| `KeyServiceHttpSupport` vive en dominio e importa HTTP y configuración | Alto | El dominio usa Micronaut HTTP y una clase de infraestructura | [KeyServiceHttpSupport.java · 6-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L6-L18) |
| Factories de aplicación importan `KeyParameters` | Medio | Aplicación depende de parámetros de infraestructura | [EnrollmentRequestBodyFactory.java · 8-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/EnrollmentRequestBodyFactory.java#L8-L19), [UpdateRequestBodyFactory.java · 6-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/UpdateRequestBodyFactory.java#L6-L16) |
| Estrategias importan `KeyParameters` | Medio | La selección por banco queda ligada a la clase de configuración | [BbogStrategy.java · 9-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BbogStrategy.java#L9-L21) |
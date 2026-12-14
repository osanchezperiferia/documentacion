---
title: Security Layer
summary: Gestión de usuarios, acceso, contraseñas y sesiones del portal.
---
# Security Layer

Security Layer gestiona usuarios, acceso, contraseñas y sesiones. También procesa mensajes para actualizar perfiles y deshabilitar usuarios. [LoginHandler.java · 196-260](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L196-L260), [CustomerProfileListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38-L42), [DisableUserListener.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L34-L38)

Esta documentación cubre el arranque local, la arquitectura, la API, los procesos asíncronos y la configuración. Se basa en la rama `develop` y el commit completo de la ficha.

---
title: Visión general
summary: Función, tecnologías y organización del servicio de seguridad.
order: 1
---
# Visión general

Esta página presenta las funciones de seguridad del servicio, sus tecnologías y la organización del código. Ayuda a localizar los puntos de entrada y las dependencias antes de modificarlo.

## Qué hace el servicio

Security Layer implementa operaciones de usuarios, autenticación y contraseñas. También recibe mensajes para actualizar perfiles y deshabilitar usuarios. Ver [API](../api/index.md) y [Procesos](../procesos/index.md). [LoginController.java · 79-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L79-L92), [CustomerProfileListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38-L42)

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje | Java 11 | [build.gradle · 168-170](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L168-L170) |
| Framework | Micronaut 3.6.0 | [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/gradle.properties#L11) |
| Construcción | Gradle wrapper y Shadow | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/gradle/wrapper/gradle-wrapper.properties#L3), [build.gradle · 2-3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L2-L3) |
| Servidor | Netty | [build.gradle · 26-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L26-L28) |
| Datos y caché | DynamoDB y Redis; ver [Datos](datos.md) | [build.gradle · 53-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L53-L59) |
| Identidad | Cognito mediante AWS SDK | [build.gradle · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L55-L56) |
| Mensajería | SQS y Micronaut JMS | [build.gradle · 61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L61) |
| Configuración | Parameter Store activado en bootstrap | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/bootstrap.yml#L4-L13) |
| Pruebas y calidad | JUnit, Mockito, JaCoCo, PMD y Checkstyle | [build.gradle · 103-112](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L103-L112), [build.gradle · 173-191](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/build.gradle#L173-L191) |

## Estilo de arquitectura

La estructura se aproxima a puertos y adaptadores: el dominio declara interfaces y la infraestructura implementa algunas de ellas. Las dependencias ideales apuntan al dominio. [CustomerProfileRepository.java · 11-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/repository/CustomerProfileRepository.java#L11-L20), [CustomerProfileRepositoryCognito.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L22-L23)

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure/entry/points`, `infraestructure/adapter/queue` | Controladores y listeners |
| Aplicación | `application/handler`, `application/factory`, `application/data` | Coordinación y transformación de datos |
| Dominio | `domain/service`, `domain/model`, `domain/port` | Servicios, modelos y contratos |
| Infraestructura | `infraestructure/adapter`, `infraestructure/configuration` | Adaptadores y configuración |

El código sigue este estilo en su estructura, con excepciones a la regla de dependencias. Se documentan cuatro grupos: tres de impacto alto, uno medio y ninguno bajo. Ver [Desviaciones](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Contexto](contexto.md) | Con qué se comunica |
| [Contenedores](contenedores.md) | Qué piezas ejecutables y almacenes utiliza |
| [Componentes](componentes.md) | Cómo se organiza el código |
| [Desviaciones](desviaciones.md) | Dónde se rompe la separación |
| [Datos](datos.md) | Qué almacenes lee y escribe |
| [Integraciones](integraciones.md) | Qué llamadas y colas están declaradas y cuáles se usan |

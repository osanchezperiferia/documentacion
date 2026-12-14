---
title: Visión general
summary: Qué hace Key Management, con qué está construido, cómo organiza su código y dónde rompe su estilo.
---
# Visión general

Esta página resume qué hace Key Management, cómo está construido y cómo se ordena su código. Ayuda a ubicar las operaciones de llaves antes de revisar cada ruta.

## Qué hace el servicio

Key Management recibe operaciones para administrar llaves de comercios. Consulta una cuenta de pago cuando necesita completar el banco, llama servicios de llaves y bancos, y guarda términos, trazabilidad y notificaciones pendientes.

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 148-150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L148-L150) |
| Framework | Micronaut 3.6.0, con plugin `io.micronaut.application` 1.5.3 | [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/gradle.properties#L11), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L8) |
| Construcción | Gradle y Shadow Jar | [build.gradle · 2](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L2), [build.gradle · 110-112](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L110-L112) |
| Servidor | Netty | [build.gradle · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L25-L27) |
| Datos | DynamoDB mejorado del AWS SDK v2 | [build.gradle · 62-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L62-L68) |
| Configuración | AWS Systems Manager Parameter Store | [build.gradle · 62-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L62-L63), [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L7-L14) |
| Pruebas | JUnit 5, Micronaut Test y Mockito | [build.gradle · 93-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L93-L100) |

## Estilo de arquitectura

El código sigue una arquitectura hexagonal. Los controladores reciben HTTP, los handlers coordinan los casos de uso, el dominio define puertos y los adaptadores implementan conexiones externas.

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure/entry/points/controller` | Cuatro controladores HTTP | 
| Aplicación | `application/handler`, `application/factory`, `application/strategy` | Casos de uso, armado de requests y variación por banco |
| Dominio | `domain/service`, `domain/model`, `domain/port` | Servicios, modelos y contratos externos |
| Infraestructura | `infraestructure/adapter`, `infraestructure/configuration` | Clientes HTTP, DynamoDB, S3 y configuración |

La estructura separa los anillos, pero tiene dependencias hacia afuera desde el dominio y aplicación. Ver [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Qué recibe el servicio y qué sistemas llama |
| [Piezas del servicio](contenedores.md) | API, almacenamiento y configuración |
| [Organización del código](componentes.md) | Capas y recorrido de una petición |
| [Desviaciones del estilo](desviaciones.md) | Dependencias que rompen la dirección esperada |
| [Datos](datos.md) | Qué tablas lee y escribe |
| [Integraciones](integraciones.md) | Clientes HTTP, S3 y Parameter Store |
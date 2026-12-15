---
title: Visión general
summary: Qué hace QR Management MSC, con qué está construido y cómo organiza su código.
---
# Visión general

Esta página explica qué trabajo hace el servicio, cómo está construido y cómo se reparte su código. Sirve para ubicar los puntos que reciben peticiones, procesan mensajes y guardan el avance.

## Qué hace el servicio

QR Management MSC genera QR para comercios. Su API puede generar un QR de forma directa, consultar el último estado y crear URL temporales para documentos. Su listener procesa una generación completa, guarda cada avance y publica el resultado.

## Ficha técnica

| Aspecto | Valor | Evidencia |
|---|---|---|
| Lenguaje y versión | Java 11 | [build.gradle · 184-186](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L184-L186) |
| Framework | Micronaut 3.6.0; plugin 1.5.3 | [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/gradle.properties#L11), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L8) |
| Servidor | Netty | [build.gradle · 28-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L28-L30) |
| Datos | DynamoDB, Redis y S3 | [build.gradle · 54-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L54-L67), [build.gradle · 88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L88) |
| Mensajería | SQS mediante Micronaut JMS | [build.gradle · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L58) |
| Configuración | Parameter Store | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L4-L13) |

## Estilo de arquitectura

El código sigue una arquitectura hexagonal parcial. Los controladores y listeners reciben trabajo. Los handlers organizan casos de uso. Los servicios expresan reglas, y los adaptadores conectan con AWS, Redis y HTTP.

| Anillo | Paquetes | Qué contiene |
|---|---|---|
| Entrada | `infraestructure.entry.points`, `infraestructure.adapter.queue` | Controladores HTTP y listener SQS |
| Aplicación | `application.handler`, `application.factory`, `application.data` | Casos de uso y armado de modelos |
| Dominio | `domain.service`, `domain.model`, `domain.port` | Servicios, modelos e interfaces |
| Infraestructura | `infraestructure.adapter`, `infraestructure.configuration` | Clientes HTTP, AWS, Redis y configuración |

El servicio tiene tres desviaciones comprobadas. Una dependencia desde dominio hacia una tabla de infraestructura tiene impacto alto. Ver [Desviaciones del estilo](desviaciones.md).

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Con quién se comunica](contexto.md) | Por dónde recibe trabajo y con qué sistemas habla |
| [Piezas del servicio](contenedores.md) | Qué piezas se ejecutan y dónde guardan datos |
| [Organización del código](componentes.md) | Cómo se reparten las capas y cómo pasa una petición |
| [Desviaciones del estilo](desviaciones.md) | Dependencias que no siguen el estilo declarado |
| [Datos](datos.md) | Qué guarda y qué lee |
| [Integraciones](integraciones.md) | Servicios HTTP, colas y otras conexiones |

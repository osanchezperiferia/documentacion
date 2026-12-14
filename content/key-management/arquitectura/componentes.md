---
title: Organización del código
summary: Cómo se distribuye Key Management en capas y cómo recorre una petición el código.
---
# Organización del código

Esta página explica cómo se reparte el código. Cada petición entra por un controlador, pasa a un handler y termina en un servicio o repositorio.

Vista de componentes, C4 nivel 3.

## Estructura hexagonal

```mermaid
flowchart LR
  accTitle: Anillos de Key Management
  E["Entrada"] --> A["Aplicación"] --> D["Dominio"]
  I["Infraestructura"] -. "implementa puertos" .-> D
  A -. "usa parámetros de infraestructura" .-> I
  D -. "usa HTTP y parámetros" .-> I
```

**Paso a paso del diagrama**

1. Entrada contiene los cuatro controladores. [KeyController.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L16-L19)
2. Aplicación coordina handlers, factories y estrategias. [EnrollmentHandler.java · 17-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/EnrollmentHandler.java#L17-L40)
3. Dominio declara servicios y puertos. [EnrollmentConsumer.java · 3-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/port/consumer/EnrollmentConsumer.java#L3-L9)
4. Infraestructura implementa clientes y repositorios. [EnrollmentConsumerHttp.java · 16-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L16-L35)

## Cómo recorre una petición el código

```mermaid
flowchart TD
  accTitle: Recorrido de una petición HTTP
  C["Controlador"] --> H["Handler"] --> F["Factory"]
  F --> S["Servicio de dominio"] --> P["Puerto"] --> X["Adaptador"]
  X --> O["Sistema externo o tabla"]
```

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Controlador | Entrada | `infraestructure/entry/points/controller` | Recibe HTTP |
| Handler | Aplicación | `application/handler` | Coordina el caso de uso |
| Factory | Aplicación | `application/factory` | Arma cabeceras y cuerpos |
| Servicio | Dominio | `domain/service` | Delega la operación al puerto |
| Puerto | Dominio | `domain/port` | Define el contrato externo |
| Adaptador | Infraestructura | `infraestructure/adapter` | Ejecuta HTTP, DynamoDB o S3 |
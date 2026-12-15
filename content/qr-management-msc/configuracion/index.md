---
title: Cómo se carga
summary: De dónde obtiene QR Management MSC sus propiedades y cómo se aplican al arrancar.
---
# Cómo se carga

La configuración define las conexiones, los buckets, las colas y los tiempos del servicio. Parte está en archivos del repositorio y el resto llega desde Parameter Store al arrancar.

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Carga de configuración de QR Management MSC
  autonumber
  participant S as Servicio
  participant B as bootstrap.yml
  participant A as application.yml
  participant E as Variables de entorno
  participant P as Parameter Store
  S->>B: Lee bootstrap.yml
  B->>E: Resuelve DALE_ENVIRONMENT
  B->>P: Habilita Parameter Store
  S->>A: Lee application.yml
  P-->>S: Propiedades externas
  S-->>S: Crea clientes y queda listo
```

**Paso a paso del diagrama**

1. El servicio inicia con `Application`. [Application.java · 28-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L28-L34)
2. `bootstrap.yml` habilita el cliente de configuración. [bootstrap.yml · 1-5](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L1-L5)
3. La ruta toma `DALE_ENVIRONMENT`; sin valor usa `dale-portal-pro`. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L6-L13)
4. `application.yml` aporta valores locales, como la cola de entrada y el timeout por defecto. [application.yml · 1-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L1-L45)
5. Las clases de parámetros inyectan las propiedades y crean los clientes. [GenerateQrParams.java · 9-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/GenerateQrParams.java#L9-L21)

### Flujo

```mermaid
flowchart TD
  accTitle: Fuentes de propiedades del servicio
  A["Lee bootstrap.yml"] --> B["Resuelve DALE_ENVIRONMENT"]
  B --> C["Carga Parameter Store"]
  C --> D["Lee application.yml"]
  D --> E["Crea clientes"]
```

> **Por validar.** El orden exacto de precedencia cuando una propiedad aparece tanto en Parameter Store como en `application.yml`. El repositorio no lo define.

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Archivos y variables](archivos-y-variables.md) | Qué archivo y variable participa en la configuración |
| [Propiedades](propiedades.md) | Para qué sirve cada propiedad leída por el código |
| [Inconsistencias](inconsistencias.md) | Configuraciones existentes que no hacen lo que parece |

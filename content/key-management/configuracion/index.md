---
title: Cómo se carga
summary: Qué archivos y fuentes de configuración lee Key Management al arrancar.
---
# Cómo se carga

La configuración define las conexiones, nombres y secretos que necesita el servicio. Parte está en el repositorio y el resto llega desde Parameter Store según el ambiente.

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Carga de configuración de Key Management
  autonumber
  participant S as Servicio
  participant R as Archivos
  participant V as Variables
  participant P as Parameter Store
  S->>R: Lee bootstrap.yml y application.yml
  S->>V: Lee DALE_ENVIRONMENT
  S->>P: Lee parámetros de la ruta configurada
  P-->>S: Devuelve propiedades seguras
  S->>S: Crea clientes y repositorios
```

**Paso a paso del diagrama**

1. `bootstrap.yml` define el nombre y activa el cliente de configuración. [bootstrap.yml · 1-6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L1-L6)
2. La variable completa la ruta raíz. [bootstrap.yml · 10-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L10-L14)
3. Parameter Store devuelve también valores seguros. [bootstrap.yml · 10-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/bootstrap.yml#L10-L13)

### Flujo

```mermaid
flowchart TD
  accTitle: Prioridad de la configuración
  A["Busca una propiedad"] --> B{"¿Llega al arrancar?"}
  B -->|Sí| C["Usa el argumento"]
  B -->|No| D{"¿Está en Parameter Store?"}
  D -->|Sí| E["Usa Parameter Store"]
  D -->|No| F{"¿Está en variable de entorno?"}
  F -->|Sí| G["Usa la variable"]
  F -->|No| H["Usa application.yml o el valor por defecto"]
```

> **Por validar.** El repositorio no fija el orden exacto entre todas las fuentes de Micronaut usadas por el proceso.

## Páginas de esta sección

| Página | Qué responde |
|---|---|
| [Archivos y variables](archivos-y-variables.md) | Archivos y variables disponibles |
| [Propiedades](propiedades.md) | Propiedades leídas por el código |
| [Inconsistencias](inconsistencias.md) | Configuraciones que no hacen lo que parece |
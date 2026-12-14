---
title: Organización del código
summary: Cómo está ordenado el código de Key Management en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de Key Management: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de Key Management
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controladores"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers"]
    FAC["Factories"]
    STR["Estrategias por banco"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicios de dominio"]
    MOD["Modelos"]
    PRT["Puertos (interfaces)"]
    SUP["Soporte HTTP"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    PAR["Parámetros"]
  end
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| FAC
  HDL -->|"3. Usa"| STR
  HDL -->|"4. Usa"| SVC
  HDL -->|"5. Usa"| PRT
  SVC -->|"6. Usa"| PRT
  ADP -->|"7. Implementa"| PRT
  ADP -->|"8. Usa"| SUP
  SUP -.->|"9. Desviación"| ADP
  SVC -.->|"10. Desviación"| PAR
  FAC -.->|"11. Desviación"| PAR
  STR -.->|"12. Desviación"| PAR
```

**Paso a paso del diagrama**

1. Los controladores solo reciben la petición y le pasan el trabajo a un handler. [KeyController.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L29-L34)
2. El handler pide a las factories las cabeceras y los bodies. [EnrollmentHandler.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/EnrollmentHandler.java#L37-L38)
3. Los handlers de sugerencias y notificación eligen una estrategia por banco. [BankSuggestionStrategyResolver.java · 19-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/BankSuggestionStrategyResolver.java#L19-L22)
4. El handler llama a un servicio de dominio. [EnrollmentHandler.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/EnrollmentHandler.java#L40)
5. Los handlers de términos, trazabilidad y notificaciones llaman al puerto del repositorio directamente, sin servicio de dominio. [TraceabilityHandler.java · 18-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TraceabilityHandler.java#L18-L21)
6. El servicio de dominio pide lo externo a través de un puerto, una interfaz del dominio. [EnrollmentConsumer.java · 7-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/port/consumer/EnrollmentConsumer.java#L7-L9), [EnrollmentService.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/EnrollmentService.java#L16-L19)
7. Un adaptador de infraestructura implementa el puerto: la dependencia apunta hacia el dominio. [EnrollmentConsumerHttp.java · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L16)
8. Los seis adaptadores del servicio de llaves hacen la llamada con `KeyServiceHttpSupport`, que está en el dominio. [EnrollmentConsumerHttp.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L29-L34)
9. `KeyServiceHttpSupport` usa el cliente HTTP de Micronaut y una clase de infraestructura. [KeyServiceHttpSupport.java · 6-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L6-L17). Ver [Desviaciones del estilo](desviaciones.md).
10. El servicio de cuenta de pago lee la clave del token de una clase de infraestructura. [PaymentAccountService.java · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L9)
11. Tres factories leen propiedades de una clase de infraestructura. [KeyRequestHeadersFactory.java · 12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L12)
12. Las cinco estrategias por banco también. [BbogStrategy.java · 10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BbogStrategy.java#L10)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Inscribir llave](../api/llaves/inscribir.md) y, donde ese endpoint no pasa, [Guardar aceptación de términos](../api/terminos/guardar.md).

```mermaid
flowchart TD
  accTitle: Capas del código de Key Management
  accDescr: El recorrido de una petición desde el filtro hasta los sistemas externos y las tablas
  CLI["Cliente de la API"]
  FIL["Filtros"]
  CTL["Controlador"]
  HDL["Handler"]
  FAC["Factory"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  EXT["Servicio externo"]
  TAB[("Tabla de DynamoDB")]
  ERR["Error de Micronaut"]
  CLI -->|"1. HTTP"| FIL
  FIL -->|"2. Pasa la petición"| CTL
  CTL -->|"3. Delega"| HDL
  HDL -->|"4. Arma cabeceras y body"| FAC
  HDL -->|"5. Llama"| SVC
  SVC -->|"6. Pide por el puerto"| PRT
  PRT -->|"7. Lo implementa"| ADP
  ADP -->|"8. HTTP"| EXT
  HDL -->|"9. Pide por el puerto"| TAB
  HDL -.->|"10. Excepción no controlada"| ERR
```

**Paso a paso del diagrama**

1. La petición llega por HTTP. [KeyController.java · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L16)
2. El filtro de traza le pone un `traceId`, y el [filtro de sesión](../api/index.md#filtro-de-sesión) descifra `idToken` si llega. [TraceIdFilter.java · 20-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/events/TraceIdFilter.java#L20-L29)
3. El controlador pasa la cabecera y el body al handler. [KeyController.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L29-L34)
4. El handler pide las cabeceras y el body a las factories. [EnrollmentHandler.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/EnrollmentHandler.java#L37-L38), [EnrollmentRequestBodyFactory.java · 24-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/EnrollmentRequestBodyFactory.java#L24-L91)
5. El handler llama al servicio de dominio. [EnrollmentHandler.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/EnrollmentHandler.java#L40)
6. El servicio usa el puerto `EnrollmentConsumer`. [EnrollmentService.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/EnrollmentService.java#L16-L19)
7. El adaptador `EnrollmentConsumerHttp` implementa el puerto. [EnrollmentConsumerHttp.java · 16-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/EnrollmentConsumerHttp.java#L16-L35)
8. La llamada sale con el soporte HTTP. [KeyServiceHttpSupport.java · 45-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L45-L64)
9. En términos, el handler usa el puerto del repositorio, que implementa `SaveTermsDynamoRepository`. [TermsKeyHandler.java · 25-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L25-L39)
10. No hay manejadores de excepciones propios: lo que no se atrapa termina en el error 500 de Micronaut. Ver [Cómo responde la API](../api/index.md#cómo-responde-la-api).

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro | Entrada | `infraestructure/configuration/events` | Pone el `traceId` en el log |
| Controlador | Entrada | `infraestructure/entry/points/controller` | Recibe la petición y la pasa al handler |
| Handler | Aplicación | `application/handler` | Coordina el caso de uso: cuenta de pago, armado, llamada y guardado |
| Factory | Aplicación | `application/factory` | Arma cabeceras y bodies |
| Estrategia | Aplicación | `application/strategy` | Da las cabeceras, el body, el token y la URL de cada banco |
| Servicio | Dominio | `domain/service` | Llama al puerto y traduce la respuesta |
| Puerto | Dominio | `domain/port` | Interfaz de lo que el dominio pide afuera |
| Soporte HTTP | Dominio | `domain/utils` | Hace las llamadas al servicio de llaves y convierte los errores |
| Adaptador | Infraestructura | `infraestructure/adapter` | Clientes HTTP, repositorios de DynamoDB y hash |
| Configuración | Infraestructura | `infraestructure/configuration` | Clientes de DynamoDB y Apache, certificado y tiempos de espera |

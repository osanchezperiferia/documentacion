---
title: Organización del código
summary: Anillos del código y recorrido de peticiones y mensajes.
order: 4
---
# Organización del código

Esta página muestra dónde se recibe el trabajo, dónde están las reglas y dónde se accede a otros sistemas. Sirve para localizar un cambio y entender las dependencias.

Vista de componentes, C4 nivel 3. Ver [Estilo de arquitectura](index.md#estilo-de-arquitectura) y [Desviaciones](desviaciones.md).

## Estructura hexagonal

Las flechas punteadas muestran dependencias hacia capas exteriores comprobadas en imports.

```mermaid
flowchart TB
  accTitle: Dependencias entre anillos de Security Layer
  subgraph E[Entrada]
    C[Controladores]
    L[Listeners]
  end
  subgraph A[Aplicación]
    H[Handlers]
    F[Factories]
  end
  subgraph D[Dominio]
    S[Servicios]
    P[Puertos y modelos]
  end
  subgraph I[Infraestructura]
    R[Adaptadores]
  end
  C -->|"1. Delega"| H
  L -->|"2. Delega"| H
  H -->|"3. Construye"| F
  H -->|"4. Invoca"| S
  S -->|"5. Usa"| P
  R -->|"6. Implementa"| P
  S -.->|"7. Importa"| R
  S -.->|"8. Importa"| F
```

**Paso a paso del diagrama**

1. El controlador entrega el perfil al handler. [CustomerProfileController.java · 34-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CustomerProfileController.java#L34-L39)
2. El listener usa el mismo handler. [CustomerProfileListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38-L42)
3. El handler usa una factory. [CustomerProfileHandler.java · 63-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L63-L66)
4. El handler invoca el servicio de perfil. [CustomerProfileHandler.java · 63-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L63-L68)
5. El servicio usa el puerto de repositorio. [CustomerProfileService.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/CustomerProfileService.java#L19-L31)
6. El adaptador de Cognito implementa el puerto. [CustomerProfileRepositoryCognito.java · 11-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L11-L23)
7. Algunos servicios importan tablas de infraestructura. [ChangePasswordStoreService.java · 11-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ChangePasswordStoreService.java#L11-L20)
8. Algunos servicios importan factories de aplicación. [SignupService.java · 9-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SignupService.java#L9-L20)

## Cómo recorre una petición el código

No todas las rutas atraviesan las mismas capas. El ejemplo de perfil comparte handler entre HTTP y cola.

```mermaid
flowchart TD
  accTitle: Recorrido de perfil por las capas
  C[Controlador HTTP] -->|"1. Datos"| H[Handler]
  L[Listener] -->|"2. Mensaje"| H
  H -->|"3. Construye modelo"| F[Factory]
  H -->|"4. Ejecuta"| S[Servicio de dominio]
  S -->|"5. Delega"| P[Puerto]
  P -->|"6. Implementación"| A[Adaptador]
  A -->|"7. SDK"| X[Cognito]
  H -.->|"8. Error HTTP"| E[Manejador de excepciones]
```

**Paso a paso del diagrama**

1. El controlador llama al handler. [CustomerProfileController.java · 34-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CustomerProfileController.java#L34-L39)
2. El listener también lo llama. [CustomerProfileListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38-L42)
3. La factory crea el modelo. [CustomerProfileFactory.java · 18-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/CustomerProfileFactory.java#L18-L25)
4. El handler ejecuta el servicio. [CustomerProfileHandler.java · 63-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L63-L66)
5. El servicio llama al puerto. [CustomerProfileService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/CustomerProfileService.java#L29-L32)
6. La implementación del puerto está en infraestructura. [CustomerProfileRepositoryCognito.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L22-L23)
7. El adaptador llama a Cognito. [CustomerProfileRepositoryCognito.java · 49-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L49-L56)
8. En HTTP existen manejadores de excepciones; no representan el tratamiento de mensajes de cola. [BusinessValidationExceptionHandler.java · 11-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/BusinessValidationExceptionHandler.java#L11-L30)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Controlador | Entrada | `infraestructure/entry/points/controller` | Recibe la petición HTTP y se la pasa al handler |
| Listener | Entrada | `infraestructure/adapter/queue` | Recibe un mensaje de una cola de SQS y se lo pasa al handler. Ver [Procesos asíncronos](../procesos/index.md) |
| Handler | Aplicación | `application/handler` | Ejecuta el caso de uso: descifra la entrada, llama al dominio o al repositorio y decide la respuesta |
| Factory | Aplicación | `application/factory` | Arma los modelos del dominio a partir de los datos que llegan |
| Servicio de dominio | Dominio | `domain/service` | Lógica de negocio, como los intentos fallidos o el estado del usuario. No todos los casos de uso pasan por esta capa |
| Modelo y validación | Dominio | `domain/model`, `domain/validation` | Los modelos validan sus datos al crearse y lanzan los errores con su `statusCode` |
| Puerto | Dominio | `domain/port` | Interfaz con la que el código habla con lo externo, sin depender de cómo se implementa |
| Adaptador | Infraestructura | `infraestructure/adapter` | Implementa los puertos: Cognito, las tablas de DynamoDB, Redis, el cifrado, las colas de SQS, la analítica y el cliente HTTP de QR Management |
| Manejador de excepciones | Aplicación (traduce a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `application/handler/exception` | Convierte un error en la respuesta HTTP que recibe el cliente. Hay uno por tipo de error, y cada página de endpoint dice en su Salida qué respuestas producen |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.

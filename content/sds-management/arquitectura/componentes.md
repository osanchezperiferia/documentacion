---
title: Organización del código
summary: Cómo está ordenado el código de SDS Management en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de SDS Management: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con SDS. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de SDS Management
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controladores"]
    LIS["Listeners de colas"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers"]
    FAC["Factories"]
    UTL["Cifrado y token"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicios de dominio"]
    PRT["Puertos (interfaces)"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    REQ["Bodies y respuesta de SDS"]
  end
  CTL -->|"1. Usa"| HDL
  LIS -->|"2. Usa"| HDL
  HDL -->|"3. Usa"| FAC
  HDL -->|"4. Usa"| UTL
  HDL -->|"5. Usa"| SVC
  SVC -->|"6. Usa"| PRT
  UTL -->|"7. Usa"| PRT
  ADP -->|"8. Implementa"| PRT
  PRT -.->|"9. Desviación"| REQ
  SVC -.->|"10. Desviación"| REQ
  FAC -.->|"11. Desviación"| ADP
  FAC -->|"12. Usa"| PRT
```

**Paso a paso del diagrama**

1. Los controladores solo reciben la petición y le pasan el trabajo a un handler. [RegisterController.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/RegisterController.java#L20-L24)
2. Los listeners solo reciben el mensaje de la cola y le pasan el trabajo a un handler. [UserSDSListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38-L42)
3. El handler pide a las factories las cabeceras y los bodies para SDS. [UserSDSHandler.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L36-L38)
4. El handler pide que la contraseña se descifre y se vuelva a cifrar. [UserSDSHandler.java · 31-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L31-L34)
5. El handler llama a un servicio de dominio. [UserSDSHandler.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L40)
6. El servicio de dominio llama a SDS a través de un puerto, una interfaz del dominio. [UserSDSConsumer.java · 16-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/port/consumer/UserSDSConsumer.java#L16-L32)
7. El cifrado usa los puertos de cifrado. [PasswordCipherHelper.java · 12-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L12-L21)
8. Un adaptador de infraestructura implementa el puerto: la dependencia apunta hacia el dominio. [UserSDSConsumerHttp.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L28), [RSADecryptionLibrary.java · 20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L20)
9. Los puertos de SDS reciben y devuelven clases de infraestructura: los bodies y la respuesta de SDS. [UserSDSConsumer.java · 12-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/port/consumer/UserSDSConsumer.java#L12-L14). Ver [Desviaciones del estilo](desviaciones.md).
10. Los servicios de dominio también usan esas clases. [UserSDSService.java · 14-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L14-L16)
11. Las factories leen propiedades de una clase de infraestructura y arman los bodies de infraestructura. [RequestHeadersFactory.java · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L9), [BodySDSRequestFactory.java · 7-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L7-L9)
12. La factory de cabeceras pide el token por el puerto del token. [RequestHeadersFactory.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L24)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Registrar usuario](../api/registro/registrar.md) y, donde ese endpoint no pasa, el [Registro de usuario por cola](../procesos/registro-usuario.md).

```mermaid
flowchart TD
  accTitle: Capas del código de SDS Management
  accDescr: El recorrido de una petición desde el filtro hasta SDS y el manejador de excepciones
  CLI["Cliente de la API"]
  FIL["Filtro de sesión"]
  CTL["Controlador"]
  LIS["Listener de cola"]
  HDL["Handler"]
  CIF["Cifrado de la contraseña"]
  FAC["Factory"]
  SVC["Servicio de dominio"]
  PRT["Puerto"]
  ADP["Adaptador"]
  EXT["Externos: SDS y servicio de token"]
  EXC["Manejador de excepciones"]
  CLI -->|"1. Petición HTTP"| FIL
  FIL -->|"2. La deja pasar"| CTL
  CTL -->|"3. Pasa el body"| HDL
  LIS -->|"4. Pasa el mensaje"| HDL
  HDL -->|"5. Descifra y cifra"| CIF
  HDL -->|"6. Arma cabeceras y bodies"| FAC
  HDL -->|"7. Ejecuta el caso"| SVC
  SVC -->|"8. Usa la interfaz"| PRT
  PRT -->|"9. Lo implementa"| ADP
  ADP -->|"10. HTTPS"| EXT
  ADP -.->|"11. Lanza un error"| EXC
  EXC -.->|"12. Respuesta de error"| CLI
```

**Paso a paso del diagrama**

1. Toda petición pasa primero por el filtro de sesión de la librería de cifrado, en `/**`. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.7.0.jar`
2. Si no llega `idtoken`, el filtro deja pasar la petición sin tocarla. `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.7.0.jar`
3. El controlador recibe el body y se lo pasa al handler. [RegisterController.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/RegisterController.java#L20-L24)
4. En los procesos, el listener recibe el mensaje y se lo pasa al mismo handler, sin filtro ni controlador. [UserSDSListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38-L42)
5. El handler descifra la contraseña con RSA y la vuelve a cifrar con el cifrado de ATH. [UserSDSHandler.java · 31-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L31-L34), [PasswordCipherHelper.java · 15-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L15-L22)
6. El handler pide a las factories las cabeceras, con el token, y los bodies. [UserSDSHandler.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L36-L38)
7. El handler llama al servicio de dominio. [UserSDSHandler.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L40)
8. El servicio de dominio llama al puerto. [UserSDSService.java · 35-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L35-L47)
9. Un adaptador implementa el puerto. [UserSDSConsumerHttp.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L28)
10. El adaptador hace la llamada con el cliente HTTP compartido. [SdsHttpClientExecutor.java · 35-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L35-L47)
11. Si la llamada falla, el adaptador lanza una excepción del dominio. [UserSDSConsumerHttp.java · 64-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L64-L66)
12. El manejador de esa excepción la convierte en una respuesta HTTP 412. [FindUserSDSExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/exception/FindUserSDSExceptionHandler.java#L26-L35)

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro | Entrada (librería) | `dale-portal-lib-encryption-utilities` | Lee el `idtoken`, si llega, y copia sus datos como atributos de la petición (ver [Filtro de sesión](../api/index.md#filtro-de-sesión)) |
| Controlador | Entrada | `infraestructure/entry/point/controller` | Recibe la petición HTTP y se la pasa al handler |
| Listener | Entrada | `infraestructure/adapter/queue` | Recibe un mensaje de una cola de SQS y se lo pasa al handler. Ver [Procesos asíncronos](../procesos/index.md) |
| Handler | Aplicación | `application/handler` | Ejecuta el caso de uso: cifra la contraseña, arma las cabeceras y los bodies y llama al servicio de dominio |
| Factory | Aplicación | `application/factory` | Arma las cabeceras y los bodies que se envían a SDS |
| Utilidades | Aplicación | `application/utils` | Cifran la contraseña y piden el token a la librería interna |
| Servicio de dominio | Dominio | `domain/service` | Llama a SDS por su puerto y convierte la respuesta en el resultado del endpoint |
| Puerto | Dominio | `domain/port` | Interfaz con la que el código habla con lo externo, sin depender de cómo se implementa |
| Adaptador | Infraestructura | `infraestructure/adapter` | Implementa los puertos: los clientes HTTP de SDS, el cifrado con las librerías internas y la lectura de propiedades |
| Manejador de excepciones | Aplicación (traduce a HTTP: ver [Desviaciones del estilo](desviaciones.md)) | `application/handler/exception` | Convierte un error en la respuesta HTTP 412. Hay uno por tipo de error, y cada página de endpoint dice en su Salida qué respuestas producen |

El detalle de cada endpoint por capa está en la tabla Elementos de su página.

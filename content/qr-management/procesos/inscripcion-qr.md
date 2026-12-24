---
title: Inscripción del QR
summary: Cómo inscribe el servicio el QR de un comercio al leer la cola de inscripción, sus códigos de estado y dónde los guarda.
---
# Inscripción del QR

Inscribir el QR es dar de alta el QR de cobro de un comercio. El servicio lo hace en varios pasos cuando recibe un mensaje de la cola de inscripción: busca la cuenta de pago del comercio, registra el QR en un servicio externo y deja en cola la generación del QR. [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53), [RegisterQrHandler.java · 78-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L78-L204)

## Entrada

La cola es la de la propiedad `aws.sqs.qr-enroll-queue`, que `application.yml` fija en `dale-portal-sqs-registrations-qr`. [application.yml · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L27)

La cola es la de la propiedad `aws.sqs.qr-enroll-queue`, que `application.yml` fija en `dale-portal-sqs-registrations-qr`. [application.yml · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L27)

El listener recibe cada mensaje de la cola como un `QRData` y pasa por alto los campos que no conoce. [QrEnrollListener.java · 42-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L48), [QRData.java · 21-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/data/QRData.java#L21-L58)

| Campo | Tipo | Qué es |
|---|---|---|
| `documentType` | Texto | Tipo de documento del usuario. Obligatorio. Con `documentNumber` e `idCommerce` forma la clave de la caché del usuario: `<documentType><documentNumber>-<idCommerce>` |
| `documentNumber` | Texto | Número de documento del usuario, cifrado con RSA. Ya descifrado, debe ser numérico y tener hasta 10 dígitos |
| `idCommerce` | Texto | Comercio que se inscribe. Obligatorio. Es la clave de la caché del comercio y el `idCommerce` de cada fila de la tabla |
| `idtoken` | Texto | Token de identidad del usuario. Obligatorio. Va en la cabecera `idToken` al servicio de cuenta de pago y en `idtoken` al servicio de productos |
| `accessToken` | Texto | Token de acceso. Si llega, el servicio registra el producto y lo envía como `Authorization: Bearer`. Si no llega, ese paso no se hace |
| `address` | Texto | Dirección que va al registro del QR. Si no llega, se usa la de la caché del comercio |
| `city` | Texto | Ciudad que va al registro del QR |
| `cityCode` | Texto | Código de la ciudad; va al registro del QR como código postal |
| `neighborhood` | Texto | Barrio que va al registro del QR |
| `addressReference` | Texto | Complemento de la dirección que va al registro del QR |

[QrModel.java · 76-104](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/QrModel.java#L76-L104), [NewAddressFactory.java · 10-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/NewAddressFactory.java#L10-L19), [QRGenerateRequestBodyFactory.java · 35-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRGenerateRequestBodyFactory.java#L35-L78), [AccountRequestHeadersFactory.java · 15-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/AccountRequestHeadersFactory.java#L15-L20), [ProductManagementRequestHeadersFactory.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/ProductManagementRequestHeadersFactory.java#L27-L34)

`QRData` tiene además `purchaseDescription`, `idMachine`, `sub`, `value`, `motive`, `phoneClient`, `emailClient`, `amount`, `msgPayeeInst`, `msgPayeeProg`, `bankId`, `curCode`, `terminalId`, `clientTransactionId` y `codOperation`. La inscripción no usa ninguno. [QRFactory.java · 25-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRFactory.java#L25-L42)

Solo `documentNumber` llega cifrado. El servicio lo descifra con RSA mediante la librería interna de cifrado. Si no se puede descifrar, queda nulo y el error solo va al log; luego la validación de número falla y la inscripción se detiene sin escribir filas. [DecryptQrEnrollService.java · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/DecryptQrEnrollService.java#L22-L24), [RsaEncryption.java · 31-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/RsaEncryption.java#L31-L41)

**Entrada · lo que recibe**

```json
{
  "documentType": "CC",
  "documentNumber": "<número de documento cifrado con RSA>",
  "idCommerce": "001",
  "idtoken": "<token de identidad>",
  "accessToken": "<token de acceso>",
  "address": "Calle Falsa 123",
  "city": "Ciudad Ejemplo",
  "cityCode": "001",
  "neighborhood": "Barrio Central",
  "addressReference": "T22"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de la cola de inscripción
  autonumber
  participant Q as Cola de inscripción
  participant S as QR Management
  participant R as Caché (Redis)
  participant P as Servicio de productos
  participant D as Tabla de inscripciones
  participant N as Suscripción de estado
  participant A as Servicio de cuenta de pago
  participant X as Servicio de registro del QR
  participant G as Cola de generación del QR
  participant M as Cola de notificaciones
  Q->>S: Mensaje con los datos del comercio
  S->>S: Descifra documentNumber y valida los datos
  S->>R: Lee la caché del usuario
  S->>P: Registra el producto, si llega accessToken
  S->>D: Escribe 00
  S->>N: Publica 00
  S->>R: Lee la caché del comercio
  S->>A: Busca la cuenta de pago
  S->>D: Escribe 01, o 02 y se detiene
  S->>N: Publica 01 o 02
  S->>D: Escribe 03
  S->>N: Publica 03
  S->>X: Registra el QR
  S->>D: Escribe 04 con la llave, o 05 con el error y se detiene
  S->>N: Publica 04 o 05
  S->>G: Deja en cola la generación del QR
  S->>D: Escribe 06, o 07 si no lo logró
  S->>N: Publica 06 o 07
  S->>M: Deja en cola el correo de bienvenida
```

**Paso a paso del diagrama**

1. Un mensaje de la cola de inscripción inicia el proceso. [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53)
2. Descifra `documentNumber` y valida los datos. Si algo falla desde aquí hasta el paso 4, el comercio queda sin filas. [RegisterQrHandler.java · 82-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L82-L86), [QrModel.java · 76-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/QrModel.java#L76-L85)
3. Lee la caché del usuario. [RegisterQrHandler.java · 88-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L88-L89), [UserProfileCacheService.java · 44-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/UserProfileCacheService.java#L44-L53) Ficha en el diccionario de datos: [Caché del usuario](../arquitectura/datos.md#caché-del-usuario).
4. Si llega un token de acceso, registra el producto. [RegisterQrHandler.java · 91-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L91-L100)
5. Escribe `00`. [RegisterQrHandler.java · 102-121](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L102-L121) Ficha en el diccionario de datos: [Tabla de inscripciones](../arquitectura/datos.md#tabla-de-inscripciones).
6. Publica el `00` en la suscripción de estado. [RegisterQrHandler.java · 122-132](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L122-L132)
7. Espera un segundo y lee la caché del comercio. [RegisterQrHandler.java · 133-141](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L133-L141) Ficha en el diccionario de datos: [Caché de comercios](../arquitectura/datos.md#caché-de-comercios).
8. Busca la cuenta de pago; la respuesta trae un token que el servicio decodifica para obtener la cuenta. [RegisterQrHandler.java · 211-213](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L211-L213), [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/PaymentAccountService.java#L27-L42)
9. Escribe `01` si la encuentra y `02` si no, y en ese caso se detiene. [RegisterQrHandler.java · 206-247](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L206-L247)
10. Publica el `01` o el `02`. [RegisterQrHandler.java · 219-235](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L219-L235)
11. Escribe `03`. [RegisterQrHandler.java · 161-165](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L161-L165)
12. Publica el `03`. [RegisterQrHandler.java · 166-169](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L166-L169)
13. Llama al servicio externo de registro del QR. El cliente HTTP convierte cualquier fallo de la llamada en una respuesta de error, así que el paso 14 también cubre tiempos agotados y respuestas sin JSON. [RegisterQrHandler.java · 171-172](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L171-L172), [RegisterQrConsumerHttp.java · 52-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L52-L71)
14. Si registró el QR, escribe `04` con la llave que asignó el servicio externo. Si la respuesta no es un registro exitoso, escribe `05` con el error y se detiene. [RegisterQrHandler.java · 174-197](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L174-L197)
15. Publica el `04` o el `05`. [RegisterQrHandler.java · 183-186](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L183-L186), [RegisterQrHandler.java · 198-201](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L198-L201)
16. Deja en cola la generación del QR. [RegisterQrHandler.java · 253-254](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L253-L254), [GenerateQRMSCPort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/GenerateQRMSCPort.java#L22-L23)
17. Escribe `06`. Si no lo logró, escribe `07`. [RegisterQrHandler.java · 255-259](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L255-L259), [RegisterQrHandler.java · 268-273](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L268-L273)
18. Publica el `06` o el `07`. Si falla publicar el `06`, escribe `07`, así que el comercio queda con un `06` y un `07` aunque la generación del QR sí quedó en cola. [RegisterQrHandler.java · 260-263](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L260-L263), [RegisterQrHandler.java · 268-278](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L268-L278), [SubQrGenerateStatusConsumerHttp.java · 69-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGenerateStatusConsumerHttp.java#L69-L74)
19. Arma el correo de bienvenida y lo deja en la cola de notificaciones. Si falla armarlo, también escribe `07`. Si falla dejarlo en la cola, el error solo va al log. [RegisterQrHandler.java · 264-267](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L264-L267), [EnqueueNotificationService.java · 34-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/EnqueueNotificationService.java#L34-L41)

### Flujo

```mermaid
flowchart TD
  accTitle: Pasos de la inscripción del QR y el código que deja cada uno
  A["Llega un mensaje a la cola de inscripción"] --> P["Descifra los datos, lee la caché del usuario y registra el producto"]
  P --> S00["00 · Empezó la inscripción"]
  S00 --> B{"¿Encontró la cuenta de pago?"}
  B -->|No| S02["02 · Se detiene"]
  B -->|Sí| S01["01 · Cuenta encontrada"]
  S01 --> S03["03 · Envía el registro al servicio externo"]
  S03 --> C{"¿El servicio externo registró el QR?"}
  C -->|No| S05["05 · Se detiene con el error"]
  C -->|Sí| S04["04 · QR registrado"]
  S04 --> D["Deja en cola la generación del QR"]
  D --> E{"¿Lo logró?"}
  E -->|No| S07["07 · Falló el envío"]
  E -->|Sí| S06["06 · Generación en cola"]
  S06 --> F["Publica el estado y arma el correo de bienvenida"]
  F --> G{"¿Lo logró?"}
  G -->|No| S07
  G -->|Sí| FIN["Inscripción completa, con 06 como último código"]
```

Si algo falla entre dos pasos que no tienen código propio, como leer la caché del comercio entre el `00` y el `01`, no se escribe fila nueva: la inscripción queda en el último código escrito. [RegisterQrHandler.java · 140-159](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L140-L159)

Después de cada código, el servicio también publica el estado por una suscripción. [RegisterQrHandler.java · 293-300](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L293-L300)

### Llamada al servicio de productos

Si el mensaje trae `accessToken`, registra el producto QR del comercio antes del `00`.

- **Método y URL:** `POST` a la URL de la propiedad `qr.product-registration.consumers.api`, sin ruta ni parámetros agregados. [ProductManagementRegisterProductConsumerHttp.java · 40-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/ProductManagementRegisterProductConsumerHttp.java#L40-L41), [ProductManagementRegisterProductConsumerHttp.java · 97-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/ProductManagementRegisterProductConsumerHttp.java#L97-L110)

| Cabecera | Origen |
|---|---|
| `Authorization` | Mensaje: `Bearer ` seguido de `accessToken` |
| `RequestId` | Generado: UUID nuevo |
| `Application` | Configuración: `qr.product-registration.consumers.application` |
| `idtoken` | Mensaje: `idtoken` |
| `Content-Type` | Fijo: `application/json` |

[ProductManagementRequestHeadersFactory.java · 24-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/ProductManagementRequestHeadersFactory.java#L24-L37), [CommonConstant.java · 226-231](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L226-L231)

| Campo | Origen |
|---|---|
| `data.product` | Fijo: `QR` |
| `data.state` | Fijo: `Solicitado` |

**Estructura · lo que envía**

```json
{
  "data": {
    "product": "QR",
    "state": "Solicitado"
  }
}
```

[ProductManagementRequestBodyFactory.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/ProductManagementRequestBodyFactory.java#L18-L22), [RegisterProductRequestBody.java · 14-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/request/register/RegisterProductRequestBody.java#L14-L19)

**Qué lee de la respuesta:** solo el código HTTP. Si no es 201, devuelve el cuerpo como texto; si la llamada falla por red o el JSON no se puede armar, devuelve texto vacío. El handler no usa ese resultado: la inscripción sigue igual. [ProductManagementRegisterProductConsumerHttp.java · 49-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/ProductManagementRegisterProductConsumerHttp.java#L49-L84), [RegisterQrHandler.java · 91-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L91-L100)

### Llamada al servicio de cuenta de pago

Busca la cuenta de pago del comercio entre el `00` y el `01`.

- **Método y URL:** `GET` a la URL de la propiedad `api.pasarela.host`, con el parámetro de consulta `product=QR` que agrega el código. [GeneralParamStore.java · 11-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/GeneralParamStore.java#L11-L12), [PaymentAccountConsumerHttp.java · 64-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/payment/account/PaymentAccountConsumerHttp.java#L64-L73)

| Cabecera | Origen |
|---|---|
| `Application` | Fijo: `MF_PASARELA_PBG` |
| `idToken` | Mensaje: `idtoken` |

[AccountRequestHeadersFactory.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/AccountRequestHeadersFactory.java#L15-L23), [CommonConstant.java · 206](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L206)

No lleva cuerpo.

**Qué lee de la respuesta:** `data.token`, un JWT que decodifica con la clave de `jwt.key.sha512` para sacar `accountNumber`, `accountType` y `accountBank`. `accountBank` se traduce a código de banco (`BBOG` a `0001`, `BPOP` a `0002`, `BOCC` a `0023`, `BAVV` a `0052`, `DALE` a `0097`; otro valor, vacío). Un error HTTP, un JSON que no se lee o un token que no se decodifica terminan en `02`. [PaymentAccountConsumerHttp.java · 37-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/payment/account/PaymentAccountConsumerHttp.java#L37-L62), [PaymentAccountResponse.java · 21-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/response/PaymentAccountResponse.java#L21-L32), [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/PaymentAccountService.java#L27-L42), [PaymentAccountInfoModel.java · 22-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/PaymentAccountInfoModel.java#L22-L26), [CommonOperation.java · 33-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/validation/CommonOperation.java#L33-L48)

### Llamada al servicio de registro del QR

Registra el QR después del `03`.

- **Método y URL:** `POST` a la URL de la propiedad `qr.registration.consumers.api`, sin ruta ni parámetros agregados. [QrRielesParamStore.java · 14-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L14-L15), [RegisterQrConsumerHttp.java · 75-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L75-L81)

| Cabecera | Origen |
|---|---|
| `X-camera-reference` | Configuración: `qr.generation.camara-reference` |
| `ID` | Caché de comercios: número de documento |
| `Date` | Generado: fecha actual, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `Client-IP` | Caché del usuario: `ipAddress` |
| `X-CompanyId` | Cuenta de pago: el código del banco |
| `X-Request-ID` | Generado: UUID nuevo |
| `ORIGIN` | Fijo: `www.avalpaycenter.com` |
| `X-Channel` | Fijo: `AVALPAY` |
| `X-API-Key` | Configuración: `qr.apikeycore` |
| `User-Agent` | Caché del usuario: `userAgent` |
| `Content-Type` | Fijo: `application/json` |
| `X-Apigw-Api-Id` | Configuración: `qr.generation.requestHeaders.apigw-api-id` |

[QRRegistrationRequestHeadersFactory.java · 43-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRRegistrationRequestHeadersFactory.java#L43-L81), [CommonConstant.java · 117-167](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L117-L167)

| Campo | Origen |
|---|---|
| `RequestDateTime` | Generado: fecha actual, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `NameEnterprise` | Caché de comercios: razón social |
| `DocumentType` | Caché de comercios: tipo de documento; `NI` va como `NIT` y los demás, en mayúsculas |
| `DocumentNumber` | Caché de comercios: número de documento |
| `EnterpriseType` | `PJ` si el tipo es `NI` o `NIT`; `PN` si es `CC`; si no, sin valor |
| `LegalRepresentative` | Caché del usuario: nombre y apellido, tipo y número de documento, correo y celular |
| `EnterpriseContact.PostalAddress` | `Address`: la del mensaje o, si no llega, la de la caché del comercio; `TownName`: `city` del mensaje; `DaneCode` fijo `11001` y `Country` fijo `CO` |
| `Commerce` | `NameCommerce`: razón social; `BankId`: código del banco; `MDR` fijo `0`; `FaceSale` y `NotFaceSale` fijos `true` |
| `Commerce.PostalAddress` | La dirección partida en el primer dígito: `Address` es lo de antes y `AddressNumber`, el resto; `PostalCode`: `cityCode`; `address_neighborhood`: `neighborhood`; `address_complement`: `addressReference`; `DaneCode` fijo `11001` y `Country` fijo `CO` |
| `Partner` | Cuenta de pago: `AcctId`, `AcctType` y `BankInfo.BankId` |

[QRGenerateRequestBodyFactory.java · 26-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRGenerateRequestBodyFactory.java#L26-L89), [GenerateRequestBody.java · 15-176](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/request/generate/registration/GenerateRequestBody.java#L15-L176), [NewAddressFactory.java · 10-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/NewAddressFactory.java#L10-L19)

**Estructura · lo que envía.** Micronaut lo convierte a JSON con su configuración, que omite los campos nulos y vacíos. Los valores son de ejemplo:

```json
{
  "RequestDateTime": "2026-12-10T10:15:30.123",
  "NameEnterprise": "Comercio Ejemplo",
  "DocumentType": "CC",
  "DocumentNumber": "1000000001",
  "EnterpriseType": "PN",
  "LegalRepresentative": {
    "Name": "Ana Prueba",
    "DocumentNumber": "1000000001",
    "DocumentType": "CC",
    "Email": "comercio@ejemplo.com",
    "MobileNumber": "3000000000"
  },
  "EnterpriseContact": {
    "PostalAddress": {
      "Country": "CO",
      "DaneCode": "11001",
      "Address": "Calle Falsa 123",
      "TownName": "Ciudad Ejemplo"
    }
  },
  "Commerce": {
    "NameCommerce": "Comercio Ejemplo",
    "BankId": "0023",
    "MDR": "0",
    "FaceSale": true,
    "NotFaceSale": true,
    "PostalAddress": {
      "Address": "Calle Falsa ",
      "AddressNumber": "123",
      "DaneCode": "11001",
      "Country": "CO",
      "PostalCode": "001",
      "address_neighborhood": "Barrio Central",
      "address_complement": "T22"
    }
  },
  "Partner": {
    "AcctId": "123456789",
    "AcctType": "CAHO",
    "BankInfo": {
      "BankId": "0023"
    }
  }
}
```

**Qué lee de la respuesta:** el código HTTP y `MsgRsHdr.Status.AdditionalStatus`. Con 201, toma `AdditionalInformation.MerchantID` como la llave del `04`; si falta o está en blanco, lo trata como error 206. Con otro código, toma `StatusDesc` como mensaje del `05`. Un error HTTP, un JSON que no se lee o un tiempo agotado también dan `05`. [RegisterQrConsumerHttp.java · 84-131](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L84-L131), [RielesGeneralResponse.java · 15-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/response/generalresponse/RielesGeneralResponse.java#L15-L18), [AdditionalInformationDto.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/response/generalresponse/AdditionalInformationDto.java#L22-L23)

### Mensaje a la cola de generación del QR

Después del `04`, deja en esta cola los datos de la inscripción con la llave del QR, para la generación del QR, como dice el nombre del puerto (`GenerateQRMSCPort`).

- **Cola:** propiedad `aws.sqs.generate-qr-msc-queue`. Si no está definida, el código usa `dale-portal-sqs-generations-qr`; `application.yml` no la define. [GenerateQRMSCPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/GenerateQRMSCPort.java#L18-L23), [application.yml · 25-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L25-L29)

| Campo | Origen |
|---|---|
| `idCommerce` | Mensaje: `idCommerce` |
| `status` | Fijo: `04`, el último código escrito |
| `stateQrPhysical` | Fijo: `"false"` |
| `updateDate` | Generado: el momento del `04`, en milisegundos desde 1970 |
| `merchantId` | Respuesta del registro del QR: la llave |
| `bankId` | Cuenta de pago: el código del banco |
| `documentType` | Caché del usuario: las dos primeras letras de `userId`, en mayúsculas |
| `documentNumber` | Caché del usuario: `userId` desde la tercera letra |
| `ipAddress` | Caché del usuario: `ipAddress` |
| `idMachine` | Caché del usuario: `sessionId` |
| `sub` | Caché del usuario: `sub` |
| `userAgent` | Caché del usuario: `userAgent` |
| `accessToken` | Mensaje: `accessToken` |
| `idToken` | Mensaje: `idtoken` |

[RegisterQrHandler.java · 102-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L102-L117), [RegisterQrHandler.java · 159](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L159), [RegisterQrHandler.java · 192-197](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L192-L197), [RegisterQrHandler.java · 283-291](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L283-L291), [RegisterQrHandler.java · 316-324](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L316-L324), [QrTraceGenerateModel.java · 24-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/QrTraceGenerateModel.java#L24-L37), [UserInformationCacheModel.java · 45-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/cache/UserInformationCacheModel.java#L45-L51)

**Estructura · lo que envía.** Micronaut lo convierte a JSON con su configuración, que omite los campos nulos y vacíos. Los valores son de ejemplo:

```json
{
  "documentType": "CC",
  "documentNumber": "1000000001",
  "idCommerce": "001",
  "ipAddress": "10.0.0.1",
  "idMachine": "SES-001",
  "sub": "<sub del usuario>",
  "status": "04",
  "stateQrPhysical": "false",
  "updateDate": 1765361730000,
  "accessToken": "<token de acceso>",
  "idToken": "<token de identidad>",
  "bankId": "0023",
  "userAgent": "Mozilla/5.0",
  "merchantId": "MERCH-001"
}
```

El mensaje lleva los dos tokens del usuario tal como llegaron en la cola de inscripción.

### Mensaje a la cola de notificaciones

Después del `06`, deja el correo de bienvenida en la cola de notificaciones.

- **Cola:** propiedad `aws.sqs.notification-queue`, que `application.yml` fija en `dale-link-sqs-notification`. [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/NotificationProducerPort.java#L18-L23), [application.yml · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L29)

| Campo | Origen |
|---|---|
| `notificationType` | Fijo: `EMAIL` |
| `recipients` | Caché del usuario: `email` |
| `parameters` | Vacío |
| `template` | Configuración: `qr.email.repayment.template-name`, la misma plantilla del comprobante de devolución |
| `externalTemplateCode` | Configuración: `qr.email.repayment.template-code` |
| `subject` | Fijo: `SUBJECT` |
| `resend` | Fijo: `false` |
| `typeDocument` | Caché del usuario: las dos primeras letras de `userId`, en mayúsculas |
| `numberDocument` | Caché del usuario: `userId` desde la tercera letra |
| `numberPhone` | Caché del usuario: `phoneNumber` sin el prefijo `+57` |
| `email` | Caché del usuario: `email` |
| `typeNotif` | Fijo: `refRegistroGou` |
| `sessionId` | Caché del usuario: `sessionId` |
| `sub` | Caché del usuario: `sub` |

[NotificationFactory.java · 86-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/NotificationFactory.java#L86-L110), [NotificationModel.java · 24-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/NotificationModel.java#L24-L41), [EmailParameters.java · 33-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/parameter/EmailParameters.java#L33-L37)

**Estructura · lo que envía.** Micronaut lo convierte a JSON con su configuración, que omite los campos nulos y vacíos. Los valores son de ejemplo:

```json
{
  "notificationType": "EMAIL",
  "recipients": ["comercio@ejemplo.com"],
  "template": "<qr.email.repayment.template-name>",
  "externalTemplateCode": "<qr.email.repayment.template-code>",
  "subject": "SUBJECT",
  "resend": false,
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "numberPhone": "3000000000",
  "email": "comercio@ejemplo.com",
  "typeNotif": "refRegistroGou",
  "sessionId": "SES-001",
  "sub": "<sub del usuario>"
}
```

### Publicación en AppSync

Después de cada código, publica el estado con la mutación `setQrActivationStatus`.

- **Método y URL:** `POST` a la URL de la propiedad `aws.appsync.subscription.host` más la de `aws.appsync.uri-graphql`, que `application.yml` fija en `/graphql`. [QrSubMutationParamStore.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrSubMutationParamStore.java#L21-L28), [application.yml · 30-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L30-L31), [SubQrGenerateStatusConsumerHttp.java · 55-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGenerateStatusConsumerHttp.java#L55-L62)

| Cabecera | Origen |
|---|---|
| `x-api-key` | Configuración: `aws.appsync.subscription.api-key` |

El código no pone otra cabecera: el cuerpo va como texto, sin `Content-Type` propio. [SubQrGenerateStatusConsumerHttp.java · 59-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGenerateStatusConsumerHttp.java#L59-L62)

| Campo | Origen |
|---|---|
| `operationName` | Fijo: `setQrActivationStatus` |
| `query` | La mutación, armada con el nombre y el tipo de entrada `InputQrActivation` |
| `variables.id` | Caché del usuario: `sessionId` |
| `variables.sub` | Caché del usuario: `sub` |
| `variables.input.qrStatusActivation` | El código de estado del paso |
| `variables.input.errorDetailActQR` | Vacío, salvo en el `05`, que lleva el mensaje de error |

[RegisterQrHandler.java · 122-132](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L122-L132), [RegisterQrHandler.java · 293-301](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L293-L301), [SubQrGenerateStatusConsumerHttp.java · 77-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGenerateStatusConsumerHttp.java#L77-L113), [CommonConstant.java · 192-193](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L192-L193)

**Estructura · lo que envía.** Lo convierte a JSON con Gson, que omite los campos nulos. La consulta va en una sola línea; aquí se parte para leerla:

```json
{
  "operationName": "setQrActivationStatus",
  "query": "mutation setQrActivationStatus($id: ID!, $sub: String!, $input: InputQrActivation!) {setQrActivationStatus    (id: $id, sub: $sub, input: $input) {        id sub        states {            auth {                status isValidUser qrStatusActivation errorDetailActQR            }        }    }}",
  "variables": {
    "id": "SES-001",
    "sub": "<sub del usuario>",
    "input": {
      "qrStatusActivation": "03",
      "errorDetailActQR": ""
    }
  }
}
```

**Qué lee de la respuesta:** nada; cierra la respuesta sin leerla. Si la llamada falla, lanza un error. Dentro de la búsqueda de la cuenta lo atrapa el mismo bloque que escribe `02`, y después del `06`, el que escribe `07`; en los demás pasos detiene la inscripción en el último código escrito. [SubQrGenerateStatusConsumerHttp.java · 64-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGenerateStatusConsumerHttp.java#L64-L75), [RegisterQrHandler.java · 268-278](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L268-L278)

### Registro en el log de eventos de error

Si falla la búsqueda de la cuenta de pago o el registro del QR, y el perfil del comercio en la caché tiene el tipo de carga `MASSIVE`, registra el error con la librería interna `dale-portal-lib-error-event-logs`. Envía el tipo y el número de documento, el asesor y el banco del perfil del comercio, el mensaje de error, el módulo fijo `QR_VINCULATION` y la fecha, con la ruta de la propiedad `commons.path-error-event-logs`. Lo que hace la librería con el evento está en [Integraciones](../arquitectura/integraciones.md#otros). Un fallo al registrarlo solo va al log. [RegisterQrHandler.java · 303-314](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L303-L314), [ErrorEventLogService.java · 32-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/ErrorEventLogService.java#L32-L53), [ErrorEventLogManager.java · 27-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/erroreventlog/ErrorEventLogManager.java#L27-L69)

## Códigos de estado

| `status` | Qué significa | Evidencia |
|---|---|---|
| `00` | Empezó la inscripción | [RegisterQrHandler.java · 102-121](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L102-L121) |
| `01` | Encontró la cuenta de pago del comercio | [RegisterQrHandler.java · 214-218](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L214-L218) |
| `02` | Falló la búsqueda de la cuenta de pago; la inscripción se detiene | [RegisterQrHandler.java · 224-245](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L224-L245) |
| `03` | Va a enviar el registro al servicio externo | [RegisterQrHandler.java · 161-165](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L161-L165) |
| `04` | El servicio externo registró el QR | [RegisterQrHandler.java · 192-197](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L192-L197) |
| `05` | El servicio externo respondió con error; la inscripción se detiene | [RegisterQrHandler.java · 174-189](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L174-L189) |
| `06` | Dejó en cola la generación del QR. Es el último paso de una inscripción completa | [RegisterQrHandler.java · 253-259](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L253-L259) |
| `07` | Falló el envío a la cola de generación, o lo que sigue al `06`: publicar el estado o armar el correo de bienvenida. Si falla dejar el correo en la cola, no hay `07`: el error solo va al log | [RegisterQrHandler.java · 268-278](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L268-L278), [EnqueueNotificationService.java · 34-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/EnqueueNotificationService.java#L34-L41) |
| `19` | Se registró un QR físico | [RegisterQrPhysicalHandler.java · 141-145](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L141-L145) |

Los códigos están definidos en [CommonConstant.java · 174-184](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L174-L184).

## Dónde se guarda el estado

Cada paso escribe una fila nueva en una tabla de DynamoDB, sin cambiar las anteriores. Así, un comercio tiene una fila por paso y por cada intento de inscripción. Lo único que reescribe una fila existente es [Validar llaves](../api/inscripcion-qr/validar-llaves.md#qué-fila-actualiza), para guardar en ella el `MerchantID`. [QrTraceRegisterService.java · 31-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L31-L46), [QrTraceRegisterRepositoryDynamodb.java · 43-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L43-L45) Ficha en el diccionario de datos: [Tabla de inscripciones](../arquitectura/datos.md#tabla-de-inscripciones).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de inscripciones | Tabla de DynamoDB con una fila por paso. A diferencia de la de sucursales, su nombre está fijo en el código, en la constante `TABLE_NAME` | [QrTraceRegisterDynamodbTable.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L25) |
| Clave | `id`, un UUID nuevo por cada fila | [QrTraceRegisterDynamodbTable.java · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L42-L45), [QrTraceRegisterService.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L39) |
| Índice `registry-index` | Clave: `idCommerce`, con `updateDate` como clave de orden. Lo usa la consulta del estado | [QrTraceRegisterDynamodbTable.java · 47-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L47-L62) |
| Atributos | `status`; `updateDate`, el momento de la escritura en milisegundos desde 1970; `description` y `statusCode`, que solo se llenan en algunos pasos; y `stateQrPhysical`, `"false"` en la inscripción y `"true"` en el QR físico | [QrTraceRegisterDynamodbTable.java · 34-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L34-L40), [RegisterQrHandler.java · 111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L111), [RegisterQrPhysicalHandler.java · 160](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L160) |

> **Advertencia.** `registry-index` proyecta `status` y `description`, pero no `statusCode`. La consulta del estado lo lee del índice, así que nunca lo devuelve, aunque la fila lo tenga. Confirmado en AWS con `describe-table` el 2026-12-24, en el ambiente de desarrollo.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Escucha la cola de la propiedad `aws.sqs.qr-enroll-queue` y pasa cada mensaje al handler | [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53) |
| Handler | Ejecuta la inscripción paso a paso y escribe el código de cada paso | [RegisterQrHandler.java · 78-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L78-L204) |
| Caché del usuario y registro del producto | Antes del `00`, descifra los datos, lee la caché del usuario y, si llega un token de acceso, registra el producto | [RegisterQrHandler.java · 82-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L82-L100) |
| Búsqueda de la cuenta de pago | Da el `01` o el `02` | [RegisterQrHandler.java · 206-247](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L206-L247) |
| Cliente del servicio externo de registro | Registra el QR y convierte cualquier fallo de la llamada en una respuesta de error | [RegisterQrConsumerHttp.java · 52-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L52-L71) |
| Cliente del servicio de productos | Registra el producto QR si llega `accessToken`. Ver [Llamada al servicio de productos](#llamada-al-servicio-de-productos) | [ProductManagementRegisterProductConsumerHttp.java · 49-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/ProductManagementRegisterProductConsumerHttp.java#L49-L84) |
| Cliente del servicio de cuenta de pago | Pide la cuenta de pago. Ver [Llamada al servicio de cuenta de pago](#llamada-al-servicio-de-cuenta-de-pago) | [PaymentAccountConsumerHttp.java · 37-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/payment/account/PaymentAccountConsumerHttp.java#L37-L73) |
| Productor de la cola de generación del QR | Deja el mensaje de generación en la cola. Ver [Mensaje a la cola de generación del QR](#mensaje-a-la-cola-de-generación-del-qr) | [GenerateQRMSCPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/GenerateQRMSCPort.java#L18-L23) |
| Productor de la cola de notificaciones | Deja el correo de bienvenida en la cola. Ver [Mensaje a la cola de notificaciones](#mensaje-a-la-cola-de-notificaciones) | [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/NotificationProducerPort.java#L18-L23) |
| Cliente de AppSync | Publica el estado de cada paso. Ver [Publicación en AppSync](#publicación-en-appsync) | [SubQrGenerateStatusConsumerHttp.java · 45-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGenerateStatusConsumerHttp.java#L45-L113) |
| Servicio de trazas | Escribe cada fila nueva en la tabla de inscripciones | [QrTraceRegisterService.java · 31-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L31-L46) |
| Tabla de inscripciones | Tabla de DynamoDB con una fila por paso. Ver [Dónde se guarda el estado](#dónde-se-guarda-el-estado) | [QrTraceRegisterDynamodbTable.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L25) |
| Cola de generación del QR | Recibe la generación del QR después del `04` | [RegisterQrHandler.java · 253-259](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L253-L259) |
| Cola del correo de bienvenida | Recibe el correo de bienvenida después del `06` | [RegisterQrHandler.java · 260-278](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L260-L278) |
| Suscripción de estado | Publica el estado después de cada código | [RegisterQrHandler.java · 293-300](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L293-L300) |

El estado de la inscripción se consulta con [Consultar estado de inscripción](../api/inscripcion-qr/consultar-estado.md).

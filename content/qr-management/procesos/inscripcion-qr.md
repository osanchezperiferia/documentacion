---
title: Inscripción del QR
summary: Cómo inscribe el servicio el QR de un comercio al leer la cola de inscripción, sus códigos de estado y dónde los guarda.
---
# Inscripción del QR

Inscribir el QR es dar de alta el QR de cobro de un comercio. El servicio lo hace en varios pasos cuando recibe un mensaje de la cola de inscripción: busca la cuenta de pago del comercio, registra el QR en un servicio externo y deja en cola la generación del QR. [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53), [RegisterQrHandler.java · 78-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L78-L204)

## Entrada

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

> **Por validar.** Quién deja el mensaje en la cola. El código del servicio no lo dice. Lo sabría el equipo dueño de QR Management.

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
3. Lee la caché del usuario. [RegisterQrHandler.java · 88-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L88-L89), [UserProfileCacheService.java · 44-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/UserProfileCacheService.java#L44-L53)
4. Si llega un token de acceso, registra el producto. [RegisterQrHandler.java · 91-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L91-L100)
5. Escribe `00`. [RegisterQrHandler.java · 102-121](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L102-L121)
6. Publica el `00` en la suscripción de estado. [RegisterQrHandler.java · 122-132](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L122-L132)
7. Espera un segundo y lee la caché del comercio. [RegisterQrHandler.java · 133-141](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L133-L141)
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

Cada paso escribe una fila nueva en una tabla de DynamoDB, sin cambiar las anteriores. Así, un comercio tiene una fila por paso y por cada intento de inscripción. Lo único que reescribe una fila existente es [Validar llaves](../api/inscripcion-qr/validar-llaves.md#qué-fila-actualiza), para guardar en ella el `MerchantID`. [QrTraceRegisterService.java · 31-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L31-L46), [QrTraceRegisterRepositoryDynamodb.java · 43-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L43-L45)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de inscripciones | Tabla de DynamoDB con una fila por paso. A diferencia de la de sucursales, su nombre está fijo en el código, en la constante `TABLE_NAME` | [QrTraceRegisterDynamodbTable.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L25) |
| Clave | `id`, un UUID nuevo por cada fila | [QrTraceRegisterDynamodbTable.java · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L42-L45), [QrTraceRegisterService.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L39) |
| Índice `registry-index` | Clave: `idCommerce`, con `updateDate` como clave de orden. Lo usa la consulta del estado | [QrTraceRegisterDynamodbTable.java · 47-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L47-L62) |
| Atributos | `status`; `updateDate`, el momento de la escritura en milisegundos desde 1970; `description` y `statusCode`, que solo se llenan en algunos pasos; y `stateQrPhysical`, `"false"` en la inscripción y `"true"` en el QR físico | [QrTraceRegisterDynamodbTable.java · 34-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L34-L40), [RegisterQrHandler.java · 111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L111), [RegisterQrPhysicalHandler.java · 160](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L160) |

> **Por validar.** Que `registry-index` proyecte `status`, `description` y `statusCode`. La consulta lee las filas del índice, no de la tabla, y sin esos atributos la respuesta saldría incompleta. Validar llaves también reescribe la fila que leyó del índice, y borraría los atributos que el índice no trajera. Lo sabría el equipo dueño de QR Management, o se ve en la definición del índice en DynamoDB de dev.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Escucha la cola de la propiedad `aws.sqs.qr-enroll-queue` y pasa cada mensaje al handler | [QrEnrollListener.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42-L53) |
| Handler | Ejecuta la inscripción paso a paso y escribe el código de cada paso | [RegisterQrHandler.java · 78-204](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L78-L204) |
| Caché del usuario y registro del producto | Antes del `00`, descifra los datos, lee la caché del usuario y, si llega un token de acceso, registra el producto | [RegisterQrHandler.java · 82-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L82-L100) |
| Búsqueda de la cuenta de pago | Da el `01` o el `02` | [RegisterQrHandler.java · 206-247](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L206-L247) |
| Cliente del servicio externo de registro | Registra el QR y convierte cualquier fallo de la llamada en una respuesta de error | [RegisterQrConsumerHttp.java · 52-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L52-L71) |
| Servicio de trazas | Escribe cada fila nueva en la tabla de inscripciones | [QrTraceRegisterService.java · 31-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L31-L46) |
| Tabla de inscripciones | Tabla de DynamoDB con una fila por paso. Ver [Dónde se guarda el estado](#dónde-se-guarda-el-estado) | [QrTraceRegisterDynamodbTable.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L25) |
| Cola de generación del QR | Recibe la generación del QR después del `04` | [RegisterQrHandler.java · 253-259](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L253-L259) |
| Cola del correo de bienvenida | Recibe el correo de bienvenida después del `06` | [RegisterQrHandler.java · 260-278](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L260-L278) |
| Suscripción de estado | Publica el estado después de cada código | [RegisterQrHandler.java · 293-300](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L293-L300) |

El estado de la inscripción se consulta con [Consultar estado de inscripción](../api/inscripcion-qr/consultar-estado.md).

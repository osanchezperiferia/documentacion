---
title: Inscripción del QR
summary: Qué es la inscripción del QR de un comercio, los endpoints del grupo y dónde se guarda el estado.
---
# Inscripción del QR

Qué es la inscripción del QR para QR Management, qué endpoints tiene el grupo y dónde se guarda el estado.

## Qué es

Inscribir el QR es dar de alta el QR de cobro de un comercio, que se identifica por su `idCommerce`. Cada paso de la inscripción deja una fila con un código de estado, y con esas filas se consulta en qué va.

El registro de un QR físico, con [`POST /v1/qr/physical`](registrar-qr-fisico.md), también deja una fila con su propio código. [RegisterQrPhysicalHandler.java · 122-146](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L122-L146)

La inscripción no se hace desde la API: el servicio la hace al leer una cola. Ver el proceso [Inscripción del QR](../../procesos/inscripcion-qr.md).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/qr` | Devuelve el estado de la inscripción del QR de un comercio | [Consultar estado de inscripción](consultar-estado.md) |
| POST | `/v1/qr/validate-keys` | Pide al servicio de llaves el `MerchantID` del comercio y trata de guardarlo en su inscripción | [Validar llaves](validar-llaves.md) |
| POST | `/v1/qr/validate-merchant` | Consulta en Core Rieles si el comercio puede inscribir su QR o ya está inscrito en otra entidad | [Validar comercio en Core Rieles](validar-comercio-rieles.md) |
| POST | `/v1/qr/ValidateCommerce` | Consulta en Core Comercios si el comercio existe y si ya está registrado | [Validar comercio en Core Comercios](validar-comercio-core-comercios.md) |
| POST | `/v1/qr/register-keys` | Busca la cuenta del comercio y pide registrar una llave para ella | [Registrar llaves de la cuenta](registrar-llaves.md) |
| POST | `/v1/qr/physical` | Registra el QR físico del comercio y deja el código `19` | [Registrar QR físico](registrar-qr-fisico.md) |

Los seis están bajo `/v1/qr`. Solo la consulta del estado, Validar llaves y Registrar QR físico tocan la tabla de inscripciones; los demás solo llaman a servicios externos.

Qué sistema llama a estos endpoints está por validar en [Con quién se comunica](../../arquitectura/contexto.md#diagrama).

> **Por validar.** En qué orden se llaman estos endpoints: el código no dice si la validación del comercio y el registro de llaves van antes de la inscripción por cola. Tampoco si el portal sigue el estado con la consulta, con la suscripción `setQrActivationStatus` que publica cada paso, o con las dos. Se resolvería con el equipo del portal. [RegisterQrHandler.java · 293-300](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L293-L300)

## Dónde se guarda

En la tabla de inscripciones de DynamoDB, una fila por paso. Ver [Dónde se guarda el estado](../../procesos/inscripcion-qr.md#dónde-se-guarda-el-estado).

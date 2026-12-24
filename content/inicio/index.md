---
title: Qué es el backend del portal
summary: Qué es el backend del portal de comercios, cómo se comunican sus microservicios y dónde guardan sus datos.
---
# Qué es el backend del portal

El backend del portal de comercios es la parte del portal que no se ve: los programas que guardan los datos y hacen el trabajo. No es un solo programa, sino un conjunto de microservicios. Cada microservicio se encarga de una parte del negocio. Por ejemplo, QR Management se encarga del QR con el que un comercio cobra.

Esta documentación explica cada microservicio por separado, a partir de su código. Si es la primera vez que la abres, lee [Cómo leer esta documentación](como-leer.md). Los términos que se usan están en el [Glosario](glosario.md).

## Cómo se comunican

En los servicios documentados, el trabajo llega de tres maneras:

- **Por su API HTTP**: alguien llama a un endpoint, el servicio hace lo pedido y responde en ese momento, en JSON.
- **Por colas de SQS**: alguien deja un mensaje en una cola, y el servicio lo lee y lo procesa después, sin responder a quien lo dejó.
- **Por un horario**: el servicio empieza solo cuando llega la hora de una tarea. Así trabaja Scheduler. Ver [Procesos asíncronos](/scheduler/procesos).

Para hacer su trabajo, el servicio llama por HTTP a otros sistemas y deja mensajes en otras colas. Notificación Vinculación EKS, en cambio, publica su mensaje en un tema SNS. En QR Management, por ejemplo, la inscripción y la devolución del QR llegan por cola, y las sucursales se gestionan por la API. Ver [Con quién se comunica](/qr-management/arquitectura/contexto).

## Dónde guardan sus datos

En los servicios documentados, los datos van sobre todo en tres lugares:

| Lugar | Qué guarda | Ejemplo en QR Management |
|---|---|---|
| DynamoDB | Las tablas propias del servicio | Sucursales, inscripciones, devoluciones y errores de QR. Ver [Datos](/qr-management/arquitectura/datos) |
| Redis | Datos de consulta rápida (caché) y contadores que vencen | El perfil del usuario y el del comercio, que solo lee, y el bloqueo por intentos fallidos |
| Parameter Store | La configuración que no está en el repositorio, como las URLs de los otros sistemas | La lee al arrancar, bajo una ruta que depende del ambiente. Ver [Configuración](/qr-management/configuracion) |

Además, Security Layer guarda los usuarios del portal en Cognito. QR Management MSC usa buckets de S3 para las tarjetas de exhibición y los comprobantes de reversión. Commerce Management los usa para la imagen de cada comercio y la de su QR. Ver [Datos de Security Layer](/security-layer/arquitectura/datos), [Datos de QR Management MSC](/qr-management-msc/arquitectura/datos) y [Datos de Commerce Management](/commerce-management/arquitectura/datos).

## Microservicios documentados

| Microservicio | Qué hace | Ver |
|---|---|---|
| QR Management | Gestiona el QR de cobro de los comercios: inscripción, validación del comercio y sus llaves, sucursales, devoluciones y errores de QR | [QR Management](/qr-management) |
| Key Management | Gestiona las llaves de los comercios en el servicio de llaves: inscripción, consulta, actualización, suspensión, bloqueo y eliminación. También pide sugerencias de llave a los bancos y guarda la aceptación de términos y la trazabilidad | [Key Management](/key-management) |
| Security Layer | Gestiona usuarios, acceso, contraseñas y sesiones; también procesa mensajes de perfil y deshabilitación | [Security Layer](/security-layer) |
| QR Management MSC | Genera códigos QR, guarda su avance, crea URL firmadas para documentos y procesa una cola de generación | [QR Management MSC](/qr-management-msc) |
| SDS Management | Registra usuarios en SDS, les asigna o cambia la contraseña y los autentica, por la API o por colas | [SDS Management](/sds-management) |
| Product Transactions | Consulta en ATH las transacciones de un producto del comercio por rango de fechas y páginas, con los datos del pagador cifrados | [Product Transactions](/product-transactions) |
| Commerce Management | Gestiona el perfil del comercio: registro, actualización, imagen y QR. Valida el nombre del comercio y entrega departamentos, municipios y bancos; también procesa cuatro colas que actualizan el perfil | [Commerce Management](/commerce-management) |
| Account Validation | Valida que una cuenta bancaria exista en CSC o en DALE y responde un token firmado con la cuenta. Cuenta los intentos fallidos y bloquea al comercio al llegar al límite | [Account Validation](/account-validation) |
| Deposit Management | Inscribe en DALE al usuario del portal como persona natural, en tres pasos con códigos OTP. Cuenta los códigos equivocados y bloquea la inscripción al llegar al límite. También consulta usuarios en DALE y si el usuario ya tiene producto | [Deposit Management](/deposit-management) |
| Account Selection | Guarda la cuenta que el comercio elige para cada producto, sitio y medio de pago, y la pasa de `Pendiente` a `Asociada`. Entrega esa cuenta dentro de un token firmado, y en claro la del QR | [Account Selection](/account-selection) |
| Product Management | Guarda, lista y actualiza los productos de cobro de cada comercio, con su modelo, estado y medios de pago. Avisa por correo al comercio cuando un producto queda en un estado configurado, y también actualiza productos desde una cola | [Product Management](/product-management) |
| Product Bond Gateway | Recibe la solicitud de un comercio para vincularse a un producto del modelo Gateway, la valida y la guarda una sola vez por comercio. Después pide el producto, avisa por correo al banco y al comercio y deja un evento de analítica | [Product Bond Gateway](/product-bond-gateway) |
| User Management | Gestiona los perfiles de los usuarios del portal: registra administradores y usuarios, cambia su estado, los elimina y controla su primer ingreso. También consulta los datos de personas naturales en ATH y de personas jurídicas en GOU | [User Management](/user-management) |
| Payment Methods | Devuelve los medios de pago disponibles, con su identificador y su nombre. Lee la lista de Parameter Store en cada consulta y guarda una copia en DynamoDB | [Payment Methods](/payment-methods) |
| Terms Conditions Data Treatment | Entrega la versión vigente de los términos y condiciones y del tratamiento de datos, y guarda en DynamoDB la aceptación de cada comercio con una huella firmada. Deja eventos de analítica de las aceptaciones y de algunos rechazos | [Terms Conditions Data Treatment](/terms-conditions-data-treatment) |
| Notificación Vinculación EKS | Recibe el aviso de que un comercio quedó vinculado a uno o más productos de pago, busca el comercio por el documento de su dueño y publica los datos de la vinculación en un tema SNS. No guarda datos | [Notificación Vinculación EKS](/notificacion-vinculacion) |
| Secure Transactions | Genera y valida en ATH los códigos OTP de una transacción, con el usuario en sesión o con los datos del cliente. Cuenta los códigos equivocados y, al llegar al límite, deja de generar códigos nuevos. También pide retos a ATH | [Secure Transactions](/secure-transactions) |
| OTP Management | Genera y valida en ATH los códigos OTP del portal, por una ruta privada y otra pública. Cuenta los códigos pedidos y los equivocados de cada persona, y la bloquea por un tiempo al llegar al límite | [OTP Management](/otp-management) |
| Legal Matter | Registra que una persona aceptó los términos y condiciones del portal o los del QR. Cifra el documento, guarda cada aceptación en DynamoDB y, en los del portal, deja un evento de analítica | [Legal Matter](/legal-matter) |
| Scheduler | Revisa a los usuarios del portal con un horario fijo. Marca como inactivos o bloqueados a los que llevan muchos días sin entrar, y como vencidas las contraseñas que no se cambian. Avisa de cada bloqueo por una cola y deja eventos de analítica | [Scheduler](/scheduler) |
| Notificaciones EKS | Envía los avisos del portal, como la bienvenida, un cambio de contraseña o un QR listo, a un gateway externo. Lee cada pedido de una cola, arma el aviso según su tipo y lo reintenta si falla. No guarda los avisos | [Notificaciones EKS](/notificaciones-eks) |

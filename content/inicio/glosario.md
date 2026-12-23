---
title: Glosario
summary: Los términos de negocio, técnicos y de sistemas externos que usa la documentación, en lenguaje simple.
---
# Glosario

Los términos que usa la documentación, en orden alfabético y explicados en lenguaje simple. "Dónde aparece" enlaza a una página que lo usa.

| Término | Qué significa | Dónde aparece |
|---|---|---|
| Adaptador | Pieza del código que conecta el servicio con algo de afuera, como un servicio externo o una tabla de DynamoDB. Cumple lo que pide un puerto | [Visión general](/qr-management/arquitectura) |
| Alcance | Parte del comercio que cubre un usuario: todo el comercio, una ciudad o una sucursal. User Management lo asigna según el rol | [Registrar usuario](/user-management/api/registro/registrar-usuario#alcance-según-el-rol) |
| Alias | Nombre de usuario de una persona en el portal. User Management lo arma con la inicial del nombre, el primer apellido y cuatro dígitos del documento | [Registrar usuario](/user-management/api/registro/registrar-usuario#contraseña-inicial-y-alias) |
| API REST | Forma de ofrecer funciones por internet: cada función tiene su dirección (ruta) y su método, como `GET` o `POST`, y los datos van y vuelven en JSON | [Introducción a la API](/qr-management/api) |
| AppSync | Servicio de AWS al que QR Management avisa el estado de cada paso de la inscripción y de la devolución del QR | [Integraciones](/qr-management/arquitectura/integraciones) |
| Arquitectura hexagonal | Forma de ordenar el código que deja las reglas del negocio en el centro, sin que sepan nada de HTTP, bases de datos ni colas. También se llama de puertos y adaptadores | [Visión general](/qr-management/arquitectura) |
| ATH | Sistema externo. QR Management usa tres de sus servicios: consulta de usuario, QR físico y devoluciones. Product Transactions consulta en él las transacciones de un producto, y User Management, los datos de una persona natural | [Con quién se comunica](/qr-management/arquitectura/contexto), [Integraciones](/product-transactions/arquitectura/integraciones) |
| Caché | Copia de datos en un almacén rápido para no pedirlos cada vez. QR Management lee de Redis el perfil del usuario y el del comercio, y no escribe en esas cachés | [Datos](/qr-management/arquitectura/datos) |
| Certificado de cliente | Archivo con las llaves con que un servicio se identifica ante otro al conectarse por HTTPS. SDS Management lo baja de S3 y lo usa en todas sus llamadas a SDS | [Datos](/sds-management/arquitectura/datos) |
| Código DANE | Código oficial de cinco dígitos de un municipio de Colombia; sus dos primeros dígitos son los del departamento. Commerce Management lo usa para consultar una ciudad | [Consultar ciudad](/commerce-management/api/regiones-publicas/consultar-ciudad) |
| Código OTP | Código de un solo uso que un sistema envía al correo o al celular de una persona para comprobar que es suya. En la inscripción de Deposit Management lo envía DALE | [Inscribir persona natural](/deposit-management/api/inscripcion/inscribir-persona-natural) |
| Cognito | Servicio de AWS que guarda los usuarios del portal con sus contraseñas, atributos y grupos. Security Layer valida en él el usuario y la contraseña al iniciar sesión y recibe los tokens del usuario | [Datos](/security-layer/arquitectura/datos) |
| Cola SQS | Fila de mensajes de Amazon SQS: un sistema deja un mensaje y otro lo lee después, sin esperar respuesta | [Integraciones](/qr-management/arquitectura/integraciones) |
| Comercio | Negocio que usa el portal y cobra con un QR. En la API se identifica por su id (`idCommerce` o `commerceId`) | [Qué es el servicio](/qr-management) |
| Comprobante de reversión | Documento PDF de un comercio para el que QR Management MSC crea URL temporales de carga o consulta | [Comprobantes de reversión](/qr-management-msc/api/comprobantes-reversion) |
| Confirmación | Registro de que un comercio aceptó una versión de un texto legal. Terms Conditions Data Treatment guarda una por cada texto aceptado | [Guardar confirmación](/terms-conditions-data-treatment/api/confirmaciones/guardar-confirmacion) |
| Core Comercios | Sistema externo que dice si un comercio existe y si ya está registrado | [Validar comercio en Core Comercios](/qr-management/api/inscripcion-qr/validar-comercio-core-comercios) |
| Core Rieles | Sistema externo en el que QR Management valida el comercio | [Validar comercio en Core Rieles](/qr-management/api/inscripcion-qr/validar-comercio-rieles) |
| CSC | Sistema externo. Account Validation consulta en él las cuentas de un cliente en un banco para saber si la cuenta pedida existe | [Validar cuenta](/account-validation/api/validacion-cuenta/validar-cuenta) |
| Cuenta seleccionada | Cuenta bancaria que un comercio elige para recibir el dinero de un producto. Account Selection la guarda en estado `Pendiente` y la pasa a `Asociada` | [Cuenta seleccionada](/account-selection/api/cuenta-seleccionada) |
| DALE | Sistema externo. Account Validation le pregunta si existe un usuario con el número de la cuenta que se valida | [Validar cuenta](/account-validation/api/validacion-cuenta/validar-cuenta) |
| Datos volátiles | Datos que se guardan en una tabla de DynamoDB con fecha de vencimiento. Payment Methods deja ahí una copia de la lista de medios de pago | [Datos](/payment-methods/arquitectura/datos#tabla-de-datos-volátiles) |
| Devolución | Reverso de un pago con QR que hace el comercio. Llega como un mensaje en una cola, y cada paso deja una fila con un código de estado | [Devolución del QR](/qr-management/procesos/devolucion-qr) |
| DynamoDB | Base de datos de AWS. QR Management guarda en ella cuatro tablas: sucursales, inscripciones, devoluciones y soporte | [Datos](/qr-management/arquitectura/datos) |
| Endpoint | Una dirección de la API a la que se llama con un método HTTP, por ejemplo `POST /v1/qr/validate-keys`. QR Management tiene 17 | [Introducción a la API](/qr-management/api) |
| Evento de analítica | Registro de lo que pasó en una operación, que un servicio deja en una cola de SQS. Product Transactions deja uno por cada consulta de transacciones | [Consultar transacciones por producto](/product-transactions/api/transacciones/consultar-por-producto#mensaje-a-la-cola-de-analítica) |
| Filtro de sesión | Pieza de una librería interna que revisa cada petición antes que el servicio: descifra el token `idtoken` y guarda en la petición el usuario y el comercio | [Filtro de sesión](/product-transactions/api#filtro-de-sesión) |
| GOU | Sistema externo. User Management le pide los datos de una empresa por su banco y su documento | [Consultar persona jurídica](/user-management/api/informacion-persona/consultar-persona-juridica) |
| Handler | Pieza del código que atiende un caso de uso: recibe la petición o el mensaje y pide a los servicios del negocio lo que haga falta. Hay uno por caso de uso | [Visión general](/qr-management/arquitectura) |
| Huella de la confirmación | Texto firmado que resume los datos de una confirmación. Permite comprobar después que no cambiaron | [Guardar confirmación](/terms-conditions-data-treatment/api/confirmaciones/guardar-confirmacion#huella-de-la-confirmación) |
| Índice | Otra forma de buscar en una tabla de DynamoDB, por un dato distinto de su clave. Por ejemplo, `registry-index` busca las filas de una inscripción por el id del comercio | [Inscripción del QR](/qr-management/procesos/inscripcion-qr) |
| Inscripción | Alta del QR de cobro de un comercio. Llega como un mensaje en una cola, y cada paso deja una fila con un código de estado | [Inscripción del QR](/qr-management/procesos/inscripcion-qr) |
| Inscripción en DALE | Registro en DALE del usuario del portal como persona natural. Deposit Management la hace en tres pasos que validan su identidad, su correo y su celular | [Inscripción](/deposit-management/api/inscripcion) |
| Intento fallido | Validación de cuenta que no encontró la cuenta o en la que falló DALE. Account Validation los cuenta por comercio y producto, o por cliente en la validación pública, y al llegar al límite bloquea en ese producto | [Datos](/account-validation/arquitectura/datos) |
| JSON | Formato de texto para enviar datos como pares de nombre y valor. Es el formato de lo que recibe y responde la API | [Introducción a la API](/qr-management/api) |
| JWT | Token firmado que lleva datos dentro y que quien tenga la clave puede comprobar. Account Validation responde uno con el número, el banco y el tipo de la cuenta validada | [Validar cuenta](/account-validation/api/validacion-cuenta/validar-cuenta) |
| KMS | Servicio de AWS que guarda llaves de cifrado. Account Selection lo usa para cifrar el número de cuenta en su tabla | [Datos](/account-selection/arquitectura/datos) |
| Listener | Pieza del código que escucha una cola y procesa cada mensaje que llega | [Procesos asíncronos](/qr-management/procesos) |
| Llaves | Datos que identifican la cuenta de un comercio en un servicio externo de llaves. QR Management le pide el `MerchantID` del comercio y registra una llave para su cuenta. Key Management inscribe, consulta, actualiza, suspende y elimina llaves | [Inscripción del QR (API)](/qr-management/api/inscripcion-qr), [Llaves (Key Management)](/key-management/api/llaves) |
| Medio de pago | Forma en que el cliente paga un producto del comercio: `Efectivo`, `PSE` o `TC`. Un producto puede aceptar varios | [Productos](/product-management/api/productos) |
| Mensaje | Pedido que un sistema deja en una cola para que otro lo procese. Por ejemplo, cada mensaje de la cola de inscripción inicia una inscripción del QR | [Integraciones](/qr-management/arquitectura/integraciones) |
| merchantId | Identificador que asigna un servicio externo. El de una sucursal lo asigna el servicio de registro de sucursales, y con él se consulta o actualiza. El servicio de llaves también devuelve un `MerchantID` del comercio | [Sucursales](/qr-management/api/sucursales) |
| Micronaut | Framework de Java con el que está construido QR Management. Le da el servidor HTTP, la configuración y la lectura de las colas | [Visión general](/qr-management/arquitectura) |
| Modelo agregador | Forma de operar un producto en la que el comercio cobra en uno o más sitios, cada uno con su `siteId`. En Product Management se escribe `Agregador` | [Productos](/product-management/api/productos) |
| Modelo gateway | Forma de operar un producto en la que se registra sin sitio y el sitio se le asigna después. En Product Management se escribe `Gateway` | [Actualizar producto](/product-management/api/productos/actualizar) |
| NIT | Número de identificación tributaria de una empresa en Colombia, con un dígito de verificación al final. Product Bond Gateway lo pide cuando la empresa es persona jurídica (`PJ`) | [Solicitar vinculación](/product-bond-gateway/api/vinculacion/solicitar-vinculacion) |
| Notificación de vinculación | Aviso de que un comercio quedó vinculado a uno o más productos de pago. Notificación Vinculación EKS lo recibe por su API y publica los datos en un tema SNS | [Vinculación](/notificacion-vinculacion/api/vinculacion) |
| Paginación | Forma de entregar una lista larga por partes: quien llama pide una página y cuántos registros quiere en ella | [Consultar transacciones por producto](/product-transactions/api/transacciones/consultar-por-producto) |
| Palabras bloqueadas | Lista de palabras que no puede llevar el nombre de un comercio. Commerce Management la lee de una tabla de DynamoDB y la guarda en Redis | [Validar nombre](/commerce-management/api/nombre-comercio/validar-nombre) |
| Parameter Store | Servicio de AWS del que el servicio lee al arrancar la configuración que no está en el repositorio, bajo una ruta que depende del ambiente | [Configuración](/qr-management/configuracion) |
| Pasarela | Sistema externo que da la cuenta de pago del comercio en la inscripción | [Integraciones](/qr-management/arquitectura/integraciones) |
| Perfil del comercio | Ficha completa de un comercio: nombre, dirección, documento, administrador, imagen y datos del QR. Commerce Management la guarda en DynamoDB, con una copia en Redis | [Perfil del comercio](/commerce-management/api/perfil-comercio) |
| Primer ingreso | Marca del perfil que dice si un usuario ya entró al portal por primera vez. Queda pendiente al registrarlo | [Primer ingreso](/user-management/api/primer-ingreso) |
| Producto | Medio con el que el comercio cobra: la pasarela de pagos, el link de pagos o el QR. Product Transactions consulta las transacciones de uno | [Transacciones](/product-transactions/api/transacciones) |
| Puerto | Lo que el negocio necesita de afuera, escrito como una interfaz del código. Un adaptador lo cumple | [Visión general](/qr-management/arquitectura) |
| QR de cobro | Código QR con el que un comercio cobra. QR Management gestiona su inscripción y sus devoluciones | [Qué es el servicio](/qr-management) |
| Redis | Almacén de datos en memoria, rápido de consultar. QR Management lo usa para la caché del usuario, la de comercios y el bloqueo por intentos | [Datos](/qr-management/arquitectura/datos) |
| Reintento | Repetición automática de una llamada que falló, después de una espera. Notificación Vinculación EKS repite hasta tres veces la búsqueda del comercio | [Notificar vinculación](/notificacion-vinculacion/api/vinculacion/notificar-vinculacion#reintentos-y-respaldo) |
| Reto | Comprobación adicional que ATH genera para una transacción que ya tiene su código OTP. Secure Transactions lo pide con el documento, el celular y el correo del usuario | [Generar reto](/secure-transactions/api/otp-con-sesion/generar-reto) |
| Rol | Tipo de usuario del portal: `SUPERUSER`, `ADMIN_GLOBAL`, `ADMIN_BRANCH` o `SELLER`. Decide el alcance del usuario | [Registrar usuario](/user-management/api/registro/registrar-usuario#alcance-según-el-rol) |
| S3 | Servicio de AWS para guardar archivos. Key Management lee de él el certificado con el que llama a los bancos | [Integraciones](/key-management/arquitectura/integraciones) |
| SDS | Sistema externo de usuarios. SDS Management registra en él a los usuarios, les asigna o cambia la contraseña y los autentica | [Con quién se comunica](/sds-management/arquitectura/contexto) |
| Sitio | Lugar donde un comercio cobra con un producto, identificado por su `siteId`. El modelo agregador lo exige desde el registro | [Productos](/product-management/api/productos) |
| Solicitud de vinculación | Formulario con el que un comercio pide un producto del modelo gateway: producto, banco, medios de pago, actividad, ventas y un contacto adicional. Product Bond Gateway guarda una por comercio | [Vinculación al modelo Gateway](/product-bond-gateway/api/vinculacion) |
| stateCode | Campo de la respuesta de Product Transactions que dice el resultado: `2000` es éxito y los demás, errores, aunque la respuesta sea HTTP 200 | [Cómo responde la API](/product-transactions/api#cómo-responde-la-api) |
| Sucursal | Sede de un comercio, con nombre, dirección, ciudad, cuenta bancaria y administrador propios | [Sucursales](/qr-management/api/sucursales) |
| Tarjeta de exhibición | Documento PDF de un comercio para el que QR Management MSC crea URL temporales de carga o consulta | [Tarjeta de exhibición](/qr-management-msc/api/tarjeta-exhibicion) |
| Tema SNS | Canal de mensajes de Amazon SNS: un sistema publica un mensaje y el tema lo reparte a todos los que estén suscritos | [Integraciones](/notificacion-vinculacion/arquitectura/integraciones#temas-sns) |
| Términos y condiciones | Reglas que un comercio acepta para usar el portal. Terms Conditions Data Treatment entrega su versión vigente y guarda quién la aceptó | [Qué es el servicio](/terms-conditions-data-treatment) |
| Tipo de persona | Si el comercio es de una persona natural (`PN`) o jurídica (`PJ`). Commerce Management lo usa para elegir la lista de bancos | [Listar bancos](/commerce-management/api/comercio/listar-bancos) |
| Token | Texto que un servicio entrega para autorizar llamadas durante un tiempo. SDS Management pide uno, lo guarda mientras no vence y lo envía en cada llamada a SDS | [Integraciones](/sds-management/arquitectura/integraciones) |
| Transacción | Pago que recibió un comercio por uno de sus productos. Product Transactions las consulta en ATH | [Transacciones](/product-transactions/api/transacciones) |
| Tratamiento de datos | Texto legal sobre el uso de los datos personales, que el comercio acepta además de los términos y condiciones. Terms Conditions Data Treatment entrega su versión vigente | [Qué es el servicio](/terms-conditions-data-treatment) |
| URL firmada | Dirección temporal de S3 que deja cargar o descargar un archivo sin credenciales de AWS, hasta que vence | [Tarjeta de exhibición](/qr-management-msc/api/tarjeta-exhibicion) |
| Usuario Aval | Persona que se busca por su banco y su documento en un servicio de ATH | [Usuario Aval](/qr-management/api/usuario-aval) |

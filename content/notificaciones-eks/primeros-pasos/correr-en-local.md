---
title: Correr en local
summary: Qué hace falta para levantar Notificaciones EKS en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar Notificaciones EKS en un equipo de desarrollo hacen falta Java 11, tres librerías internas del equipo y algunos valores de configuración. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas. Además, para enviar notificaciones necesita la configuración que está en AWS.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [build.gradle · 109-112](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L109-L112), [gradle.properties · 2](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/gradle.properties#L2) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/gradle/wrapper/gradle-wrapper.properties#L3) |
| Librerías internas | Compilar: el código usa tres librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 18-20](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L18-L20), [build.gradle · 48-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L48-L54) |
| Acceso a AWS | Solo para que el proceso trabaje: leer Parameter Store, bajar certificados de S3, leer y escribir la cola y usar dos tablas de DynamoDB | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/bootstrap.yml#L4-L13), [SslConfig.java · 40-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/SslConfig.java#L40-L44), [SqsClientFactory.java · 33-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/SqsClientFactory.java#L33-L44), [TemplateDynamoMapperBuilder.java · 43-53](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/TemplateDynamoMapperBuilder.java#L43-L53) |
| Acceso al gateway de notificaciones y a ATH | Solo para que el proceso trabaje: enviar la notificación y pedir el token | [NotificationConsumerHttp.java · 44-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L44-L49), [AthTokenManager.java · 18-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L18-L28) |

Si el equipo tiene otra versión de Java por defecto, `JAVA_HOME` debe apuntar a un JDK 11 antes de usar `gradlew`.

> **Por validar.** Cómo se llega al gateway de notificaciones y a ATH desde un equipo local (VPN, túnel u otro acceso de red).

## Librerías internas

`build.gradle` pide tres librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.28` | `RSADecryptionService`, que descifra la contraseña de la notificación `refEnvioPJAvalpay`. También trae un filtro que revisa cada petición HTTP | [build.gradle · 48-50](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L48-L50), [AvalPayCatalogueStrategy.java · 19-33](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/AvalPayCatalogueStrategy.java#L19-L33) |
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.0.0-1` | `Util`, que pide y guarda el token de ATH | [build.gradle · 53](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L53), [AthTokenManager.java · 18-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L18-L28) |
| `com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.7-0` | Las anotaciones `@TraceLogging` y `@OutboundTrace` | [build.gradle · 54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L54), [NotificationDataHandler.java · 39](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L39), [NotificationConsumerHttp.java · 51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L51) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 18-20](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L18-L20)

1. **Copiar los `.jar`** de las librerías desde otro repositorio del equipo, como indica [De dónde se copian los .jar](#de-dónde-se-copian-los-jar). Si no tienes esos repositorios preparados, busca los mismos archivos en `Librerias.7z`, en el SharePoint del Portal GOU, en la carpeta [Documentos compartidos › General › EPD - AvalPay(GOU) › Backend › Fuentes](https://periferiaitgroup.sharepoint.com/sites/PortalGOU/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FPortalGOU%2FDocumentos%20compartidos%2FGeneral%2FEPD%20%2D%20AvalPay%28GOU%29%2FBackend%2FFuentes&sortField=Created&isAscending=false&viewid=a15b782f%2De99a%2D4146%2D951f%2D95daa5c20793&sharingv2=true&fromShare=true&at=9&CID=bfb83293%2Dca30%2D4d9a%2D9d27%2D0703a462d27d&FolderCTID=0x012000D813D0A17C6B494DBC249956AC7A41B1&pageCorrelationId=afb70ea2%2Df025%2Db000%2Dc29b%2De1b686ae873d&timeStamp=1778597912163&share=cgo9UwlvxgE5R5MT1vISD6nREgUDukZBvfwxP%2Di8K7BI5pugpQ). Hay que descomprimirlo.
2. **Crear la carpeta `librerias/`** en la raíz del proyecto, junto a `build.gradle`, y poner ahí los `.jar`.
3. **Comentar en `build.gradle` las dependencias remotas** de esas tres librerías.
4. **Agregar las dependencias a los `.jar` locales**: un repositorio `flatDir` que apunta a `librerias/` y una línea `implementation name: '<archivo sin .jar>', ext: 'jar'` por cada `.jar`.

**Estructura · cambio en build.gradle**

```groovy
repositories {
    mavenCentral()
    flatDir {
        dirs 'librerias'
    }
}

dependencies {
    // ...
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.28"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    //implementation 'com.avaldigitallabs.lib:dale-pasarela-commons:1.0.0-1'
    //implementation 'com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.7-0'
    // ...

    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.28', ext: 'jar'
    implementation name: 'dale-pasarela-commons-1.1.0-6', ext: 'jar'
    implementation name: 'dale-pasarela-application-log-1.0.7-0', ext: 'jar'
}
```

`build.gradle` pide `dale-pasarela-commons` 1.0.0-1, que no está en la carpeta `librerias/` de ningún repositorio. Se usa la 1.1.0-6, que trae las clases que importa el código: `Util`, `Token`, `TokenException` y `AwsConfiguration`. [AthTokenManager.java · 8-10](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L8-L10), [SqsConfiguration.java · 11](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/SqsConfiguration.java#L11)

> **Advertencia.** No uses `dale-pasarela-commons` 1.2.0, aunque es más reciente: no trae la clase `Util` y el proyecto no compila con ella. [AthTokenManager.java · 22](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L22)

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/.gitignore#L150)

### De dónde se copian los .jar

El repositorio no trae la carpeta `librerias/`. Estos son los archivos que hay que copiar y los repositorios que ya los tienen en la suya, en un equipo preparado para correr en local:

| Archivo | Se copia de `librerias/` de |
|---|---|
| `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar` | `EPD-PORTAL-COMERCIO-QR-BACK-qr-management` o `EPD-PORTAL-COMERCIO-QR-BACK-otp-management` |
| `dale-pasarela-commons-1.1.0-6.jar` | `EPD-PORTAL-COMERCIO-QR-BACK-qr-management` o `EPD-PORTAL-COMERCIO-QR-BACK-otp-management` |
| `dale-pasarela-application-log-1.0.7-0.jar` | `EPD-PORTAL-COMERCIO-QR-BACK-qr-management` o `EPD-PORTAL-COMERCIO-QR-BACK-otp-management` |

## Configuración mínima

Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md). Hay dos formas de arrancar:

- **Sin AWS, con la cola apagada.** El servicio arranca y responde `GET /health`, pero no procesa mensajes. Es la forma segura de probar en local.
- **Con AWS, con la cola encendida.** El servicio lee la cola y envía notificaciones de verdad.

### Sin AWS

| Variable | Para qué | Qué pasa si falta |
|---|---|---|
| `MICRONAUT_JMS_SQS_ENABLED=false` | Apaga el listener y el cliente de SQS. Micronaut la convierte en `micronaut.jms.sqs.enabled` | El servicio crea el listener y se cierra con `Could not resolve placeholder`, porque le faltan las propiedades del gateway |
| `CIPHER_AES_SECRET_KEY` y `CIPHER_AES_TRANSFORMATION` | Las pide el filtro de la librería de cifrado en cada petición HTTP | Arranca, pero `GET /health` no responde. Sale `Property doesn't exist` en el log |

Los tres casos se comprobaron arrancando el servicio. [NotificationListener.java · 35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L35), [SqsClientFactory.java · 28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/SqsClientFactory.java#L28), [JmsNotificationProducer.java · 25](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/JmsNotificationProducer.java#L25), `SessionFilter.class` y `AESDecryptionService.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`

### Con AWS

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/bootstrap.yml#L13)
- **Credenciales y región de AWS**, en `AWS_REGION` o en el perfil de AWS. Las credenciales necesitan permiso para leer y descifrar los parámetros y bajar los certificados de S3. También, para leer y escribir la cola, leer la tabla de plantillas y leer y escribir la tabla del token.
- **Las propiedades que no están en el repositorio.** Con la cola encendida, el servicio no arranca si falta alguna de las del gateway, el certificado o el cifrado RSA. Están en [Propiedades](../configuracion/propiedades.md).

Con la cola encendida, el servicio crea al arrancar el cliente HTTP del gateway. Para eso baja un certificado de S3 y lo guarda como `notification.jks` en el directorio de trabajo. Si el archivo ya existe, no lo vuelve a bajar. [HttpClientNotificationConfiguration.java · 44-50](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/HttpClientNotificationConfiguration.java#L44-L50), [HttpClientConfigEnum.java · 19-21](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/HttpClientConfigEnum.java#L19-L21)

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

> **Importante.** Con la cola encendida y permisos reales, el servicio en local compite por los mensajes del ambiente al que apunta. Cada mensaje que lee se envía al gateway de ese ambiente, y ya no lo procesa otra instancia. [NotificationListener.java · 45-51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L45-L51), [application.yml · 20-24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L20-L24)

## Arrancar y comprobar

El plugin `io.micronaut.application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README describe otro proyecto de ejemplo; solo sirven sus comandos para construir (`./gradlew clean build`) y probar (`./gradlew clean test`). [build.gradle · 3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L3), [build.gradle · 9-11](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L9-L11), [README.md · 1-36](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/README.md#L1-L36)

Los comandos de abajo arrancan sin AWS. Los dos valores de cifrado son de prueba: alcanzan para que `GET /health` responda, pero no sirven para descifrar nada.

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `dale-pagos-notification-backend.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.dale.infraestructure.configuration.Application` (`mainClass` de `build.gradle`) [build.gradle · 10](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L10) |
| Directorio de trabajo | La raíz del repositorio. Con la cola encendida, ahí queda `notification.jks` |
| Variables de entorno | Las del bloque de abajo |

**Estructura · variables de entorno en IntelliJ**

```text
MICRONAUT_JMS_SQS_ENABLED=false;CIPHER_AES_SECRET_KEY=prueba;CIPHER_AES_TRANSFORMATION=AES
```

Para trabajar con AWS se reemplazan por `MICRONAUT_ENVIRONMENTS=ec2;DALE_ENVIRONMENT=<ambiente>;AWS_REGION=<región>`, como explica [Con AWS](#con-aws).

Al ejecutar debe responder `GET /health`, igual que desde la terminal.

**Linux o macOS (bash)**

```bash
export JAVA_HOME=<ruta del JDK 11>
export MICRONAUT_JMS_SQS_ENABLED=false
export CIPHER_AES_SECRET_KEY=prueba
export CIPHER_AES_TRANSFORMATION=AES
./gradlew run
```

**Windows (PowerShell)**

```powershell
$env:JAVA_HOME="<ruta del JDK 11>"
$env:MICRONAUT_JMS_SQS_ENABLED="false"
$env:CIPHER_AES_SECRET_KEY="prueba"
$env:CIPHER_AES_TRANSFORMATION="AES"
.\gradlew.bat run
```

El servicio escucha en el puerto 8080, que fija `application.yml`. Si está ocupado, se cambia con `MICRONAUT_SERVER_PORT`. [application.yml · 4-5](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L4-L5)

Para comprobar que respondió, pide `GET /health` a ese puerto: responde HTTP 200 con `{"status":"UP"}`. El endpoint existe porque el proyecto incluye `micronaut-management`, que lo activa por defecto. [build.gradle · 59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L59)

Las pruebas no necesitan AWS: su `bootstrap.yml` apaga Parameter Store y su configuración apaga la cola. Se corren con `./gradlew test` y solo necesitan las librerías internas. [bootstrap.yml (test) · 4-12](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/test/resources/bootstrap.yml#L4-L12), [application-test.yml (test) · 7-9](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/test/resources/application-test.yml#L7-L9)

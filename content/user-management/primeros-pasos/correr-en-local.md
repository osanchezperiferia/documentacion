---
title: Correr en local
summary: Qué hace falta para levantar User Management en un equipo de desarrollo, cómo preparar las librerías internas y qué impide hoy compilarlo.
---
# Correr en local

Para levantar User Management en un equipo de desarrollo hacen falta Java 11, unas librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas. Además, al arrancar pide su configuración a AWS.

Hoy hay un bloqueo: con las librerías disponibles el proyecto no compila, porque el código usa un método que ninguna versión conocida de `dale-pasarela-commons` tiene. Ver [Librerías internas](#librerías-internas).

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 9](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/gradle.properties#L9), [build.gradle · 150-153](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L150-L153) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, usar la tabla de usuarios de DynamoDB, bajar de S3 los dos certificados y escribir en dos colas de SQS | [bootstrap.yml · 4-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/bootstrap.yml#L4-L14), [SslConfig.java · 23-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/httpclient/SslConfig.java#L23-L32), [SqsConfiguration.java · 20-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/aws/queue/SqsConfiguration.java#L20-L24) |
| Acceso a Redis | Leer y sumar los intentos fallidos. Solo lo necesita [Consultar persona natural](../api/informacion-persona/consultar-persona-natural.md) | [UserRedis.java · 20-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L20-L61) |
| Acceso a los servicios externos | Registrar usuarios y consultar personas. Las URLs salen de Parameter Store. Ver [Integraciones](../arquitectura/integraciones.md) | [SDSSignUpApi.java · 9](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/SDSSignUpApi.java#L9), [Parameters.java · 32-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/parameter/Parameters.java#L32-L36) |
| Librerías internas | Compilar: el código usa cuatro librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L18-L20), [build.gradle · 34-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L34-L46) |

## Librerías internas

`build.gradle` pide estas cuatro librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.7-0` | Las anotaciones `@InboundTrace`, `@OutboundTrace` y `@TraceLogging`, que escriben en el log la entrada y la salida de los métodos. Se agrega con `inpath`, que es como el plugin de AspectJ la teje en el código | [build.gradle · 7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L7), [build.gradle · 34-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L34-L37), [SignUpController.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L32) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.28` | Cifrar y descifrar con RSA y AES, y el [filtro de sesión](../api/index.md#filtro-de-sesión) | [build.gradle · 38-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L38-L40), [RSADecryptionLibrary.java · 13-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L13-L18), [RSAEncryptionLibrary.java · 14-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L14-L20), [NaturalPersonHandler.java · 14-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L14-L15) |
| `com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.15` | `ConnectionDynamodb`, que crea el cliente de DynamoDB. El código no nombra esta librería: Micronaut toma el cliente de ella | [build.gradle · 42-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L42-L44), [UserProfileDynamoRepository.java · 23-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L23-L27) |
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-9` | `Util`, que pide los tokens de ATH y de GOU | [build.gradle · 46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L46), [AthTokenManager.java · 15-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/lib/token/AthTokenManager.java#L15-L35) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L18-L20)

1. **Conseguir los `.jar`** de las cuatro librerías: vienen en el archivo `Librerias.7z`, en el SharePoint del Portal GOU, en la carpeta [Documentos compartidos › General › EPD - AvalPay(GOU) › Backend › Fuentes](https://periferiaitgroup.sharepoint.com/sites/PortalGOU/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FPortalGOU%2FDocumentos%20compartidos%2FGeneral%2FEPD%20%2D%20AvalPay%28GOU%29%2FBackend%2FFuentes&sortField=Created&isAscending=false&viewid=a15b782f%2De99a%2D4146%2D951f%2D95daa5c20793&sharingv2=true&fromShare=true&at=9&CID=bfb83293%2Dca30%2D4d9a%2D9d27%2D0703a462d27d&FolderCTID=0x012000D813D0A17C6B494DBC249956AC7A41B1&pageCorrelationId=afb70ea2%2Df025%2Db000%2Dc29b%2De1b686ae873d&timeStamp=1778597912163&share=cgo9UwlvxgE5R5MT1vISD6nREgUDukZBvfwxP%2Di8K7BI5pugpQ). Hay que descomprimirlo.
2. **Crear la carpeta `librerias/`** en la raíz del proyecto, junto a `build.gradle`, y poner ahí los `.jar`.
3. **Comentar en `build.gradle` las dependencias remotas** de esas librerías: la de `inpath` y las tres de `implementation`.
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
    /*inpath("com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.7-0"){
        exclude group: 'org.slf4j', module: 'slf4j-api'
        exclude group: 'org.slf4j', module: 'slf4j-simple'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.28"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.15"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    //implementation 'com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-9'
    // ...

    implementation name: 'dale-pasarela-application-log-1.0.7-0', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.28', ext: 'jar'
    implementation name: 'dale-portal-lib-redis-utilities-3.6.0-0.15', ext: 'jar'
    implementation name: 'dale-pasarela-commons-1.1.0-6', ext: 'jar'
}
```

Se usa la versión que indica `build.gradle`; si ese `.jar` no está disponible, la más reciente de esa librería. Hoy difiere una: `dale-pasarela-commons`. `build.gradle` pide 1.1.0-9, que no está. Se usa 1.1.0-6, la más reciente que trae la clase `Util`; la 1.2.0 no la trae.

Además, `dale-pasarela-application-log` deja de ir por `inpath` y va como `implementation`: AspectJ no la teje, y en local no salen en el log las líneas de las anotaciones de traza.

Con el cambio de `build.gradle`, `./gradlew compileJava` con Java 11 falla con un solo error: `AthTokenManager.java:31` llama a `Util.gouTokenResponse(String)`, y ese método no existe. Se buscó en `dale-pasarela-commons` 1.1.0-5, 1.1.0-6 y 1.2.0. [AthTokenManager.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/lib/token/AthTokenManager.java#L28-L35)

> **Importante.** Ningún `.jar` disponible de `dale-pasarela-commons` trae `Util.gouTokenResponse(String)`. Mientras no haya uno con ese método, el proyecto no compila ni arranca en local.

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/.gitignore#L150)

## Configuración mínima

Lo que el servicio necesita al arrancar en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS` o con la propiedad de sistema `micronaut.environments`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/bootstrap.yml#L14)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, leer y escribir la tabla de usuarios, leer los certificados de S3 y escribir en las dos colas. La librería `dale-pasarela-commons` guarda además el token de ATH en la tabla de datos volátiles, `dale-volatile_data`, en la región `us-east-2`.
- **Región de AWS**: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). Los clientes de Parameter Store y de S3 la toman de la cadena estándar del AWS SDK v2. DynamoDB y SQS usan `aws.dynamodb.region`. [SqsConfiguration.java · 16-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/aws/queue/SqsConfiguration.java#L16-L24)
- **Certificados `avc.jks` y `gou.jks`**: se copian de S3 al directorio de trabajo y se abren con `certificate.password`. Si un archivo ya existe en ese directorio, no se vuelve a descargar. [BaseHttpClientConfiguration.java · 47-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/httpclient/BaseHttpClientConfiguration.java#L47-L66), [SslConstant.java · 14-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/constant/SslConstant.java#L14-L18)

La tabla `dale-volatile_data` y su región se comprobaron en los `.class` de `dale-pasarela-commons-1.1.0-6.jar`.

> **Por validar.** Cómo se llega a Redis y a los servicios externos desde un equipo local (VPN, túnel u otro acceso de red).

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README describe otro proyecto, así que sus pasos no sirven aquí. [build.gradle · 8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L8), [build.gradle · 11-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L11-L13), [README.md · 1-7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/README.md#L1-L7)

Los pasos de esta sección quedan bloqueados mientras el proyecto no compile. Ver el aviso de [Librerías internas](#librerías-internas).

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `user-management.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.commerceportal.ms.Application` (`mainClass` de `build.gradle`) [build.gradle · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L12) |
| Directorio de trabajo | La raíz del repositorio. Ahí quedan `avc.jks` y `gou.jks` |
| Variables de entorno | Las del bloque de abajo |

**Estructura · variables de entorno en IntelliJ**

```text
MICRONAUT_ENVIRONMENTS=ec2
```

Si hace falta, se agregan en el mismo campo `DALE_ENVIRONMENT=<ambiente>` y `AWS_REGION=<región>`, separadas por punto y coma, en los mismos casos que explica [Configuración mínima](#configuración-mínima).

Al ejecutar debe responder `GET /health`, igual que desde la terminal.

**Linux o macOS (bash)**

```bash
export MICRONAUT_ENVIRONMENTS=ec2
export DALE_ENVIRONMENT=<ambiente>
./gradlew run
```

**Windows (PowerShell)**

```powershell
$env:MICRONAUT_ENVIRONMENTS="ec2"
$env:DALE_ENVIRONMENT="<ambiente>"
.\gradlew.bat run
```

El servicio escucha en el puerto 8080, el de Micronaut, porque `application.yml` deja comentado el puerto. Si está ocupado, se cambia con `MICRONAUT_SERVER_PORT`. [application.yml · 4-5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/application.yml#L4-L5)

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 cuando el servicio está arriba. El endpoint existe porque el proyecto incluye `micronaut-management`, que lo activa por defecto. La línea `micronaut.endpoints.health.enabled` de `application.yml` no cambia nada: ver [Inconsistencias](../configuracion/inconsistencias.md). [build.gradle · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L56)

Las pruebas no necesitan Parameter Store: su `bootstrap.yml` lo apaga. [bootstrap.yml (test) · 4-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/test/resources/bootstrap.yml#L4-L8)

> **Importante.** Un registro hecho en local crea al usuario en los servicios reales del ambiente al que apunta, guarda su perfil y pide el envío de un correo. Si falla a mitad de camino, lo creado no se deshace. Ver [Registro de usuarios](../api/registro/index.md).

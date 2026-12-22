---
title: Correr en local
summary: Qué hace falta para levantar Account Validation en un equipo de desarrollo, cómo preparar las librerías internas y qué impide hoy compilarlo.
---
# Correr en local

Para levantar Account Validation en un equipo de desarrollo hacen falta Java 11, unas librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas. Además, al arrancar pide su configuración a AWS.

Hoy hay un bloqueo: con las librerías disponibles el proyecto no compila, porque el código usa un método que ninguna versión conocida de la librería `dale-pasarela-commons` tiene. Ver [Librerías internas](#librerías-internas).

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/gradle.properties#L11), [build.gradle · 151-154](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L151-L154) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, leer y escribir la tabla de intentos de DynamoDB y bajar de S3 los certificados de los clientes HTTP | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/bootstrap.yml#L6-L13), [ValidationRulesService.java · 23-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L23-L37), [SslConfig.java · 37-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SslConfig.java#L37-L47) |
| Acceso a Redis | Leer los datos del usuario. Solo lo necesita [Validar cuenta](../api/validacion-cuenta/validar-cuenta.md); el servicio arranca sin él | [UserCacheImpl.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/portal/redis/usercache/impl/UserCacheImpl.java#L31-L39) |
| Acceso a CSC y a DALE | Validar la cuenta. Las URLs salen de Parameter Store | [ConsumesModelFactory.java · 45-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L45-L48), [ValidateAccountService.java · 100-105](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L100-L105) |
| Librerías internas | Compilar: el código usa cinco librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L20-L22), [build.gradle · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L39-L42), [build.gradle · 74-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L74-L84) |

Ninguna pieza se conecta a Redis, a DynamoDB ni a S3 al arrancar. Las clases que los usan son `@Singleton` sin `@Context`: Micronaut las crea la primera vez que una petición las necesita. Las únicas que se crean al arrancar son `IntegrationTimeoutProperties` y, en la librería de cifrado, `SessionFilterConfiguration`. [IntegrationTimeoutProperties.java · 9-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/IntegrationTimeoutProperties.java#L9-L12), [UserCacheImpl.java · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/portal/redis/usercache/impl/UserCacheImpl.java#L21-L23), [SslConfig.java · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SslConfig.java#L18-L20)

## Librerías internas

`build.gradle` pide estas cinco librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.4-0` | Las anotaciones `@InboundTrace`, `@OutboundTrace` y `@TraceLogging`, que escriben en el log la entrada y la salida de los métodos. Se agrega con `inpath`, que es como el plugin de AspectJ la teje en el código | [build.gradle · 7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L7), [build.gradle · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L39-L42), [ValidateAccountController.java · 80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L80) |
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-5-2` | `RetryService`, que lee y guarda los intentos en DynamoDB; `JwtManger`, que firma el token de la respuesta; y `Util`, que pide los tokens de CSC y de DALE | [build.gradle · 74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L74), [gradle.properties · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/gradle.properties#L15), [Application.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L22), [ResponseTokenService.java · 37-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ResponseTokenService.java#L37-L38), [TokenUtil.java · 29-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L29-L57) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.25` | El filtro de sesión, que descifra `idtoken`; `SessionBean`, que da el comercio del token; y `SHA256EncryptionService`, que calcula el id del comercio en la validación pública | [build.gradle · 75-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L75-L77), [gradle.properties · 17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/gradle.properties#L17), [ValidateRetriesService.java · 95-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L95-L102), [SHA256EncryptionLibrary.java · 16-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/SHA256EncryptionLibrary.java#L16-L26) |
| `com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.13` | `UserDataService`, que lee de Redis los datos del usuario | [build.gradle · 78-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L78-L81), [gradle.properties · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/gradle.properties#L16), [UserCacheImpl.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/portal/redis/usercache/impl/UserCacheImpl.java#L31-L39) |
| `com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.0.0-0.3` | `AnalyticMessageService`. Solo la usa un adaptador que ninguna pieza llama. Ver [Inconsistencias](../configuracion/inconsistencias.md) | [build.gradle · 82-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L82-L84), [gradle.properties · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/gradle.properties#L18), [AnalyticsEventAdapter.java · 26-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAdapter.java#L26-L36) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L20-L22)

1. **Conseguir los `.jar`** de las cinco librerías: vienen en el archivo `Librerias.7z`, en el SharePoint del Portal GOU, en la carpeta [Documentos compartidos › General › EPD - AvalPay(GOU) › Backend › Fuentes](https://periferiaitgroup.sharepoint.com/sites/PortalGOU/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FPortalGOU%2FDocumentos%20compartidos%2FGeneral%2FEPD%20%2D%20AvalPay%28GOU%29%2FBackend%2FFuentes&sortField=Created&isAscending=false&viewid=a15b782f%2De99a%2D4146%2D951f%2D95daa5c20793&sharingv2=true&fromShare=true&at=9&CID=bfb83293%2Dca30%2D4d9a%2D9d27%2D0703a462d27d&FolderCTID=0x012000D813D0A17C6B494DBC249956AC7A41B1&pageCorrelationId=afb70ea2%2Df025%2Db000%2Dc29b%2De1b686ae873d&timeStamp=1778597912163&share=cgo9UwlvxgE5R5MT1vISD6nREgUDukZBvfwxP%2Di8K7BI5pugpQ). Hay que descomprimirlo.
2. **Crear la carpeta `librerias/`** en la raíz del proyecto, junto a `build.gradle`, y poner ahí los `.jar`.
3. **Comentar en `build.gradle` las dependencias remotas** de esas librerías: la de `inpath` y las cuatro de `implementation`.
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
    /*inpath("com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.4-0"){
        exclude group: 'org.slf4j', module: 'slf4j-api'
        exclude group: 'org.slf4j', module: 'slf4j-simple'
    }*/
    // ...
    //implementation("com.avaldigitallabs.lib:dale-pasarela-commons:${dalePasarelaCommonsLib}")
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:${dalePortalLibEncryption}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:${dalePortalLibRedisUtilitiesVersion}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
        exclude group: 'com.avaldigitallabs.lib', module: 'dale-portal-lib-encryption-utilities'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:${dalePortalLibAnalyticsQueuerVersion}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    // ...

    implementation name: 'dale-pasarela-application-log-1.0.4-0', ext: 'jar'
    implementation name: 'dale-pasarela-commons-1.1.0-6', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.25', ext: 'jar'
    implementation name: 'dale-portal-lib-redis-utilities-3.6.0-0.18', ext: 'jar'
    implementation name: 'dale-portal-lib-analytics-queuer-3.0.0-0.3', ext: 'jar'
}
```

Se usa la versión que indica `build.gradle`; si ese `.jar` no está disponible, la más reciente de esa librería. Hoy difieren dos:

- `dale-pasarela-commons`: `gradle.properties` pide 1.1.0-5-2, que no está. Se usa 1.1.0-6, la más reciente que trae la clase `Util`; la 1.2.0 no la trae.
- `dale-portal-lib-redis-utilities`: `gradle.properties` pide 3.6.0-0.13, que no está. Se usa 3.6.0-0.18.

Además, `dale-pasarela-application-log` deja de ir por `inpath` y va como `implementation`: AspectJ no la teje, y en local no salen en el log las líneas de las anotaciones de traza.

Con ese cambio, `./gradlew compileJava` con Java 11 falla con un solo error: `TokenUtil.java:51` llama a `Util.daleFinalVersionTokenResponse`, y ese método no existe. Se buscó en `dale-pasarela-commons` 1.1.0-5, 1.1.0-6 y 1.2.0. [TokenUtil.java · 47-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L47-L57)

> **Importante.** Ningún `.jar` disponible de `dale-pasarela-commons` trae `Util.daleFinalVersionTokenResponse(String, Map)`. `gradle.properties` pide la versión 1.1.0-5-2, que no está en `Librerias.7z`. Mientras no haya un `.jar` con ese método, el proyecto no compila ni arranca en local. Ver [Inconsistencias](../configuracion/inconsistencias.md).

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/.gitignore#L150)

## Configuración mínima

Lo que el servicio necesita al arrancar en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS` o con la propiedad de sistema `micronaut.environments`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, leer y escribir las tablas `dale-process_retries` y `dale-volatile_data` y leer los certificados de S3. Las tablas y los parámetros que lee `dale-pasarela-commons` van a la región `us-east-2`, fija en esa librería. Comprobado en `AwsConfiguration.class` de `dale-pasarela-commons-1.1.0-6.jar`.
- **Región de AWS** para Parameter Store: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). El cliente de Parameter Store toma la región de la cadena de micronaut-aws-sdk-v2: primero la propiedad `aws.region` de Micronaut y después la cadena estándar del SDK.
- **Redis no hace falta para arrancar.** Sí lo necesita [Validar cuenta](../api/validacion-cuenta/validar-cuenta.md), con las propiedades `aws.redis.primary-endpoint` y `aws.redis.port`, que llegan de Parameter Store.
- **Propiedades de cifrado**, también de Parameter Store: `cipher.aes.secret-key`, `cipher.aes.transformation`, `cipher.rsa.private-key` y `cipher.rsa.transformation`. Las dos de RSA son obligatorias aunque el servicio no descifre con RSA. Ver [Seguridad y cifrado](../configuracion/propiedades.md#seguridad-y-cifrado).

Los clientes de CSC y de DALE copian su certificado de S3 a los archivos `csc.jks` y `dale.jks` del directorio de trabajo. Si el archivo ya existe, no lo vuelven a bajar: un archivo viejo en la raíz del repositorio se usa tal cual. [HttpClientCscConfiguration.java · 76-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/HttpClientCscConfiguration.java#L76-L96), [UtilConstant.java · 17-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/constant/UtilConstant.java#L17-L22)

> **Por validar.** Cómo se llega a Redis, a CSC y a DALE desde un equipo local (VPN, túnel u otro acceso de red).

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README no explica cómo construir ni arrancar: solo enlaza la documentación de Micronaut. [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L5), [build.gradle · 13-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L13-L15), [README.md · 1-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/README.md#L1-L28)

Los pasos de esta sección quedan bloqueados mientras el proyecto no compile. Ver el aviso de [Librerías internas](#librerías-internas).

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `account-validate.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.ms.infrastructure.configuration.Application` (`mainClassName` de `build.gradle`) [build.gradle · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L14) |
| Directorio de trabajo | La raíz del repositorio. Ahí quedan `csc.jks` y `dale.jks` |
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

El servicio escucha en el puerto 8080, el de Micronaut, porque ningún archivo de `src/` lo cambia. Si el puerto está ocupado, se cambia con `MICRONAUT_SERVER_PORT`.

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 cuando el servicio está arriba. El endpoint existe porque el proyecto incluye `micronaut-management`, que lo activa por defecto. La línea `micronaut.endpoints.health.enabled` de `application.yml` no cambia nada: ver [Inconsistencias](../configuracion/inconsistencias.md). [build.gradle · 57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L57)

Las pruebas no necesitan Parameter Store: su `bootstrap.yml` lo apaga. [bootstrap.yml (test) · 4-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/test/resources/bootstrap.yml#L4-L13)

> **Importante.** Una validación fallida hecha en local suma un intento en la tabla real de intentos del ambiente al que apunta. Con suficientes fallos, bloquea al comercio en ese producto. Ver [Tabla de intentos](../arquitectura/datos.md#tabla-de-intentos).

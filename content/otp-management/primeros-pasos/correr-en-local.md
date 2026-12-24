---
title: Correr en local
summary: Qué hace falta para levantar OTP Management en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar OTP Management en un equipo de desarrollo hacen falta Java 11, unas librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas. Además, al trabajar necesita la configuración que está en AWS.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/gradle.properties#L9), [build.gradle · 178-181](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L178-L181) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, leer y escribir cuatro tablas de DynamoDB y bajar certificados de S3 | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/bootstrap.yml#L6-L13), [AwsConfiguration.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/AwsConfiguration.java#L29-L40), [SslConfig.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/SslConfig.java#L20-L24) |
| Acceso a ATH | Generar y validar los códigos. Las URLs salen de Parameter Store | [OtpParameterStore.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/parameter/OtpParameterStore.java#L57-L61) |
| Librerías internas | Compilar: el código usa cinco librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L22-L24), [build.gradle · 38-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L38-L41), [build.gradle · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L58), [build.gradle · 79-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L79-L87) |

El código propio no se conecta a DynamoDB, a S3 ni a ATH al arrancar. Las clases que los usan se crean la primera vez que una petición las necesita. La única clase propia que se crea al arrancar es `IntegrationTimeoutProperties`. [IntegrationTimeoutProperties.java · 11-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L11-L14), [OtpAthCreateConsumerHttp.java · 30-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L30-L32), [SslConfig.java · 12-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/SslConfig.java#L12-L15)

## Librerías internas

`build.gradle` pide estas cinco librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.7-0` | Las anotaciones `@InboundTrace`, `@OutboundTrace` y `@TraceLogging`, que escriben en el log el paso por los métodos. Se agrega con `inpath`, que es como el plugin de AspectJ la teje en el código | [build.gradle · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L3), [build.gradle · 38-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L38-L41), [OtpDaleController.java · 69-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L69-L71) |
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-18` | `Util`, que pide y guarda el token de ATH, y `AthTokenService`, que arma un cliente con certificado | [build.gradle · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L58), [AthTokenManager.java · 19-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L43) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.28` | El descifrado RSA de los datos de entrada, el SHA-256 del usuario y el filtro de sesión, que descifra `idtoken` | [build.gradle · 82-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L82-L84), [RSADecryptionLibrary.java · 30-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L30-L39), [SHA256EncryptionLibrary.java · 31-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L31-L39) |
| `com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.8` | Compilar `UserCacheLibrary` y `UserCacheService`, que ningún flujo usa | [build.gradle · 85-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L85-L87), [UserCacheService.java · 14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/port/service/usercache/UserCacheService.java#L14) |
| `com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.6.0-0.5` | Ninguna clase del servicio la importa, pero el proyecto la declara | [build.gradle · 79-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L79-L81) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L22-L24)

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
    /*inpath("com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.7-0"){
        exclude group: 'org.slf4j', module: 'slf4j-api'
        exclude group: 'org.slf4j', module: 'slf4j-simple'
    }*/
    // ...
    //implementation 'com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-18'
    // ...
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.6.0-0.5"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.28"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.8"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    // ...

    implementation name: 'dale-pasarela-application-log-1.0.7-0', ext: 'jar'
    implementation name: 'dale-pasarela-commons-1.1.0-6', ext: 'jar'
    implementation name: 'dale-portal-lib-analytics-queuer-3.6.0-0.5', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.28', ext: 'jar'
    implementation name: 'dale-portal-lib-redis-utilities-3.6.0-0.15', ext: 'jar'
}
```

Se usa la versión que indica `build.gradle`; si ese `.jar` no está en `librerias/`, la que está en esa carpeta. Hoy difieren dos:

| Librería | Pide `build.gradle` | Se usa | Por qué |
|---|---|---|---|
| `dale-pasarela-commons` | 1.1.0-18 | 1.1.0-6 | La 1.2.0 es más reciente, pero no trae la clase `Util` que usa el código. [AthTokenManager.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L23) |
| `dale-portal-lib-redis-utilities` | 3.6.0-0.8 | 3.6.0-0.15 | La 3.6.0-0.8 no está entre los `.jar` disponibles; la 3.6.0-0.15 es la que está en `librerias/` |

Con ese cambio el código del servicio compila con Java 11. Se comprobó en una copia del repositorio.

Además, `dale-pasarela-application-log` deja de ir por `inpath` y va como `implementation`: AspectJ no la teje, y en local no salen en el log las líneas de las anotaciones de traza.

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/.gitignore#L150)

### Pruebas con estas librerías

`./gradlew test` no termina bien en este commit, por dos motivos. Ninguno impide arrancar el servicio.

- **Dos clases de prueba no compilan** con la librería de Redis 3.6.0-0.15: `UserCacheServiceTest` y `UserCacheLibraryTest`. Crean `UserModel` con 16 datos y esa versión pide 17. [UserCacheServiceTest.java (test) · 57-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/test/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/port/service/UserCacheServiceTest.java#L57-L74)
- **Dos pruebas de `HttpClientOtpTimeoutContextTest` fallan** con cualquier versión. Configuran `otp.integration.timeout.seconds`, pero el código lee `otp.management.integration.timeout.seconds`. Ver [Inconsistencias](../configuracion/inconsistencias.md#configuración). [HttpClientOtpTimeoutContextTest.java (test) · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/test/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/HttpClientOtpTimeoutContextTest.java#L24), [IntegrationTimeoutProperties.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L22)

Sin las dos clases que no compilan, pasan 97 de las 99 pruebas restantes. Se comprobó en una copia del repositorio.

## Configuración mínima

Lo que el servicio necesita en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS` o con la propiedad de sistema `micronaut.environments`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, leer y escribir las [cuatro tablas](../arquitectura/datos.md) y leer los certificados de S3.
- **Región de AWS** para Parameter Store y para el S3 del servicio: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). Las tablas propias usan `aws.params.defaultRegion`. La tabla de datos volátiles usa `us-east-2`, fija en `dale-pasarela-commons`. [AwsConfiguration.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/AwsConfiguration.java#L29-L40), `AwsConfiguration.class` en `dale-pasarela-commons-1.1.0-6.jar`
- **Propiedades de cifrado**, de Parameter Store. Sin la llave privada RSA no se puede leer ninguna petición. Ver [Seguridad y cifrado](../configuracion/propiedades.md#seguridad-y-cifrado).

El cliente HTTP de ATH copia su certificado de S3 al archivo `avc.jks` del directorio de trabajo. Si el archivo ya existe, no lo vuelve a bajar: un archivo viejo en la raíz del repositorio se usa tal cual. [HttpClientOtpConfiguration.java · 50-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/HttpClientOtpConfiguration.java#L50-L71), [SslConstant.java · 14-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/constant/SslConstant.java#L14-L16)

> **Por validar.** Cómo se llega a ATH desde un equipo local (VPN, túnel u otro acceso de red).

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `io.micronaut.application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L8), [build.gradle · 15-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L15-L17)

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `dale-portal-backend-otp-management.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.commerceportal.ms.Application` (`mainClass` de `build.gradle`) [build.gradle · 16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L16) |
| Directorio de trabajo | La raíz del repositorio. Ahí queda `avc.jks` |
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

El servicio escucha en el puerto 8080, el de Micronaut, porque la línea del puerto de `application.yml` está comentada. Si el puerto está ocupado, se cambia con `MICRONAUT_SERVER_PORT`. [application.yml · 4-7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/application.yml#L4-L7)

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 con `{"status":"UP"}`. El endpoint existe porque el proyecto incluye `micronaut-management`, que lo activa por defecto. [build.gradle · 47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L47)

La documentación OpenAPI queda en `/swagger-ui` cuando el servicio está arriba. [application.yml · 19-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/application.yml#L19-L29)

Las pruebas no necesitan Parameter Store: su `bootstrap.yml` lo apaga. [bootstrap.yml (test) · 4-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/test/resources/bootstrap.yml#L4-L12)

> **Importante.** Las peticiones hechas en local cuentan en las tablas reales del ambiente al que apuntan. Con suficientes códigos pedidos o equivocados, bloquean a la persona. Ver [Datos](../arquitectura/datos.md).

> **Importante.** Generar un código en local llama al servicio real de ATH del ambiente y pide el envío del código. [OtpAthCreateConsumerHttp.java · 92-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L92-L100)

---
title: Correr en local
summary: Qué hace falta para levantar Commerce Management en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar Commerce Management en un equipo de desarrollo hacen falta Java 11, unas librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas. Además, al arrancar pide su configuración a AWS, así que sin permisos no arranca.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [build.gradle · 161-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L161-L164), [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/gradle.properties#L9) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, y usar DynamoDB, S3 y SQS | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/bootstrap.yml#L4-L13), [DynamodbConfiguration.java · 34-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/DynamodbConfiguration.java#L34-L39), [S3Configuration.java · 26-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/S3Configuration.java#L26-L28), [SqsConfiguration.java · 27-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/SqsConfiguration.java#L27-L29) |
| Acceso a Redis | Casi todos los endpoints y los cuatro procesos leen o escriben la caché. Sin Redis, el servicio arranca, pero esas operaciones fallan. Ver [Datos](../arquitectura/datos.md) | [RedisParameter.java · 21-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L31) |
| Librerías internas | Compilar: el código usa cuatro librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 24-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L24-L26), [build.gradle · 41-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L41-L44), [build.gradle · 84-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L84-L92) |

El servicio no se conecta a Redis al arrancar: el código propio abre una conexión `Jedis` en cada operación y la cierra al terminar. [NameCommerceRedisDao.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/elastic/cache/NameCommerceRedisDao.java#L29), [SaveCommerceProfileRedisRepository.java · 49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L49)

## Librerías internas

`build.gradle` pide estas cuatro librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.7-0` | Las anotaciones `@InboundTrace`, `@OutboundTrace` y `@TraceLogging`, que escriben en el log la entrada y la salida de los métodos. Se agrega con `inpath`, que es como el plugin de AspectJ la teje en el código | [build.gradle · 41-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L41-L44), [CommerceController.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceController.java#L25) |
| `com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.6.0-0.5` | `AnalyticMessageService`, que deja los eventos de analítica en su cola | [build.gradle · 84-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L84-L86), [AnalyticEventLibrary.java · 14-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L14-L18) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.23` | `AESDecryptionService`, `RSADecryptionService`, `RSAEncryptionService` y `SHA256EncryptionService`, que cifran y descifran datos. También trae el [filtro de sesión](../api/index.md#filtro-de-sesión) | [build.gradle · 87-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L87-L89), [AESDecryptionLibrary.java · 15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L15) |
| `com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.18` | `CommerceDataService`, que lee el comercio de Redis o de su tabla, y `UserDataService`, que lee de Redis los datos de la sesión del usuario | [build.gradle · 90-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L90-L92), [CommerceProfileDaoLibrary.java · 18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L18), [UserCacheLibrary.java · 17-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L17-L19) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 24-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L24-L26)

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
    // ...
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.6.0-0.5"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.23"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.18"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    // ...

    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.28', ext: 'jar'
    implementation name: 'dale-portal-lib-redis-utilities-3.6.0-0.18', ext: 'jar'
    implementation name: 'dale-pasarela-application-log-1.0.7-0', ext: 'jar'
    implementation name: 'dale-portal-lib-analytics-queuer-3.6.0-0.5', ext: 'jar'
}
```

Se usa la versión que indica `build.gradle`; si ese `.jar` no está en `librerias/`, la que está en esa carpeta. Hoy difiere una: `dale-portal-lib-encryption-utilities`, que `build.gradle` pide en 3.6.0-0.23 y se usa en 3.6.0-0.28. Todo lo que esta documentación dice de esa librería se comprobó en la 3.6.0-0.28.

`dale-pasarela-commons-1.1.0-6` no hace falta. Si aparece en `librerias/` y en un `build.gradle` ya preparado para local, se puede quitar:

- `build.gradle` no la declara: solo pide las cuatro librerías de la tabla. [build.gradle · 41-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L41-L44), [build.gradle · 84-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L84-L92)
- Ninguna clase del servicio importa algo de ella, y ninguno de los otros cuatro `.jar` la usa.
- Sin ella, el servicio compila con Java 11 y pasan sus 286 pruebas.

Además, `dale-pasarela-application-log` deja de ir por `inpath` y va como `implementation`: AspectJ no la teje, y en local no salen en el log las líneas de las anotaciones de traza.

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/.gitignore#L150)

## Configuración mínima

Lo que el servicio necesita al arrancar en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. El cliente de Parameter Store de `micronaut-aws-parameter-store` 3.7.0, la versión que resuelve el proyecto, solo se crea en ese entorno (comprobado en su `.class`). Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, y para usar las tablas de DynamoDB, los buckets de S3 y las colas de SQS. DynamoDB toma la región de `aws.dynamodb.region` (`us-east-1` en `application.yml`); S3 y SQS la tienen fija en `US_EAST_1`. [application.yml · 34-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L34-L36), [S3Configuration.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/S3Configuration.java#L28), [SqsConfiguration.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/SqsConfiguration.java#L29)
- **Región de AWS para Parameter Store**: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). Ningún archivo del repositorio fija la región de ese cliente.
- **Variables `BUCKET` y `URL_GOU`**: `application.yml` las usa para armar `aws.s3.bucket` e `image.resource`. Si no existen como variable ni como parámetro, Micronaut no puede resolver esas propiedades. El repositorio no les da valor por defecto: en local, defínelas como variables de entorno con los valores del ambiente al que se conecta el equipo. [application.yml · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L41), [application.yml · 54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L54)

> **Por validar.** Cómo se llega a Redis desde un equipo local (VPN, túnel u otro acceso de red).

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `io.micronaut.application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README solo explica cómo construir (`./gradlew clean build`) y probar (`./gradlew clean test`). [build.gradle · 4](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L4), [build.gradle · 16-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L16-L18), [README.md · 26-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/README.md#L26-L36)

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `dale-portal-backend-commerce-management.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.commerceportal.ms.Application` (`mainClass` de `build.gradle`) [build.gradle · 17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L17) |
| Directorio de trabajo | La raíz del repositorio |
| Variables de entorno | Las del bloque de abajo |

**Estructura · variables de entorno en IntelliJ**

```text
MICRONAUT_ENVIRONMENTS=ec2;DALE_ENVIRONMENT=<ambiente>;BUCKET=<bucket>;URL_GOU=<dominio>
```

Si hace falta, se agrega en el mismo campo `AWS_REGION=<región>`, separada por punto y coma, en el caso que explica [Configuración mínima](#configuración-mínima).

Al ejecutar debe responder `GET /health`, igual que desde la terminal.

**Linux o macOS (bash)**

```bash
export MICRONAUT_ENVIRONMENTS=ec2
export DALE_ENVIRONMENT=<ambiente>
export BUCKET=<bucket>
export URL_GOU=<dominio>
./gradlew run
```

**Windows (PowerShell)**

```powershell
$env:MICRONAUT_ENVIRONMENTS="ec2"
$env:DALE_ENVIRONMENT="<ambiente>"
$env:BUCKET="<bucket>"
$env:URL_GOU="<dominio>"
.\gradlew.bat run
```

El servicio escucha en el puerto 8080, el de Micronaut: `application.yml` tiene la línea del puerto comentada. Si el puerto está ocupado, se cambia con `MICRONAUT_SERVER_PORT`. [application.yml · 4-5](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L4-L5)

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 cuando el servicio está arriba. El endpoint existe porque el proyecto incluye `micronaut-management`, que lo activa por defecto. La línea `micronaut.endpoints.health.enabled` de `application.yml` no cambia nada: ver [Inconsistencias](../configuracion/inconsistencias.md). [build.gradle · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/build.gradle#L55)

Las pruebas no necesitan nada de esto: su `bootstrap.yml` apaga Parameter Store. [bootstrap.yml (test) · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/test/resources/bootstrap.yml#L4-L13)

> **Importante.** Con `micronaut.jms.sqs.enabled` en `true`, el servicio en local escucha las colas reales del ambiente al que apunta y consume sus mensajes. Los cuatro procesos escriben en la tabla de comercios y en la caché. [application.yml · 11-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L11-L13)

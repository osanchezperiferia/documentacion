---
title: Correr en local
summary: Qué hace falta para levantar Product Management en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar Product Management en un equipo de desarrollo hacen falta Java 11, cinco librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo. El proyecto no compila sin esas librerías, que no se descargan solas. Además, al arrancar pide su configuración a AWS y escucha una cola real, así que sin permisos no arranca.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/gradle.properties#L3), [build.gradle · 159-162](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L159-L162) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, usar la tabla de DynamoDB y leer y escribir en las colas de SQS | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/resources/bootstrap.yml#L4-L13), [AwsConfiguration.java · 30-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L30-L45), [SqsClientFactory.java · 33-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SqsClientFactory.java#L33-L39) |
| Acceso a Redis | Los tres endpoints leen el usuario de la caché antes de hacer nada; sin Redis responden `4109`. El servicio sí arranca sin Redis | [ProductManagementService.java · 299-306](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L299-L306), [UserCacheImpl.java · 32-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L32-L40) |
| Librerías internas | Compilar: el código usa cinco librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L21-L23), [build.gradle · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L40-L43), [build.gradle · 83-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L83-L87) |

Redis no se conecta al arrancar. La librería `dale-portal-lib-redis-utilities` abre una conexión `Jedis` en cada lectura y la cierra al terminar (comprobado en `UserCacheJedis.class` y `CommerceCacheJedis.class`). Pero el listener de la cola se crea al arrancar, porque micronaut-jms pide cada listener al registrarlo. Con él se crean el servicio, la lectura del usuario y la del comercio. Por eso sus propiedades tienen que existir aunque Redis no responda: ver [Configuración mínima](#configuración-mínima). [ProductManagementListener.java · 23-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L23-L35), [ProductManagementService.java · 47-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L47-L56)

## Librerías internas

`build.gradle` pide estas cinco librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.6-0` | Las anotaciones `@InboundTrace`, `@OutboundTrace` y `@TraceLogging`, que escriben en el log la entrada y la salida de los métodos. Se agrega con `inpath`, que es como el plugin de AspectJ la teje en el código | [build.gradle · 7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L7), [build.gradle · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L40-L43), [ProductManagementController.java · 88-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L88-L96) |
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-5-1` | `DaleNotification`, que deja el correo en la cola de notificaciones | [build.gradle · 83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L83), [gradle.properties · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/gradle.properties#L15), [ProductManagementNotificationImpl.java · 40-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L40-L48) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.25` | Las clases de cifrado que usa la librería de Redis para descifrar el `idtoken`, y el filtro de sesión que revisa cada petición. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión) | [build.gradle · 84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L84), [gradle.properties · 19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/gradle.properties#L19) |
| `com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.18` | `UserDataService` y `CommerceDataService`, que leen el usuario y el comercio de Redis | [build.gradle · 85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L85), [gradle.properties · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/gradle.properties#L20), [UserCacheImpl.java · 26-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L26-L30), [CommerceProfileImpl.java · 22-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L22-L26) |
| `com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.0.0-0.3` | `AnalyticMessageService`, que deja los eventos de analítica en su cola | [build.gradle · 87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L87), [gradle.properties · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/gradle.properties#L18), [AnalyticsEventRequestProductAdapter.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L31-L39) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L21-L23)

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
    /*inpath("com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.6-0"){
        exclude group: 'org.slf4j', module: 'slf4j-api'
        exclude group: 'org.slf4j', module: 'slf4j-simple'
    }*/
    // ...
    //implementation("com.avaldigitallabs.lib:dale-pasarela-commons:${dalePasarelaCommonsLibVersion}")
    //implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:${dalePortalLibEncryption}"){exclude group: 'io.micronaut', module: 'micronaut-bom'}
    //implementation ("com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:${dalePortalLibUserCache}"){exclude group: 'io.micronaut', module: 'micronaut-bom'}
    implementation("com.amazonaws:aws-dynamodb-encryption-java:${awsDynamoEncryption}")
    //implementation ("com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:${dalePortalLibAnalyticsQueuerVersion}"){exclude group: 'io.micronaut', module: 'micronaut-bom'}

    implementation name: 'dale-pasarela-application-log-1.0.7-0', ext: 'jar'
    implementation name: 'dale-pasarela-commons-1.1.0-6', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.28', ext: 'jar'
    implementation name: 'dale-portal-lib-redis-utilities-3.6.0-0.18', ext: 'jar'
    implementation name: 'dale-portal-lib-analytics-queuer-3.6.0-0.5', ext: 'jar'
    // ...
}
```

Se usa la versión que indica `build.gradle`; si ese `.jar` no está disponible, la más reciente de esa librería. Hoy difieren cuatro:

- `dale-pasarela-application-log`: `build.gradle` pide 1.0.6-0 y se usa 1.0.7-0.
- `dale-pasarela-commons`: `gradle.properties` pide 1.1.0-5-1 y se usa 1.1.0-6.
- `dale-portal-lib-encryption-utilities`: pide 3.6.0-0.25 y se usa 3.6.0-0.28.
- `dale-portal-lib-analytics-queuer`: pide 3.0.0-0.3 y se usa 3.6.0-0.5.

Con ese cambio y esas versiones, `./gradlew clean test` compila el servicio y pasan sus 84 pruebas, con Java 11. Además, `dale-pasarela-application-log` deja de ir por `inpath` y va como `implementation`. Así AspectJ no la teje, y en local no salen en el log las líneas de las anotaciones de traza.

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/.gitignore#L150)

## Configuración mínima

Lo que el servicio necesita al arrancar en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS` o con la propiedad de sistema `micronaut.environments`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`, que apunta a la ruta del ambiente productivo. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, usar la tabla de DynamoDB y leer y escribir en las colas de SQS. Los clientes de DynamoDB y de SQS toman la dirección y la región de `aws.params.*`. [AwsConfiguration.java · 30-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L30-L45), [SqsClientFactory.java · 27-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SqsClientFactory.java#L27-L39)
- **Región de AWS** para el cliente de Parameter Store: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). Es el mismo cliente de micronaut-aws-parameter-store 3.7.0 que describe [Cómo se carga](../configuracion/index.md).
- **Propiedades de Redis, del cifrado y de la tabla de comercios**, que llegan de Parameter Store: `aws.redis.primary-endpoint`, `aws.redis.port`, `aws.redis.ttl.commerceCacheTime`, `aws.dynamodb.region`, `cipher.aes.*` y `cipher.rsa.*`. Las piden las clases de las librerías que se crean con el listener. Ver [Propiedades](../configuracion/propiedades.md).

> **Por validar.** Cómo se llega a Redis desde un equipo local (VPN, túnel u otro acceso de red).

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README solo explica cómo construir (`./gradlew clean build`) y probar (`./gradlew clean test`). [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L5), [build.gradle · 14-16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L14-L16), [README.md · 33-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/README.md#L33-L43)

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `product-management.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.ms.infrastructure.configuration.Application` (`mainClassName` de `build.gradle`) [build.gradle · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L15) |
| Directorio de trabajo | La raíz del repositorio |
| Variables de entorno | Las del bloque de abajo |

**Estructura · variables de entorno en IntelliJ**

```text
MICRONAUT_ENVIRONMENTS=ec2;DALE_ENVIRONMENT=<ambiente>
```

Si hace falta, se agrega en el mismo campo `AWS_REGION=<región>`, separada por punto y coma, en el caso que explica [Configuración mínima](#configuración-mínima).

Al ejecutar debe responder `GET /health`, igual que desde la terminal.

**Linux o macOS (bash)**

```bash
export JAVA_HOME=<ruta de Java 11>
export MICRONAUT_ENVIRONMENTS=ec2
export DALE_ENVIRONMENT=<ambiente>
./gradlew run
```

**Windows (PowerShell)**

```powershell
$env:JAVA_HOME="<ruta de Java 11>"
$env:MICRONAUT_ENVIRONMENTS="ec2"
$env:DALE_ENVIRONMENT="<ambiente>"
.\gradlew.bat run
```

El servicio escucha en el puerto 8080, el de Micronaut, porque ningún archivo de `src/main` lo cambia. Si el puerto está ocupado, se cambia con `MICRONAUT_SERVER_PORT`.

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 cuando el servicio está arriba. El endpoint existe porque el proyecto incluye `micronaut-management` y `application.yml` lo activa. [build.gradle · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L53), [application.yml · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/resources/application.yml#L18-L20)

Las pruebas no necesitan nada de esto: su `bootstrap.yml` apaga Parameter Store y su `application-test.yml` apaga las colas. [bootstrap.yml (test) · 1-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/test/resources/bootstrap.yml#L1-L11), [application-test.yml · 24-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/test/resources/application-test.yml#L24-L26)

> **Importante.** Con `micronaut.jms.sqs.enabled` en `true`, el servicio en local escucha la cola real del ambiente al que apunta y consume sus mensajes. Cada mensaje cambia productos en la tabla de ese ambiente. [application.yml · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/resources/application.yml#L21-L23), [ProductManagementListener.java · 26-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L26-L31)

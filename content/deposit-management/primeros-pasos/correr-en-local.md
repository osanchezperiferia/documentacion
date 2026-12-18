---
title: Correr en local
summary: Qué hace falta para levantar Deposit Management en un equipo de desarrollo, cómo preparar las librerías internas y qué impide hoy compilarlo.
---
# Correr en local

Para levantar Deposit Management en un equipo de desarrollo hacen falta Java 11, unas librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas. Además, al arrancar pide su configuración a AWS.

Hoy hay un bloqueo: con las librerías disponibles el proyecto no compila, porque el código usa un método que ninguna versión conocida de la librería `dale-pasarela-commons` tiene. Ver [Librerías internas](#librerías-internas).

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L3), [build.gradle · 149-152](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L149-L152) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, leer y escribir tres tablas de DynamoDB, bajar de S3 el certificado del cliente HTTP y enviar a SQS los eventos de analítica | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L6-L13), [SslConfig.java · 35-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ssl/SslConfig.java#L35-L39), [AwsConfiguration.java · 26-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/AwsConfiguration.java#L26-L40) |
| Acceso a Redis | Leer los datos del usuario y del comercio. Lo necesitan todos los endpoints salvo [Consultar usuario](../api/cliente/consultar-usuario.md); el servicio arranca sin él | [UserCacheImpl.java · 31-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L31-L42), [CommerceProfileImpl.java · 31-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L31-L44) |
| Acceso a DALE | Inscribir, consultar el usuario y validar si ya tiene producto. La URL sale de Parameter Store | [DaleLowLevelClient.java · 39-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L39-L45) |
| Librerías internas | Compilar: el código usa cuatro librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 19-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L19-L21), [build.gradle · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L52), [build.gradle · 64-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L64-L73) |

Ninguna pieza se conecta a Redis, a DynamoDB, a S3 ni a SQS al arrancar. Las clases que los usan son `@Singleton` sin `@Context`: Micronaut las crea la primera vez que una petición las necesita. Las únicas que se crean al arrancar son `IntegrationTimeoutProperties` y, en la librería de cifrado, `SessionFilterConfiguration`. [IntegrationTimeoutProperties.java · 9-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/IntegrationTimeoutProperties.java#L9-L12), [UserCacheImpl.java · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L21-L23), [SslConfig.java · 19-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ssl/SslConfig.java#L19-L21)

## Librerías internas

`build.gradle` pide estas cuatro librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-5-2` | `RetryService`, que lee y guarda los intentos en DynamoDB; `VolatileData`, que guarda la ciudad de DALE; `Util`, que pide los tokens de DALE; y `DaleEncrypt`, que cifra el documento | [build.gradle · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L52), [gradle.properties · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L16), [Application.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L22), [TokenUtil.java · 28-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L28-L50), [CommonUtil.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L25), [DaleEncryptConfiguration.java · 25-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/DaleEncryptConfiguration.java#L25-L29) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.25` | El filtro de sesión, que descifra `idtoken`, y `SessionBean`, que da el comercio del token | [build.gradle · 64-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L64-L66), [gradle.properties · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L18), [EnrollmentService.java · 465-476](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L465-L476) |
| `com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.12` | `UserDataService`, que lee de Redis los datos del usuario, y `CommerceDataService`, que lee los del comercio | [build.gradle · 68-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L68-L70), [gradle.properties · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L21), [UserCacheImpl.java · 31-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L31-L42), [CommerceProfileImpl.java · 31-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L31-L44) |
| `com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.0.0-0.3` | `AnalyticMessageService`, que envía a SQS los eventos de analítica de la inscripción | [build.gradle · 71-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L71-L73), [gradle.properties · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L22), [EnrollmentAnalyticsEventAdapter.java · 29-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/EnrollmentAnalyticsEventAdapter.java#L29-L37) |

`build.gradle` escribe la versión de `dale-pasarela-commons` en la misma línea. La propiedad `dalePasarelaCommonsLibVersion` de `gradle.properties` tiene el mismo valor, pero no se usa. [build.gradle · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L52), [gradle.properties · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L16)

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 19-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L19-L21)

1. **Conseguir los `.jar`** de las cuatro librerías: vienen en el archivo `Librerias.7z`, en el SharePoint del Portal GOU, en la carpeta [Documentos compartidos › General › EPD - AvalPay(GOU) › Backend › Fuentes](https://periferiaitgroup.sharepoint.com/sites/PortalGOU/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FPortalGOU%2FDocumentos%20compartidos%2FGeneral%2FEPD%20%2D%20AvalPay%28GOU%29%2FBackend%2FFuentes&sortField=Created&isAscending=false&viewid=a15b782f%2De99a%2D4146%2D951f%2D95daa5c20793&sharingv2=true&fromShare=true&at=9&CID=bfb83293%2Dca30%2D4d9a%2D9d27%2D0703a462d27d&FolderCTID=0x012000D813D0A17C6B494DBC249956AC7A41B1&pageCorrelationId=afb70ea2%2Df025%2Db000%2Dc29b%2De1b686ae873d&timeStamp=1778597912163&share=cgo9UwlvxgE5R5MT1vISD6nREgUDukZBvfwxP%2Di8K7BI5pugpQ). Hay que descomprimirlo.
2. **Crear la carpeta `librerias/`** en la raíz del proyecto, junto a `build.gradle`, y poner ahí los `.jar`.
3. **Comentar en `build.gradle` las dependencias remotas** de esas librerías: las cuatro de `implementation`. La de `micronaut-jms-sqs` queda activa, aunque esté entre ellas.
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
    //implementation("com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-5-2")
    // ...
    /*implementation("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:${portalEncriptionUtilitiesVersion}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    implementation ('io.micronaut.jms:micronaut-jms-sqs')
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:${dalePortalLibUserCache}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }
    implementation ("com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:${dalePortalLibAnalyticsQueuerVersion}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    // ...

    implementation name: 'dale-pasarela-commons-1.1.0-6', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.25', ext: 'jar'
    implementation name: 'dale-portal-lib-redis-utilities-3.6.0-0.12', ext: 'jar'
    implementation name: 'dale-portal-lib-analytics-queuer-3.0.0-0.3', ext: 'jar'
}
```

Se usa la versión que indica `build.gradle`; si ese `.jar` no está disponible, la más reciente de esa librería. Hoy difiere una: `dale-pasarela-commons`. `build.gradle` pide 1.1.0-5-2, que no está. Se usa 1.1.0-6, la más reciente que trae la clase `Util`; la 1.2.0 no la trae.

Con ese cambio, `./gradlew compileJava` con Java 11 falla con un solo error: `TokenUtil.java:44` llama a `Util.daleFinalVersionTokenResponse`, y ese método no existe. Se buscó en `dale-pasarela-commons` 1.1.0-5, 1.1.0-6 y 1.2.0. [TokenUtil.java · 40-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L40-L50)

> **Importante.** Ningún `.jar` disponible de `dale-pasarela-commons` trae `Util.daleFinalVersionTokenResponse(String, Map)`. `build.gradle` pide la versión 1.1.0-5-2, que no está en `Librerias.7z`. Mientras no haya un `.jar` con ese método, el proyecto no compila ni arranca en local. Ver [Inconsistencias](../configuracion/inconsistencias.md).

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/.gitignore#L150)

## Configuración mínima

Lo que el servicio necesita al arrancar en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS` o con la propiedad de sistema `micronaut.environments`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, leer y escribir las tablas `dale-process_retries` y `dale-volatile_data`, leer la tabla `dale-portal_businesses`, leer el certificado de S3 y enviar mensajes a la cola de analítica. Las dos primeras tablas y los parámetros que lee `dale-pasarela-commons` van a la región `us-east-2`, fija en esa librería. Comprobado en `AwsConfiguration.class` de `dale-pasarela-commons-1.1.0-6.jar`.
- **Región de AWS** para Parameter Store: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). El cliente de Parameter Store toma la región de la cadena de micronaut-aws-sdk-v2: primero la propiedad `aws.region` de Micronaut y después la cadena estándar del SDK.
- **Redis no hace falta para arrancar.** Sí lo necesitan la inscripción, la validación de existencia y el reenvío de códigos, con las propiedades `aws.redis.primary-endpoint` y `aws.redis.port`, que llegan de Parameter Store.

El cliente de DALE copia su certificado de S3 al archivo `dale.jks` del directorio de trabajo. Si el archivo ya existe, no lo vuelve a bajar: un archivo viejo en la raíz del repositorio se usa tal cual. [HttpClientDaleConfiguration.java · 68-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/HttpClientDaleConfiguration.java#L68-L88), [Constant.java · 45-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L45-L47)

> **Por validar.** Cómo se llega a Redis y a DALE desde un equipo local (VPN, túnel u otro acceso de red).

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README no explica cómo construir ni arrancar: solo enlaza la documentación de Micronaut. [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L5), [build.gradle · 12-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L12-L14), [README.md · 1-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/README.md#L1-L28)

Los pasos de esta sección quedan bloqueados mientras el proyecto no compile. Ver el aviso de [Librerías internas](#librerías-internas).

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `deposit-management.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.ms.infrastructure.configuration.Application` (`mainClassName` de `build.gradle`) [build.gradle · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L13) |
| Directorio de trabajo | La raíz del repositorio. Ahí queda `dale.jks` |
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

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 cuando el servicio está arriba. El endpoint existe porque el proyecto incluye `micronaut-management` y `application.yml` lo activa. [build.gradle · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L51), [application.yml · 15-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/application.yml#L15-L17)

Las pruebas no necesitan Parameter Store: su `bootstrap.yml` lo apaga. [bootstrap.yml (test) · 4-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/test/resources/bootstrap.yml#L4-L13)

> **Importante.** Una inscripción hecha en local llama al DALE real del ambiente al que apunta y envía eventos a su cola de analítica. Un código OTP equivocado suma un intento en la tabla real; con suficientes fallos, bloquea la inscripción del comercio. Ver [Tabla de intentos](../arquitectura/datos.md#tabla-de-intentos).

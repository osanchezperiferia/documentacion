---
title: Correr en local
summary: Qué hace falta para levantar Terms Conditions Data Treatment en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar Terms Conditions Data Treatment en un equipo de desarrollo hacen falta Java 11, cuatro librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas. Además, al arrancar pide su configuración a AWS. Redis no hace falta para arrancar, pero sí para guardar una confirmación.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle.properties#L3), [build.gradle · 155-158](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L155-L158) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, leer y escribir en las dos tablas de DynamoDB y dejar eventos en la cola de analítica | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L4-L13), [DynamoDbConfig.java · 28-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/DynamoDbConfig.java#L28-L44), [SqsClientFactory.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/queue/SqsClientFactory.java#L28-L38) |
| Acceso a Redis | Leer el perfil del usuario. Lo necesita [Guardar confirmación](../api/confirmaciones/guardar-confirmacion.md); el servicio arranca sin él | [UserCacheImpl.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L30-L38) |
| Librerías internas | Compilar: el código usa cuatro librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 19-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L19-L21), [build.gradle · 78-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L78-L87) |

## Librerías internas

`build.gradle` pide estas cuatro librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-5-1` | `JwtManger`, que firma la huella de cada confirmación | [build.gradle · 78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L78), [gradle.properties · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle.properties#L16), [TermsConfirmationService.java · 148-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L148-L151) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.26` | El filtro de sesión, que descifra `idtoken` | [build.gradle · 79-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L79-L81), [gradle.properties · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle.properties#L14) |
| `com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.0.0-0.3` | `AnalyticMessageService`, que deja el evento de analítica en la cola SQS | [build.gradle · 82-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L82-L84), [gradle.properties · 17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle.properties#L17), [AnalyticsEventAcceptTermsAdapter.java · 11-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAcceptTermsAdapter.java#L11-L15) |
| `com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.12` | `UserDataService`, que lee de Redis el perfil del usuario | [build.gradle · 85-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L85-L87), [gradle.properties · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle.properties#L15), [UserCacheImpl.java · 11-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L11-L13) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 19-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L19-L21)

1. **Conseguir los `.jar`** de las cuatro librerías: vienen en el archivo `Librerias.7z`, en el SharePoint del Portal GOU, en la carpeta [Documentos compartidos › General › EPD - AvalPay(GOU) › Backend › Fuentes](https://periferiaitgroup.sharepoint.com/sites/PortalGOU/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FPortalGOU%2FDocumentos%20compartidos%2FGeneral%2FEPD%20%2D%20AvalPay%28GOU%29%2FBackend%2FFuentes&sortField=Created&isAscending=false&viewid=a15b782f%2De99a%2D4146%2D951f%2D95daa5c20793&sharingv2=true&fromShare=true&at=9&CID=bfb83293%2Dca30%2D4d9a%2D9d27%2D0703a462d27d&FolderCTID=0x012000D813D0A17C6B494DBC249956AC7A41B1&pageCorrelationId=afb70ea2%2Df025%2Db000%2Dc29b%2De1b686ae873d&timeStamp=1778597912163&share=cgo9UwlvxgE5R5MT1vISD6nREgUDukZBvfwxP%2Di8K7BI5pugpQ). Hay que descomprimirlo.
2. **Crear la carpeta `librerias/`** en la raíz del proyecto, junto a `build.gradle`, y poner ahí los `.jar`.
3. **Comentar en `build.gradle` las dependencias remotas** de esas librerías: son cuatro `implementation` seguidas.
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
    /*implementation("com.avaldigitallabs.lib:dale-pasarela-commons:${dalePasarelaCommonsLibVersion}")
    implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:${dalePortalLibEncryption}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }
    implementation ("com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:${dalePortalLibAnalyticsQueuerVersion}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }
    implementation ("com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:${dalePortalLibUserCache}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/

    implementation name: 'dale-pasarela-commons-1.2.0', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.26', ext: 'jar'
    implementation name: 'dale-portal-lib-analytics-queuer-3.0.0-0.3', ext: 'jar'
    implementation name: 'dale-portal-lib-redis-utilities-3.6.0-0.12', ext: 'jar'
}
```

Se usa la versión que indica `gradle.properties`; si ese `.jar` no está disponible, la más reciente que compila con el servicio. Hoy difiere una: `dale-pasarela-commons`. `gradle.properties` pide 1.1.0-5-1 y se usa 1.2.0. [gradle.properties · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/gradle.properties#L16)

Con esas versiones el proyecto compila y pasan sus 35 pruebas.

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/.gitignore#L150)

## Configuración mínima

Lo que el servicio necesita al arrancar en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS`. [Run.run.xml · 8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/.run/Run.run.xml#L8)
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS propias y vigentes**, con permiso para leer y descifrar los parámetros, usar las dos tablas y escribir en la cola. No uses credenciales que encuentres escritas en el repositorio.
- **Región de AWS** para Parameter Store: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). Los clientes de DynamoDB y de SQS no la necesitan: toman la suya de `application.yml`. [application.yml · 40-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L40-L46)
- **Redis no hace falta para arrancar.** Sí lo necesita guardar una confirmación, con las propiedades `aws.redis.primary-endpoint` y `aws.redis.port`, que llegan de Parameter Store.
- **Propiedades de cifrado**, también de Parameter Store: `cipher.aes.secret-key`, `cipher.aes.transformation`, `cipher.rsa.private-key` y `cipher.rsa.transformation`. Las dos de RSA son obligatorias aunque el servicio no descifre con RSA. Ver [Seguridad y cifrado](../configuracion/propiedades.md#seguridad-y-cifrado).

> **Por validar.** Qué perfil o rol de AWS usa un desarrollador para leer Parameter Store y usar las tablas y la cola desde su equipo: el repositorio no lo dice.

> **Por validar.** Cómo se llega a Redis desde un equipo local (VPN, túnel u otro acceso de red).

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L5), [build.gradle · 12-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L12-L14)

El comando de construcción del README, `./gradlew clean spotlessApply build`, no funciona: `build.gradle` tiene comentada la línea que trae `spotlessApply`. Para construir basta `./gradlew clean build`. [README.md · 31-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/README.md#L31-L33), [build.gradle · 9-10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L9-L10)

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `terms-conditions-data-treatment.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.ms.infrastructure.configuration.Application` (`mainClassName` de `build.gradle`) [build.gradle · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L13) |
| Directorio de trabajo | La raíz del repositorio |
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

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 con `{"status":"UP"}`. El endpoint existe porque el proyecto incluye `micronaut-management`, que lo activa por defecto. La línea `micronaut.endpoints.health.enabled` de `application.yml` no cambia nada: ver [Inconsistencias](../configuracion/inconsistencias.md). [build.gradle · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L48)

Las pruebas no necesitan nada de esto: su `bootstrap.yml` apaga Parameter Store. Se corren con `./gradlew test`. [bootstrap.yml (test) · 4-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/test/resources/bootstrap.yml#L4-L11)

> **Importante.** En local el servicio usa recursos reales del ambiente al que apunta. Guardar una confirmación reemplaza la aceptación del comercio en la tabla y deja un evento en la cola de analítica. [TermsConditionsPersistenceImpl.java · 81-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L81-L90), [application.yml · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L21-L23)

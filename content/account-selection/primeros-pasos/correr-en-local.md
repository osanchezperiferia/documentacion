---
title: Correr en local
summary: Qué hace falta para levantar Account Selection en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar Account Selection en un equipo de desarrollo hacen falta Java 11, unas librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas. Además, al arrancar pide su configuración a AWS, y las cuentas se guardan en DynamoDB con una llave de KMS.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/gradle.properties#L3), [build.gradle · 148-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L148-L151) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, leer y escribir la tabla de cuentas de DynamoDB y cifrar y descifrar el número de cuenta con KMS | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/bootstrap.yml#L6-L13), [AwsConfiguration.java · 35-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L35-L81) |
| Librerías internas | Compilar: el código usa tres librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L20-L22), [build.gradle · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L39-L42), [build.gradle · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L64), [build.gradle · 71-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L71-L73) |

El servicio no usa Redis. `build.gradle` declara `jedis` y la librería de cifrado trae `UserInfoRedisService`, pero ninguna clase del servicio los usa. [build.gradle · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L58)

Ninguna pieza se conecta a DynamoDB ni a KMS al arrancar. Los clientes se crean con `@Bean` en `AwsConfiguration`, sin `@Context`: Micronaut los crea la primera vez que una petición los necesita. [AwsConfiguration.java · 29-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L29-L81)

## Librerías internas

`build.gradle` pide estas tres librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.6-0` | Las anotaciones `@InboundTrace`, `@OutboundTrace` y `@TraceLogging`, que escriben en el log la entrada y la salida de los métodos. Se agrega con `inpath`, que es como el plugin de AspectJ la teje en el código | [build.gradle · 7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L7), [build.gradle · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L39-L42), [AccountController.java · 88-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L88-L92) |
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-5-1` | `JwtManger`, que firma el token de la cuenta y lee el token que llega en el body | [build.gradle · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L64), [gradle.properties · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/gradle.properties#L14), [AccountService.java · 97-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L97-L104), [AccountMapper.java · 58-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/mapper/AccountMapper.java#L58-L68) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.25` | El filtro de sesión, que descifra `idtoken`, y `SessionBean`, que da el comercio del token | [build.gradle · 71-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L71-L73), [gradle.properties · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/gradle.properties#L15), [AccountService.java · 106-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L106-L116) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L20-L22)

1. **Copiar los `.jar`** de las tres librerías, como indica [De dónde se copia cada .jar](#de-dónde-se-copia-cada-jar). Si no tienes esos repositorios preparados, busca los mismos archivos en `Librerias.7z`, en el SharePoint del Portal GOU, en la carpeta [Documentos compartidos › General › EPD - AvalPay(GOU) › Backend › Fuentes](https://periferiaitgroup.sharepoint.com/sites/PortalGOU/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FPortalGOU%2FDocumentos%20compartidos%2FGeneral%2FEPD%20%2D%20AvalPay%28GOU%29%2FBackend%2FFuentes&sortField=Created&isAscending=false&viewid=a15b782f%2De99a%2D4146%2D951f%2D95daa5c20793&sharingv2=true&fromShare=true&at=9&CID=bfb83293%2Dca30%2D4d9a%2D9d27%2D0703a462d27d&FolderCTID=0x012000D813D0A17C6B494DBC249956AC7A41B1&pageCorrelationId=afb70ea2%2Df025%2Db000%2Dc29b%2De1b686ae873d&timeStamp=1778597912163&share=cgo9UwlvxgE5R5MT1vISD6nREgUDukZBvfwxP%2Di8K7BI5pugpQ). Hay que descomprimirlo y usar las versiones de la tabla.
2. **Crear la carpeta `librerias/`** en la raíz del proyecto, junto a `build.gradle`, y poner ahí los `.jar`.
3. **Comentar en `build.gradle` las dependencias remotas** de esas librerías: la de `inpath` y las dos de `implementation`.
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
    // ...
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:${dalePortalLibEncryption}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    implementation name: 'dale-pasarela-application-log-1.0.6-0', ext: 'jar'
    implementation name: 'dale-pasarela-commons-1.2.0', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.25', ext: 'jar'
    // ...
}
```

Se usa la versión que piden `build.gradle` y `gradle.properties`. Hoy difiere una:

- `dale-pasarela-commons`: `gradle.properties` pide 1.1.0-5-1, que no está en la carpeta `librerias/` de ningún repositorio. Se usa 1.2.0, que trae `JwtManger`, la clase que usa el código.

Además, `dale-pasarela-application-log` deja de ir por `inpath` y va como `implementation`: AspectJ no la teje, y en local no salen en el log las líneas de las anotaciones de traza.

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/.gitignore#L150)

### De dónde se copia cada .jar

La carpeta `librerias/` no se sube a git, así que no llega al clonar. Estos son los archivos que hay que copiar y los repositorios que ya los tienen en la suya, en un equipo preparado para correr en local:

| Archivo | Se copia de `librerias/` de |
|---|---|
| `dale-pasarela-application-log-1.0.6-0.jar` | Una copia ya preparada de este mismo repositorio, `EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection`: ningún otro la tiene |
| `dale-pasarela-commons-1.2.0.jar` | `EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment` o `EPD-PORTAL-COMERCIO-QR-BACK-sds-management` |
| `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar` | `EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation` o `EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management` |

## Configuración mínima

Lo que el servicio necesita al arrancar en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS` o con la propiedad de sistema `micronaut.environments`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa la ruta por defecto de `bootstrap.yml`, `/dale-pasarela-pro/`. Ver la fila de esa variable en [Inconsistencias](../configuracion/inconsistencias.md). [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, leer y escribir la tabla `dale-account_product_collect` y usar la llave de KMS de `aws.params.keyArn`. Los clientes de DynamoDB y de KMS toman la región de `aws.params.defaultRegion`. [AwsConfiguration.java · 35-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L35-L62)
- **Región de AWS** para Parameter Store: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). El cliente de Parameter Store toma la región de la cadena de micronaut-aws-sdk-v2 3.7.0: primero la propiedad `aws.region` de Micronaut y después la cadena estándar del SDK.

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README no explica cómo construir ni arrancar: solo enlaza la documentación de Micronaut. [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L5), [build.gradle · 13-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L13-L15), [README.md · 1-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/README.md#L1-L24)

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `account-selection.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.ms.infrastructure.configuration.Application` (`mainClassName` de `build.gradle`) [build.gradle · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L14) |
| Directorio de trabajo | La raíz del repositorio |
| Variables de entorno | Las del bloque de abajo |

**Estructura · variables de entorno en IntelliJ**

```text
MICRONAUT_ENVIRONMENTS=ec2;DALE_ENVIRONMENT=<ambiente>
```

Si hace falta, se agrega en el mismo campo `AWS_REGION=<región>`, separada por punto y coma, en los casos que explica [Configuración mínima](#configuración-mínima).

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

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 cuando el servicio está arriba. El endpoint existe porque el proyecto incluye `micronaut-management`, que lo activa por defecto. La línea `micronaut.endpoints.health.enabled` de `application.yml` no cambia nada: ver [Inconsistencias](../configuracion/inconsistencias.md). [build.gradle · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/build.gradle#L52)

Las pruebas no necesitan Parameter Store: su `bootstrap.yml` lo apaga. [bootstrap.yml (test) · 1-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/test/resources/bootstrap.yml#L1-L11)

> **Importante.** En local, `POST /account` y `PUT /account` escriben en la tabla real `dale-account_product_collect` de la cuenta de AWS de las credenciales. El nombre de la tabla es fijo en el código, y el punto de conexión sale de la ruta de Parameter Store elegida. Ver [Tabla de cuentas](../arquitectura/datos.md#tabla-de-cuentas).

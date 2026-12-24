---
title: Correr en local
summary: Qué hace falta para levantar Scheduler en un equipo de desarrollo, cómo preparar la librería interna y cómo comprobar que arrancó.
---
# Correr en local

Para levantar Scheduler en un equipo de desarrollo hacen falta Java 11, una librería interna del equipo y algunos valores de configuración. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esa librería, que no se descarga sola. Además, los horarios de las tareas no están en el repositorio, y sin ellos el servicio se apaga al arrancar.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/gradle.properties#L9), [build.gradle · 119-122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L119-L122) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/gradle/wrapper/gradle-wrapper.properties#L3) |
| Librería interna | Compilar: el código usa `dale-portal-lib-analytics-queuer`, que no está en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 20-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L20-L22), [build.gradle · 51-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L51-L53) |
| Acceso a AWS | Solo para que las tareas trabajen: leer Parameter Store, usar la tabla de DynamoDB y escribir en las colas de SQS. El servicio arranca sin él | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L4-L13), [DynamodbConfiguration.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L29-L39), [SqsConfiguration.java · 28-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/aws/sqs/SqsConfiguration.java#L28-L34) |

## Librerías internas

`build.gradle` pide una librería del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.0.0-0.1` | `AnalyticMessageService`, que deja en SQS los eventos de analítica de las tres tareas | [build.gradle · 51-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L51-L53), [DisableUserAnalyticEvent.java · 13-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/analytic/DisableUserAnalyticEvent.java#L13-L17) |

Hay que hacer este procedimiento porque esa librería no está en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no la encuentra y el proyecto no compila. [build.gradle · 20-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L20-L22)

1. **Copiar el `.jar`** de la librería desde otro repositorio del equipo, como indica [De dónde se copia el .jar](#de-dónde-se-copia-el-jar). Si no tienes esos repositorios preparados, busca el mismo archivo en `Librerias.7z`, en el SharePoint del Portal GOU, en la carpeta [Documentos compartidos › General › EPD - AvalPay(GOU) › Backend › Fuentes](https://periferiaitgroup.sharepoint.com/sites/PortalGOU/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FPortalGOU%2FDocumentos%20compartidos%2FGeneral%2FEPD%20%2D%20AvalPay%28GOU%29%2FBackend%2FFuentes&sortField=Created&isAscending=false&viewid=a15b782f%2De99a%2D4146%2D951f%2D95daa5c20793&sharingv2=true&fromShare=true&at=9&CID=bfb83293%2Dca30%2D4d9a%2D9d27%2D0703a462d27d&FolderCTID=0x012000D813D0A17C6B494DBC249956AC7A41B1&pageCorrelationId=afb70ea2%2Df025%2Db000%2Dc29b%2De1b686ae873d&timeStamp=1778597912163&share=cgo9UwlvxgE5R5MT1vISD6nREgUDukZBvfwxP%2Di8K7BI5pugpQ). Hay que descomprimirlo y usar la versión de la tabla.
2. **Crear la carpeta `librerias/`** en la raíz del proyecto, junto a `build.gradle`, y poner ahí el `.jar`.
3. **Comentar en `build.gradle` la dependencia remota** de esa librería.
4. **Agregar la dependencia al `.jar` local**: un repositorio `flatDir` que apunta a `librerias/` y una línea `implementation name: '<archivo sin .jar>', ext: 'jar'`.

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
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.0.0-0.1"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    // ...

    implementation name: 'dale-portal-lib-analytics-queuer-3.0.0-0.3', ext: 'jar'
}
```

`build.gradle` pide la versión 3.0.0-0.1, que no está en la carpeta `librerias/` de ningún repositorio. Se usa la 3.0.0-0.3, la otra versión 3.0.0 de la librería.

> **Advertencia.** No uses la 3.6.0-0.5, aunque es más reciente. Con ella las tres tareas fallan al correr con `No bean of type [com.avaldigitallabs.lib.service.AnalyticMessageService] exists`. Micronaut 3.0.0, el de este proyecto, no reconoce la forma en que esa versión registra sus clases. [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/gradle.properties#L11)

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/.gitignore#L150)

### De dónde se copia el .jar

El repositorio no trae la carpeta `librerias/`. Este es el archivo que hay que copiar y los repositorios que ya lo tienen en la suya, en un equipo preparado para correr en local:

| Archivo | Se copia de `librerias/` de |
|---|---|
| `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar` | `EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions` o `EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation` |

## Configuración mínima

Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md). Estas propiedades no están en los archivos que se usan en local:

| Propiedad | Qué pasa si falta | Evidencia |
|---|---|---|
| `task.cron.disableAccountScheduled`, `task.cron.lockAccountScheduled`, `task.cron.expirePassScheduled` | El servicio se apaga unos segundos después de arrancar, con `Could not resolve placeholder` en el log | [DisableAccountScheduled.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/DisableAccountScheduled.java#L26), [LockAccountScheduled.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/LockAccountScheduled.java#L27), [ExpirePassScheduled.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/entry/points/scheduled/ExpirePassScheduled.java#L27) |
| `aws.params.defaultRegion` | Arranca, pero las tres tareas fallan al correr | [ConfigProperties.java · 23-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/ConfigProperties.java#L23-L25) |
| `block.account.inactive_days`, `block.account.lock_days`, `block.account.expire_pass` | Arranca, pero las tres tareas fallan al correr | [BlockAccountParameter.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/parameter/BlockAccountParameter.java#L21-L28) |
| `aws.sqs.lock-account-queue` | Arranca, pero falla el mensaje de cada usuario bloqueado | [LockAccountRepository.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LockAccountRepository.java#L23) |

Hay dos formas de darlas:

- **Como argumentos, sin AWS.** Basta con los tres horarios para que el servicio arranque y responda. Es la forma segura de probar en local.
- **Desde Parameter Store.** Hace falta el entorno `ec2` activo, con la variable `MICRONAUT_ENVIRONMENTS`, y `DALE_ENVIRONMENT` para elegir la ruta. También hacen falta `AWS_REGION` y credenciales con permiso para leer y descifrar los parámetros. [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/resources/bootstrap.yml#L4-L13)

Para que las tareas escriban en SQS, las credenciales tienen que ir en las variables `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY`. El cliente de SQS solo las busca en la configuración de Micronaut y no lee el perfil de `~/.aws`. [SqsConfiguration.java · 29-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/configuration/aws/sqs/SqsConfiguration.java#L29-L33), `EnvironmentAWSCredentialsProvider` de micronaut-aws-sdk-v1 3.0.0

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

> **Importante.** Con Parameter Store y permisos reales, el servicio en local corre las tareas de verdad. Cambia las marcas de los usuarios en la tabla del ambiente al que apunta y deja mensajes en sus colas. [LoginDynamoRepository.java · 57-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/infraestructure/adapter/repository/dynamodb/LoginDynamoRepository.java#L57-L61), [LockAccountRepository.java · 23-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/main/java/com/avaldigitallabs/commerceportal/ms/scheduler/domain/port/repository/LockAccountRepository.java#L23-L24)

## Arrancar y comprobar

El plugin `io.micronaut.application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README solo explica cómo construir (`./gradlew clean build`) y probar (`./gradlew clean test`). [build.gradle · 7-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L7-L12), [README.md · 26-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/README.md#L26-L36)

Estos comandos arrancan sin AWS. El horario `0 0 1 1 *` hace que las tareas solo corran el 1 de enero a las 00:00, así que no hacen nada mientras se prueba. Los argumentos ganan a cualquier otra fuente, también a Parameter Store.

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `dale-portal-backend-scheduler.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.commerceportal.ms.Application` (`mainClass` de `build.gradle`) [build.gradle · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L11) |
| Argumentos del programa | Los del bloque de abajo, en una sola línea y separados por un espacio |
| Directorio de trabajo | La raíz del repositorio |
| Variables de entorno | Ninguna para probar sin AWS. Con Parameter Store, `MICRONAUT_ENVIRONMENTS=ec2`, `DALE_ENVIRONMENT=<ambiente>` y `AWS_REGION=<región>`, separadas por punto y coma. Ver [Configuración mínima](#configuración-mínima) |

**Estructura · argumentos del programa en IntelliJ**

```text
"--task.cron.disableAccountScheduled=0 0 1 1 *"
"--task.cron.lockAccountScheduled=0 0 1 1 *"
"--task.cron.expirePassScheduled=0 0 1 1 *"
```

Al ejecutar debe responder `GET /health`, igual que desde la terminal.

**Linux o macOS (bash)**

```bash
./gradlew run --args="--task.cron.disableAccountScheduled='0 0 1 1 *' --task.cron.lockAccountScheduled='0 0 1 1 *' --task.cron.expirePassScheduled='0 0 1 1 *'"
```

**Windows (PowerShell)**

```powershell
.\gradlew.bat run --args="--task.cron.disableAccountScheduled='0 0 1 1 *' --task.cron.lockAccountScheduled='0 0 1 1 *' --task.cron.expirePassScheduled='0 0 1 1 *'"
```

El servicio escucha en el puerto 8080, el de Micronaut, porque ningún archivo de `src/` lo cambia. Si el puerto está ocupado, se cambia con `MICRONAUT_SERVER_PORT`.

Para comprobar que respondió, pide `GET /health` a ese puerto: responde HTTP 200 con `{"status":"UP"}`. El endpoint existe porque el proyecto incluye `micronaut-management`, que lo activa por defecto. La línea `micronaut.endpoints.health.enabled` de `application.yml` no cambia nada: ver [Inconsistencias](../configuracion/inconsistencias.md). [build.gradle · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/build.gradle#L41)

Las pruebas no necesitan nada de esto, salvo la librería: su `bootstrap.yml` apaga Parameter Store. Se corren con `./gradlew test`. [bootstrap.yml (test) · 4-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-scheduler/blob/95ef4e9843c1a78ab922ee7033c4a7e9d0debf54/src/test/resources/bootstrap.yml#L4-L12)

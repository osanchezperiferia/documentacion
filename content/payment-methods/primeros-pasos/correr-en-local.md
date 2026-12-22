---
title: Correr en local
summary: Qué hace falta para levantar Payment Methods en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar Payment Methods en un equipo de desarrollo hacen falta Java 11, dos librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas. Además, la lista de medios de pago y la configuración están en AWS, así que sin permisos el endpoint no responde la lista.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/gradle.properties#L11), [build.gradle · 133-136](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L133-L136) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, también en cada consulta, y escribir en la tabla de datos volátiles de DynamoDB | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L4-L13), [AwsConfiguration.java · 34-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L34-L40), [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46) |
| Librerías internas | Compilar: el código usa dos librerías del equipo que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 19-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L19-L21), [build.gradle · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L51), [build.gradle · 56-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L56-L59) |

## Librerías internas

`build.gradle` pide estas dos librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-5-1` | `VolatileData`, que guarda la copia de la lista en DynamoDB; la región fija de AWS; y `Util`, que pide el token de CSC en un código que hoy no se usa | [build.gradle · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L51), [gradle.properties · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/gradle.properties#L16), [CommonUtil.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L31), [AwsConfiguration.java · 38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L38), [TokenUtil.java · 28-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/csc/util/TokenUtil.java#L28-L31) |
| `com.avaldigitallabs.dale:commons-dale-security:1.0.1` | El filtro de sesión, que descifra `idtoken`, y `SessionBean`, que da los datos del token | [build.gradle · 56-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L56-L59), [gradle.properties · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/gradle.properties#L15), [PaymentMethodService.java · 120-125](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L120-L125) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 19-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L19-L21)

1. **Conseguir los `.jar`** de las dos librerías: vienen en el archivo `Librerias.7z`, en el SharePoint del Portal GOU, en la carpeta [Documentos compartidos › General › EPD - AvalPay(GOU) › Backend › Fuentes](https://periferiaitgroup.sharepoint.com/sites/PortalGOU/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FPortalGOU%2FDocumentos%20compartidos%2FGeneral%2FEPD%20%2D%20AvalPay%28GOU%29%2FBackend%2FFuentes&sortField=Created&isAscending=false&viewid=a15b782f%2De99a%2D4146%2D951f%2D95daa5c20793&sharingv2=true&fromShare=true&at=9&CID=bfb83293%2Dca30%2D4d9a%2D9d27%2D0703a462d27d&FolderCTID=0x012000D813D0A17C6B494DBC249956AC7A41B1&pageCorrelationId=afb70ea2%2Df025%2Db000%2Dc29b%2De1b686ae873d&timeStamp=1778597912163&share=cgo9UwlvxgE5R5MT1vISD6nREgUDukZBvfwxP%2Di8K7BI5pugpQ). Hay que descomprimirlo.
2. **Crear la carpeta `librerias/`** en la raíz del proyecto, junto a `build.gradle`, y poner ahí los `.jar`.
3. **Comentar en `build.gradle` las dependencias remotas** de esas librerías: son dos líneas de `implementation`.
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
    //implementation("com.avaldigitallabs.lib:dale-pasarela-commons:${dalePasarelaCommonsLibVersion}")
    // ...
    /*implementation("com.avaldigitallabs.dale:commons-dale-security:${commonsDaleSecurityVersion}")
            {
                exclude group: 'io.micronaut', module: 'micronaut-bom'
            }*/
    // ...

    implementation name: 'dale-pasarela-commons-1.1.0-6', ext: 'jar'
    implementation name: 'commons-dale-security-1.0.1', ext: 'jar'
}
```

Se usa la versión que indica `gradle.properties`; si ese `.jar` no está disponible, la más reciente que compila con el servicio. Hoy difiere una:

- `dale-pasarela-commons`: `gradle.properties` pide 1.1.0-5-1 y se usa 1.1.0-6. La 1.2.0 es más reciente, pero no compila: ya no trae la clase `Util` que importa `TokenUtil`. [gradle.properties · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/gradle.properties#L16), [TokenUtil.java · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/csc/util/TokenUtil.java#L12)

Con 1.1.0-6 el proyecto compila y pasan todas sus pruebas.

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/.gitignore#L150)

## Configuración mínima

Lo que el servicio necesita en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS` o con la propiedad de sistema `micronaut.environments`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, y para escribir en la tabla de datos volátiles. Ver [Datos](../arquitectura/datos.md).
- **Región de AWS** para la carga del arranque: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). La consulta de la lista y la escritura en DynamoDB no la usan: su región, `us-east-2`, está fija en la librería. [AwsConfiguration.java · 37-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L37-L38), `Constant.class` y `AwsConfiguration.class` en `dale-pasarela-commons-1.1.0-6.jar`

> **Por validar.** Qué perfil o rol de AWS usa un desarrollador para leer Parameter Store y escribir en la tabla desde su equipo: el repositorio no lo dice.

Con la carga de Parameter Store apagada (`micronaut.config-client.enabled` en `false`), el servicio arranca y responde `GET /health`, pero el endpoint falla. Comprobado arrancándolo sin acceso a AWS. Ver [qué pasa si falta una propiedad](../configuracion/index.md#flujo).

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README solo explica cómo construir (`./gradlew clean build`) y probar (`./gradlew clean test`). [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L5), [build.gradle · 12-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L12-L14), [README.md · 34-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/README.md#L34-L44)

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `payment-methods.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.ms.infrastructure.configuration.Application` (`mainClassName` de `build.gradle`) [build.gradle · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L13) |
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

El servicio escucha en dos puertos, los de Micronaut, porque ningún archivo de `src/` los cambia: 8080 para HTTP y 8443 para HTTPS, con un certificado que él mismo genera. Si están ocupados, se cambian con `MICRONAUT_SERVER_PORT` y `MICRONAUT_SERVER_SSL_PORT`. [application.yml · 4-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L4-L8)

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 con `{"status":"UP"}`. El endpoint existe porque el proyecto incluye `micronaut-management`, que lo activa por defecto. La línea `micronaut.endpoints.health.enabled` de `application.yml` no cambia nada: ver [Inconsistencias](../configuracion/inconsistencias.md). [build.gradle · 46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L46)

Las pruebas no necesitan nada de esto: su `bootstrap.yml` apaga Parameter Store. [bootstrap.yml (test) · 4-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/test/resources/bootstrap.yml#L4-L11)

> **Importante.** Cada consulta correcta que se haga en local escribe en la tabla real `dale-volatile_data` de la cuenta de AWS a la que apuntan las credenciales, y reemplaza la copia que había. [CommonUtil.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L43-L46)

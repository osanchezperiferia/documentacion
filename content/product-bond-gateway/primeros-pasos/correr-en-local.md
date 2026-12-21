---
title: Correr en local
summary: Qué hace falta para levantar Product Bond Gateway en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar Product Bond Gateway en un equipo de desarrollo hacen falta Java 11, unas librerías internas del equipo y permisos para entrar a AWS. No basta con clonar el repositorio y ejecutarlo: el proyecto no compila sin esas librerías, que no se descargan solas. Al arrancar pide su configuración a AWS, así que sin permisos no arranca. Redis no hace falta para arrancar, pero sí para atender una petición.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [gradle.properties · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/gradle.properties#L11), [build.gradle · 137-140](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L137-L140) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/gradle/wrapper/gradle-wrapper.properties#L3) |
| Acceso a AWS | Leer y descifrar los parámetros de Parameter Store, usar las dos tablas de DynamoDB y la llave de KMS que cifra sus datos, y escribir en las colas de SQS | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L6-L13), [AwsConfiguration.java · 49-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L49-L77), [AwsConfiguration.java · 85-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L85-L101) |
| Acceso a Redis | Atender [Solicitar vinculación](../api/vinculacion/solicitar-vinculacion.md): el servicio lee la caché del usuario en cada petición y la caché de comercios al enviar los correos. El servicio arranca sin Redis | [ProductBondService.java · 80-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L80-L99), [RequiredValueExceptionHandler.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L51), [NotificationService.java · 134-136](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L134-L136) |
| Librerías internas | Compilar: el código usa cinco librerías `com.avaldigitallabs.lib` que no están en Maven Central. Ver [Librerías internas](#librerías-internas) | [build.gradle · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L20-L22), [build.gradle · 39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L39), [build.gradle · 56-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L56-L68) |

Ninguna pieza se conecta a Redis al arrancar. La librería `dale-portal-lib-redis-utilities` abre una conexión `Jedis` en cada lectura y la cierra al terminar, en `UserCacheJedis` y `CommerceCacheJedis`. Ninguna de las dos clases tiene `@Context`, y el servicio no tiene listeners de colas que las creen al arrancar (comprobado en esos `.class` del `.jar` 3.6.0-0.18). [UserCacheImpl.java · 17-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L17-L31), [CommerceProfileImpl.java · 17-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L17-L30)

## Librerías internas

`build.gradle` pide estas cinco librerías del equipo:

| Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.2-3` | La anotación `@LoggingIn`, que escribe en el log la entrada del endpoint. Se agrega con `inpath`, que es como el plugin de AspectJ la teje en el código | [build.gradle · 7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L7), [build.gradle · 39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L39), [ProductBondController.java · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L56) |
| `com.avaldigitallabs.lib:dale-pasarela-commons:1.1.0-5-1` | `DaleNotification`, que deja los correos en la cola de notificaciones. La clase principal importa su paquete al arrancar | [gradle.properties · 15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/gradle.properties#L15), [build.gradle · 56-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L56-L59), [Application.java · 22-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L22-L24), [NotificationAdapter.java · 29-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L29-L36) |
| `com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:3.6.0-0.21` | `RSADecryptionService`, que descifra el correo y el celular del contacto, y el filtro de sesión con `SessionBean`, que da el comercio del token | [gradle.properties · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/gradle.properties#L21), [build.gradle · 60-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L60-L62), [RSADecryptionLibrary.java · 18-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/RSADecryptionLibrary.java#L18-L39), [ProductBondService.java · 119-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L119-L131) |
| `com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:3.6.0-0.7` | `UserDataService` y `CommerceDataService`, que leen las cachés del usuario y de comercios | [gradle.properties · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/gradle.properties#L22), [build.gradle · 63-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L63-L65), [UserCacheImpl.java · 21-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L21-L31), [CommerceProfileImpl.java · 21-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L21-L30) |
| `com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:3.0.0-0.3` | `AnalyticMessageService`, que deja los eventos de analítica en su cola | [gradle.properties · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/gradle.properties#L16), [build.gradle · 66-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L66-L68), [AnalyticsEventRequestGatewayAdapter.java · 29-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L29-L37) |

Hay que hacer este procedimiento porque esas librerías no están en Maven Central, y Maven Central es el único repositorio que declara `build.gradle`. Sin él, Gradle no las encuentra y el proyecto no compila. [build.gradle · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L20-L22)

1. **Conseguir los `.jar`** de las librerías: vienen en el archivo `Librerias.7z`, en el SharePoint del Portal GOU, en la carpeta [Documentos compartidos › General › EPD - AvalPay(GOU) › Backend › Fuentes](https://periferiaitgroup.sharepoint.com/sites/PortalGOU/Documentos%20compartidos/Forms/AllItems.aspx?id=%2Fsites%2FPortalGOU%2FDocumentos%20compartidos%2FGeneral%2FEPD%20%2D%20AvalPay%28GOU%29%2FBackend%2FFuentes&sortField=Created&isAscending=false&viewid=a15b782f%2De99a%2D4146%2D951f%2D95daa5c20793&sharingv2=true&fromShare=true&at=9&CID=bfb83293%2Dca30%2D4d9a%2D9d27%2D0703a462d27d&FolderCTID=0x012000D813D0A17C6B494DBC249956AC7A41B1&pageCorrelationId=afb70ea2%2Df025%2Db000%2Dc29b%2De1b686ae873d&timeStamp=1778597912163&share=cgo9UwlvxgE5R5MT1vISD6nREgUDukZBvfwxP%2Di8K7BI5pugpQ). Hay que descomprimirlo.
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
    //inpath("com.avaldigitallabs.lib:dale-pasarela-application-log:1.0.2-3")
    // ...
    /*implementation("com.avaldigitallabs.lib:dale-pasarela-commons:${dalePasarelaCommonsLibVersion}")
        {
            exclude group: 'io.micronaut', module: 'micronaut-bom'
        }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-encryption-utilities:${dalePortalLibEncryptionUtilities}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-redis-utilities:${dalePortalLibCache}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    /*implementation ("com.avaldigitallabs.lib:dale-portal-lib-analytics-queuer:${dalePortalLibAnalyticsQueuerVersion}"){
        exclude group: 'io.micronaut', module: 'micronaut-bom'
    }*/
    // ...

    implementation name: 'dale-pasarela-commons-1.1.0-5', ext: 'jar'
    implementation name: 'dale-pasarela-application-log-1.0.2-3', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.26', ext: 'jar'
    implementation name: 'dale-portal-lib-encryption-utilities-3.6.0-0.19', ext: 'jar'
    implementation name: 'dale-portal-lib-redis-utilities-3.6.0-0.18', ext: 'jar'
    implementation name: 'dale-portal-lib-analytics-queuer-3.0.0-0.3', ext: 'jar'
}
```

Se usa la versión que indica `build.gradle`; si ese `.jar` no está disponible, la más reciente de esa librería. Hoy difieren tres:

- `dale-pasarela-commons`: `gradle.properties` pide 1.1.0-5-1 y se usa 1.1.0-5.
- `dale-portal-lib-redis-utilities`: pide 3.6.0-0.7 y se usa 3.6.0-0.18.
- `dale-portal-lib-encryption-utilities`: pide 3.6.0-0.21 y se usan dos `.jar`, 3.6.0-0.26 y 3.6.0-0.19.

La librería de cifrado necesita dos `.jar` porque ninguna versión disponible trae las dos clases que usa el código. `RSADecryptionService`, en el paquete `com.avaldigitallabs.lib.service`, solo está en la 0.19. `SessionBean`, en `com.avaldigitallabs.lib.filter.token`, solo está desde la 0.25. Con los dos `.jar` compila y corren las pruebas. [RSADecryptionLibrary.java · 18-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/RSADecryptionLibrary.java#L18-L39), [ProductBondService.java · 119-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L119-L131)

> **Por validar.** Qué versión de `dale-portal-lib-encryption-utilities` trae juntas `com.avaldigitallabs.lib.service.RSADecryptionService` y `com.avaldigitallabs.lib.filter.token.SessionBean`. La 3.6.0-0.21 que pide `gradle.properties` no está en `Librerias.7z`.

Además, `dale-pasarela-application-log` deja de ir por `inpath` y va como `implementation`: AspectJ no la teje, y en local no sale en el log la línea `Start ->` de `@LoggingIn`.

> **Advertencia.** Este cambio es solo para correr en local. La carpeta `librerias/` y el cambio de `build.gradle` no se suben al repositorio. `.gitignore` ya ignora los `.jar`, pero `build.gradle` aparece como modificado: no lo incluyas en un commit. [.gitignore · 150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/.gitignore#L150)

Con las librerías en su lugar, `./gradlew clean test` compila y corre 75 pruebas. Cuatro fallan, todas en `ProductBondServiceTest`: usan `Mockito.mockStatic`, que necesita `mockito-inline`, y el proyecto solo declara `mockito-core`. [ProductBondServiceTest.java · 60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/test/java/com/avaldigitallabs/ms/domain/service/ProductBondServiceTest.java#L60), [build.gradle · 76-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L76-L78)

## Configuración mínima

Lo que el servicio necesita al arrancar en un equipo de desarrollo. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Entorno `ec2` activo**, para que se cargue Parameter Store. Fuera de AWS, Micronaut no lo detecta: hay que activarlo con la variable `MICRONAUT_ENVIRONMENTS` o con la propiedad de sistema `micronaut.environments`.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de Parameter Store. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L13)
- **Credenciales de AWS** con permiso para leer y descifrar los parámetros, usar las tablas de DynamoDB, usar la llave de KMS de `aws.params.keyArn` y escribir en las colas de SQS. [AwsConfiguration.java · 49-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L49-L77), [ParameterStoreImpl.java · 20-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L20-L27)
- **Región de AWS**: define `AWS_REGION` o tenla en el perfil de AWS (`~/.aws/config`). El cliente de Parameter Store de Micronaut toma la región de esa cadena estándar del SDK. Las lecturas directas de Parameter Store del servicio usan siempre `us-east-2`, la constante `DEFAULT_REGION` de la librería commons. [AwsConfiguration.java · 95-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L95-L101)
- **Redis no hace falta para arrancar**, pero sí para atender una petición. Ver [Requisitos](#requisitos).

> **Por validar.** Cómo se llega a Redis desde un equipo local (VPN, túnel u otro acceso de red).

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README solo enlaza la documentación de Micronaut y no trae comandos. [build.gradle · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L5), [build.gradle · 13-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L13-L15), [README.md · 1-6](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/README.md#L1-L6)

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `product-bond-gateway.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.ms.infrastructure.configuration.Application` (`mainClassName` de `build.gradle`) [build.gradle · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L14) |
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

El servicio escucha en el puerto 8080, el de Micronaut, porque ningún archivo de `src/main` lo cambia. Si el puerto está ocupado, se cambia con `MICRONAUT_SERVER_PORT`.

Para comprobar que respondió, pide `GET /health` al puerto del servicio: responde HTTP 200 cuando el servicio está arriba. El endpoint existe porque el proyecto incluye `micronaut-management` y `application.yml` lo activa. [build.gradle · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L50), [application.yml · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L18-L20)

Las pruebas no necesitan nada de esto: su `bootstrap.yml` apaga Parameter Store. [bootstrap.yml (test) · 1-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/test/resources/bootstrap.yml#L1-L11)

> **Importante.** El servicio no lee colas, así que en local no consume mensajes de nadie. Sí escribe: una petición exitosa deja correos reales en la cola de notificaciones y eventos en la cola de analítica del ambiente al que apunta. [NotificationAdapter.java · 52-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L52-L61), [AnalyticsEventRequestGatewayAdapter.java · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L64)

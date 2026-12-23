---
title: Correr en local
summary: Qué hace falta para levantar Notificación Vinculación EKS en un equipo de desarrollo, cómo arrancarlo y cómo comprobar que respondió.
---
# Correr en local

Para levantar Notificación Vinculación EKS en un equipo de desarrollo basta con Java 11 y el repositorio: arranca sin AWS y sin librerías internas. Pero clonar y ejecutar no es suficiente para probarlo con tranquilidad. Los archivos del repositorio apuntan a un ambiente real, así que antes de llamar a la API conviene cambiar esas direcciones.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio: el proyecto fija la versión 11 | [build.gradle · 94-97](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L94-L97) |
| Gradle wrapper (`gradlew`, Gradle 6.8.3) | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/gradle/wrapper/gradle-wrapper.properties#L3) |
| Internet, la primera vez | Descargar Gradle y las dependencias, que están en Maven Central | [build.gradle · 18-20](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L18-L20) |
| Acceso a AWS | Opcional para arrancar. Hace falta para leer Parameter Store y para publicar en el tema SNS | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/bootstrap.yml#L4-L13), [SnsFactory.java · 24-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/aws/SnsFactory.java#L24-L28) |
| Acceso a Commerce Management | Opcional para arrancar. Lo necesita [Notificar vinculación](../api/vinculacion/notificar-vinculacion.md) para buscar el comercio | [CommerceHttpClient.java · 19-24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/CommerceHttpClient.java#L19-L24) |

El proyecto no usa librerías internas: todas sus dependencias se descargan de repositorios públicos. Se comprobó compilándolo con JDK 11. [build.gradle · 39-69](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L39-L69)

Si el equipo tiene otra versión de Java por defecto, `JAVA_HOME` debe apuntar a un JDK 11 antes de usar `gradlew`.

## Configuración mínima

No hay variables obligatorias para arrancar. Cómo se carga cada fuente está en [Cómo se carga](../configuracion/index.md).

- **Sin variables**, el servicio usa solo los archivos del repositorio y no consulta Parameter Store. [application.yml · 1-43](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L1-L43)
- **`SERVICES_COMMERCE_MANAGEMENT_HOST`** cambia la dirección de Commerce Management. Sirve para apuntar a un servicio simulado en el propio equipo. Micronaut la convierte en `services.commerce-management.host`. [CommerceHttpClient.java · 19](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/CommerceHttpClient.java#L19)
- **`AWS_SNS_TOPIC_ARN`** cambia el tema SNS en el que se publica. Micronaut la convierte en `aws.sns.topic-arn`. [SnsConfiguration.java · 20-27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/aws/SnsConfiguration.java#L20-L27)
- **Credenciales de AWS** con permiso para publicar en ese tema. Sin ellas, la API responde HTTP 201 igual y el error solo queda en el log. [SnsProducerAdapter.java · 57-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L57-L59)

Para usar la configuración de Parameter Store hacen falta tres cosas más:

- **Entorno `ec2` activo**, con la variable `MICRONAUT_ENVIRONMENTS`. Fuera de AWS, Micronaut no lo detecta.
- **`DALE_ENVIRONMENT`**, para elegir la ruta de los parámetros. Sin ella se usa el valor por defecto de `bootstrap.yml`. [bootstrap.yml · 13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/bootstrap.yml#L13)
- **Región y credenciales de AWS** con permiso para leer y descifrar los parámetros. La región va en `AWS_REGION` o en el perfil de AWS. Sin región, o con credenciales inválidas, el servicio no arranca: se comprobó arrancándolo.

Las variables están explicadas en [Archivos y variables](../configuracion/archivos-y-variables.md#variables-de-entorno).

## Arrancar y comprobar

El plugin `io.micronaut.application` y la clase principal de `build.gradle` permiten iniciar el servicio con `run`. El README solo explica cómo construir (`./gradlew clean build`) y probar (`./gradlew clean test`). [build.gradle · 3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L3), [build.gradle · 9-11](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L9-L11), [README.md · 26-36](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/README.md#L26-L36)

### Desde IntelliJ IDEA

Se crea una configuración de tipo Application en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11, el mismo de la tabla de [Requisitos](#requisitos) |
| Classpath del módulo | `dale-pagos-backend-dale-notificacion-vinculacion.main` (`rootProject.name` de `settings.gradle`) [settings.gradle · 1](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/settings.gradle#L1) |
| Clase principal | `com.avaldigitallabs.dale.infraestructure.configuration.Application` (`mainClass` de `build.gradle`) [build.gradle · 10](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L10) |
| Directorio de trabajo | La raíz del repositorio |
| Variables de entorno | Las del bloque de abajo |

**Estructura · variables de entorno en IntelliJ**

```text
SERVICES_COMMERCE_MANAGEMENT_HOST=http://localhost:8081;AWS_SNS_TOPIC_ARN=arn:aws:sns:us-east-1:000000000000:tema-de-prueba
```

Los dos valores son de ejemplo: la dirección de un servicio simulado en el propio equipo y un tema SNS que no existe. Con ese tema la publicación falla, el error queda en el log y la API responde HTTP 201 igual. Para usar Parameter Store se agregan `MICRONAUT_ENVIRONMENTS=ec2`, `DALE_ENVIRONMENT=<ambiente>` y `AWS_REGION=<región>`, separadas por punto y coma.

Al ejecutar debe responder `GET /health`, igual que desde la terminal.

**Linux o macOS (bash)**

```bash
export JAVA_HOME=<ruta del JDK 11>
export SERVICES_COMMERCE_MANAGEMENT_HOST=http://localhost:8081
export AWS_SNS_TOPIC_ARN=arn:aws:sns:us-east-1:000000000000:tema-de-prueba
./gradlew run
```

**Windows (PowerShell)**

```powershell
$env:JAVA_HOME="<ruta del JDK 11>"
$env:SERVICES_COMMERCE_MANAGEMENT_HOST="http://localhost:8081"
$env:AWS_SNS_TOPIC_ARN="arn:aws:sns:us-east-1:000000000000:tema-de-prueba"
.\gradlew.bat run
```

El servicio escucha en el puerto 8080, que fija `application.yml`. Si está ocupado, se cambia con `MICRONAUT_SERVER_PORT`. [application.yml · 4-5](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L4-L5)

Para comprobar que respondió, pide `GET /health` a ese puerto: responde HTTP 200 con `{"status":"UP"}`. El endpoint existe porque el proyecto incluye `micronaut-management`, que lo activa por defecto. [build.gradle · 52](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L52)

Las pruebas no necesitan AWS: su `bootstrap.yml` no activa la configuración distribuida, y usan un cliente de SNS simulado. [bootstrap.yml (test) · 1-3](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/test/resources/bootstrap.yml#L1-L3), [ProducerNotifyPortTest.java · 73-76](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/test/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/ProducerNotifyPortTest.java#L73-L76)

> **Importante.** Sin cambiar nada, `application.yml` apunta a un Commerce Management y a un tema SNS de un ambiente. Una llamada a `POST /v1/bonding` consulta ese servicio y, si hay credenciales de AWS con permiso, publica un mensaje real. Los comandos de arriba cambian los dos valores. Con Parameter Store activo no protegen: si tiene esas propiedades, ganan las suyas (ver [Flujo](../configuracion/index.md#flujo)). [application.yml · 25-34](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L25-L34)

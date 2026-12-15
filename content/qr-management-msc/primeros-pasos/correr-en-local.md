---
title: Correr en local
summary: Qué hace falta para levantar QR Management MSC en un equipo de desarrollo, cómo preparar las librerías internas y cómo comprobar que arrancó.
---
# Correr en local

Para levantar QR Management MSC hacen falta Java 11, las librerías internas incluidas en el repositorio y acceso a AWS. No basta con ejecutar Gradle: el servicio busca parámetros externos al arrancar y crea clientes para AWS.

## Requisitos

| Requisito | Para qué | Evidencia |
|---|---|---|
| Java 11 | Compilar y correr el servicio. El proyecto fija Java 11 para el código fuente y destino | [build.gradle · 184-186](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L184-L186) |
| Gradle wrapper, Gradle 6.8.3 | Construir, probar y arrancar sin instalar Gradle | [gradle-wrapper.properties · 3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/gradle/wrapper/gradle-wrapper.properties#L3) |
| Credenciales de AWS | Leer Parameter Store, usar DynamoDB, SQS y S3 | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L4-L13), [DynamodbConfiguration.java · 30-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L30-L39) |
| Acceso a Redis | Ejecutar el proceso de generación QR, que consulta el perfil del comercio | [CommerceProfileRedisDao.java · 41-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L41-L55) |
| Librerías internas | Compilar las anotaciones de traza, cifrado, analítica y registro de errores | [build.gradle · 108-112](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L108-L112) |

## Librerías internas

El repositorio ya contiene los `.jar` en `librerias/` y `build.gradle` los carga desde `flatDir`. No hace falta cambiar dependencias para compilar en local.

| Librería | Para qué la usa el servicio | Evidencia |
|---|---|---|
| `dale-pasarela-application-log-1.0.7-0.jar` | Trazas de entrada, salida y métodos | [build.gradle · 108](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L108) |
| `dale-pasarela-commons-1.1.0-6.jar` | Tipos y servicios usados por integraciones internas | [build.gradle · 109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L109) |
| `dale-portal-lib-encryption-utilities-3.6.0-0.19.jar` | Descifrado AES y RSA | [build.gradle · 110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L110) |
| `dale-portal-lib-analytics-queuer-3.6.0-0.5.jar` | Envío de eventos de analítica | [build.gradle · 111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L111) |
| `dale-portal-lib-error-event-logs-1.0.12.jar` | Registro de eventos de error | [build.gradle · 112](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L112) |

> **Advertencia.** Las librerías ya están en el repositorio. Si se sustituyen para una prueba local, no se suben los `.jar` ni cambios de `build.gradle` al repositorio.

## Configuración mínima

El servicio busca su configuración externa en Parameter Store bajo una ruta que depende de `DALE_ENVIRONMENT`. También necesita credenciales AWS para llegar a esos parámetros y a los servicios de AWS.

> **Por validar.** El perfil, la VPN o el mecanismo de credenciales AWS que debe usar un equipo local.

> **Por validar.** Cómo se llega a Redis desde un equipo local.

El detalle de propiedades está en [Configuración](../configuracion/index.md).

## Arrancar y comprobar

### Desde IntelliJ IDEA

Crea una configuración de tipo **Application** en Run → Edit Configurations.

| Campo | Valor |
|---|---|
| SDK | Java 11 |
| Classpath del módulo | `dale-portal-backend-qr-management-msc.main` | 
| Clase principal | `com.avaldigitallabs.commerceportal.ms.Application` |
| Directorio de trabajo | La raíz del repositorio |
| Variables de entorno | `DALE_ENVIRONMENT=<ambiente>` y, si hace falta, `AWS_REGION=<región>` |

Las librerías ya están disponibles en `librerias/`. Importa el proyecto como Gradle y deja que IntelliJ sincronice el archivo `build.gradle`.

**Linux o macOS, bash**

```bash
export DALE_ENVIRONMENT=<ambiente>
./gradlew run
```

**Windows, PowerShell**

```powershell
$env:DALE_ENVIRONMENT="<ambiente>"
.\gradlew.bat run
```

El servicio usa el puerto 8080 si ninguna fuente de configuración lo cambia. Para comprobar que arrancó, pide `GET /health`. El proyecto activa el endpoint de salud y usa `micronaut-management`.

[application.yml · 7-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L7-L9), [build.gradle · 45-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L45-L50)

> **Importante.** Con `micronaut.jms.sqs.enabled` en `true`, el servicio escucha la cola configurada y puede consumir mensajes reales. [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L10-L12)

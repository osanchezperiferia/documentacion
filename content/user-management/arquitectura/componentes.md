---
title: Organización del código
summary: Cómo está ordenado el código de User Management en anillos hexagonales y en qué orden los recorre una petición.
---
# Organización del código

Esta página muestra cómo está ordenado por dentro el código de User Management: qué parte recibe el trabajo, qué parte tiene las reglas del negocio y qué parte habla con los demás sistemas. Sirve para saber dónde buscar o dónde poner un cambio sin mezclar esas partes.

Vista de componentes, C4 nivel 3. El estilo de arquitectura está en [Estilo de arquitectura](index.md#estilo-de-arquitectura), y dónde no se cumple, en [Desviaciones del estilo](desviaciones.md).

## Estructura hexagonal

El código se reparte en cuatro anillos. Las flechas llenas son dependencias que respetan la regla: apuntan hacia el dominio, en el centro. Las punteadas marcan dependencias que la rompen.

```mermaid
flowchart TB
  accTitle: Estructura hexagonal de User Management
  accDescr: Los cuatro anillos del código y hacia dónde van sus dependencias
  subgraph ENT["Entrada"]
    CTL["Controladores"]
  end
  subgraph APP["Aplicación"]
    HDL["Handlers"]
    ORQ["Orquestador del registro"]
    FAC["Factories"]
  end
  subgraph DOM["Dominio"]
    SVC["Servicios de dominio"]
    PRT["Puertos (interfaces)"]
    MOD["Modelos"]
  end
  subgraph INF["Infraestructura"]
    ADP["Adaptadores"]
    PAR["Parámetros"]
  end
  CTL -->|"1. Usa"| HDL
  HDL -->|"2. Usa"| ORQ
  ORQ -->|"3. Usa"| FAC
  ORQ -->|"4. Usa"| SVC
  HDL -->|"5. Usa"| PRT
  SVC -->|"6. Usa"| PRT
  FAC -->|"7. Usa"| MOD
  ADP -->|"8. Implementa"| PRT
  SVC -.->|"9. Desviación"| FAC
  FAC -.->|"10. Desviación"| PAR
  HDL -.->|"11. Desviación"| PAR
```

**Paso a paso del diagrama**

1. Los controladores solo reciben la petición y le pasan el trabajo a un handler. [SignUpController.java · 31-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L31-L34)
2. Los dos handlers de registro llaman al mismo orquestador y le dicen cómo armar el perfil. [SignUpHandler.java · 22-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpHandler.java#L22-L29), [SignUpLegalHandler.java · 26-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpLegalHandler.java#L26-L38)
3. El orquestador pide a las factories el cuerpo descifrado y la notificación. [UnifiedSignUpOrchestrator.java · 37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L37), [UnifiedSignUpOrchestrator.java · 60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L60)
4. También llama a los servicios de dominio que generan la contraseña y el alias y crean al usuario afuera. [UnifiedSignUpOrchestrator.java · 39-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L39-L52)
5. Los handlers de consulta, estado y borrado llaman al puerto del repositorio directamente. [QueryIndexHandler.java · 15-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryIndexHandler.java#L15-L22), [DeleteUserHandler.java · 17-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/DeleteUserHandler.java#L17-L22)
6. El servicio de dominio pide lo externo a través de un puerto, una interfaz del dominio. [SignUpService.java · 16-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L16-L31), [LegalPersonService.java · 23-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/LegalPersonService.java#L23-L28)
7. Las factories arman modelos del dominio. [ProfileBodyFactory.java · 15-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/ProfileBodyFactory.java#L15-L30)
8. Un adaptador de infraestructura implementa el puerto: la dependencia apunta hacia el dominio. [QueryProfileDynamoRepository.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L25)
9. `SignUpService`, del dominio, usa `SignUpBodyFactory`, de aplicación. [SignUpService.java · 3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L3). Ver [Desviaciones del estilo](desviaciones.md).
10. Tres factories leen propiedades de clases de infraestructura. [LegalPersonHeadersFactory.java · 6](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/LegalPersonHeadersFactory.java#L6), [NaturalPersonRequestHeadersFactory.java · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NaturalPersonRequestHeadersFactory.java#L14), [NotificationFactory.java · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/NotificationFactory.java#L5)
11. `NaturalPersonHandler` también. [NaturalPersonHandler.java · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/NaturalPersonHandler.java#L11)

## Cómo recorre una petición el código

El diagrama usa como ejemplo [Registrar usuario](../api/registro/registrar-usuario.md).

```mermaid
flowchart TD
  accTitle: Capas del código de User Management
  accDescr: El recorrido de una petición desde los filtros hasta los sistemas externos, la tabla y la cola
  CLI["Cliente de la API"]
  FIL["Filtros"]
  CTL["Controlador"]
  HDL["Handler"]
  ORQ["Orquestador"]
  SVC["Servicios de dominio"]
  PRT["Puertos"]
  ADP["Adaptadores y clientes<br/>de Micronaut"]
  EXT["Servicios externos"]
  TAB[("Tabla de usuarios")]
  COL[["Cola de notificaciones"]]
  ERR["Error de Micronaut"]
  CLI -->|"1. HTTP"| FIL
  FIL -->|"2. Pasa la petición"| CTL
  CTL -->|"3. Delega"| HDL
  HDL -->|"4. Entrega la petición"| ORQ
  ORQ -->|"5. Llama"| SVC
  SVC -->|"6. Pide por el puerto"| PRT
  ORQ -->|"7. Pide por el puerto"| PRT
  PRT -->|"8. Lo implementan"| ADP
  ADP -->|"9. HTTP"| EXT
  ADP -->|"10. Guarda"| TAB
  ADP -->|"11. Escribe"| COL
  ORQ -.->|"12. Excepción no controlada"| ERR
```

**Paso a paso del diagrama**

1. La petición llega por HTTP. [SignUpController.java · 37-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L37-L39)
2. El filtro de traza le pone un `traceId`, y el [filtro de sesión](../api/index.md#filtro-de-sesión) descifra `idtoken` si llega. [TraceIdFilter.java · 19-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/events/TraceIdFilter.java#L19-L28)
3. El controlador pasa el body al handler. [SignUpController.java · 39-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L39-L40)
4. El handler llama al orquestador con la forma de armar el perfil. [SignUpHandler.java · 24-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/SignUpHandler.java#L24-L29)
5. El orquestador llama a los servicios de contraseña, de registro y de alias. [UnifiedSignUpOrchestrator.java · 39-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L39-L52)
6. `SignUpService` usa los puertos de SDS y de Cognito. [SignUpService.java · 16-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/SignUpService.java#L16-L31)
7. El orquestador guarda el perfil y envía la notificación por sus puertos. [UnifiedSignUpOrchestrator.java · 56-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L56-L61)
8. `UserProfileDynamoRepository` implementa el puerto de la tabla. Los clientes HTTP y los de las colas los genera Micronaut. [UserProfileDynamoRepository.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L18), [SDSSignUpApi.java · 9-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/SDSSignUpApi.java#L9-L13), [NotificationProducerPort.java · 18-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/NotificationProducerPort.java#L18-L22)
9. Las llamadas a SDS y a Cognito salen por HTTP. [SDSSignUpApi.java · 12-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/SDSSignUpApi.java#L12-L13), [CognitoSignUpApi.java · 11-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/api/CognitoSignUpApi.java#L11-L12)
10. El perfil se guarda en DynamoDB. [UserProfileDynamoRepository.java · 40-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L40-L66)
11. El mensaje queda en la cola de notificaciones. [NotificationProducerPort.java · 21-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/NotificationProducerPort.java#L21-L22)
12. No hay manejadores de excepciones propios: lo que no se atrapa termina en el error 500 de Micronaut. Ver [Cómo responde la API](../api/index.md#cómo-responde-la-api).

## Capas

| Capa | Anillo | Carpeta | Qué hace |
|---|---|---|---|
| Filtro | Entrada | `infraestructure/configuration/events` | Pone el `traceId` en el log |
| Controlador | Entrada | `infraestructure/entry` | Recibe la petición y la pasa al handler |
| Handler | Aplicación | `application/handler` | Coordina el caso de uso. Los dos registros comparten `UnifiedSignUpOrchestrator` |
| Factory | Aplicación | `application/factory` | Arma cabeceras, cuerpos, perfiles y respuestas |
| Estrategia | Aplicación | `application/strategy` | Interfaz `SignUpStrategy`: cómo se arma el perfil y qué se hace después de guardarlo |
| Servicio | Dominio | `domain/service` | Genera la contraseña y el alias, crea al usuario afuera y valida lo que responden los servicios de personas |
| Puerto | Dominio | `domain/port` | Interfaz de lo que el dominio pide afuera |
| Adaptador | Infraestructura | `infraestructure/adapter` | Clientes HTTP con certificado, repositorios de DynamoDB, Redis, cifrado y tokens |
| Configuración | Infraestructura | `infraestructure/configuration` | Cliente de SQS, clientes HTTP, certificados y tiempos de espera |

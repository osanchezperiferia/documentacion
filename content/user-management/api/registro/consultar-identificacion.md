---
title: Consultar identificación
summary: Da el tipo y el número de documento de un usuario, cifrados, buscado por su alias.
---
# Consultar identificación

Da el documento de identidad de un usuario del portal a partir de su alias. El tipo y el número salen cifrados con RSA.

`GET /signup/query/identification`

## Entrada

No recibe body.

### Cabeceras

Es obligatoria: si falta, Micronaut responde HTTP 400 sin llegar al controlador. [SignUpController.java · 62-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L62-L65)

| Nombre | Dónde | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|---|
| `alias` | Cabecera | Texto | Sí | Alias del usuario, sin cifrar | `aperez0000` |

**Entrada · lo que recibe**

```
GET /signup/query/identification
alias: aperez0000
```

## Salida

No atrapa errores: los suyos salen como HTTP 500 con el JSON de Micronaut. Ver [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Cuándo ocurre |
|---|---|
| 200 | El usuario existe. `code` es `"200"` |
| 400 | Falta la cabecera `alias`. JSON de Micronaut |
| 500 | Ningún usuario tiene ese alias. Mensaje: `Alias creator not found` |
| 500 | Falló la consulta a la tabla. Mensaje: `Error querying user profile by alias in database` |
| 500 | Falló el cifrado |

[QueryIdentifierHandler.java · 23-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryIdentifierHandler.java#L23-L36), [QueryProfileDynamoRepository.java · 140-142](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L140-L142), [RSAEncryptionLibrary.java · 18-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L18-L22)

| Campo | Tipo | Qué es |
|---|---|---|
| `code` | Texto | Siempre `200` |
| `documentNumber` | Texto | Número de documento, cifrado con RSA |
| `documentType` | Texto | Tipo de documento, cifrado con RSA |

[DocumentResponseDto.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/DocumentResponseDto.java#L8-L12)

El modelo tiene además `alias`, que nunca se llena. [DocumentResponseDto.java · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/DocumentResponseDto.java#L12)

### Ejemplos

**Salida · lo que responde** cuando el usuario existe:

```json
{
  "code": "200",
  "documentNumber": "<documento cifrado con RSA>",
  "documentType": "<tipo de documento cifrado con RSA>"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consultar identificación
  autonumber
  participant C as Cliente
  participant S as User Management
  participant T as Tabla de usuarios
  C->>S: GET con la cabecera
  S->>T: Busca al usuario por su alias
  T-->>S: Perfil, o nada
  alt No existe
    S-->>C: HTTP 500
  else Existe
    S->>S: Cifra el número y el tipo de documento
    S-->>C: HTTP 200 con los dos datos cifrados
  end
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` y el controlador llama al handler. [SignUpController.java · 62-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L62-L65)
2. Busca la fila por el alias en `alias-index`. [QueryProfileDynamoRepository.java · 111-117](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L111-L117) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
3. Toma la primera fila que devuelve el índice. [QueryProfileDynamoRepository.java · 117-118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L117-L118)
4. Si no hay ninguna, responde HTTP 500. [QueryIdentifierHandler.java · 23-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryIdentifierHandler.java#L23-L26)
5. Cifra el número y el tipo con la librería interna. [QueryIdentifierHandler.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryIdentifierHandler.java#L29-L30), [RSAEncryptionLibrary.java · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L18-L20)
6. Responde los dos datos. [QueryIdentifierHandler.java · 32-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryIdentifierHandler.java#L32-L36)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de Consultar identificación
  A["Llega la petición"] --> B{"¿Trae la cabecera?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se pudo consultar la tabla?"}
  C -->|No| R500["HTTP 500 de Micronaut"]
  C -->|Sí| D{"¿Existe el usuario?"}
  D -->|No| R500B["HTTP 500, Alias creator not found"]
  D -->|Sí| E{"¿Se pudo cifrar?"}
  E -->|No| R500
  E -->|Sí| R200["HTTP 200 con los datos cifrados"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y llama al handler | [SignUpController.java · 62-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L62-L65) |
| Handler | Busca al usuario y cifra su documento | [QueryIdentifierHandler.java · 15-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryIdentifierHandler.java#L15-L36) |
| Repositorio | Consulta la tabla. Ver [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios) | [QueryProfileDynamoRepository.java · 107-142](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L107-L142) |
| Respuesta | `code`, `documentNumber` y `documentType` | [DocumentResponseDto.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/DocumentResponseDto.java#L8-L12) |

---
title: Listar bancos
summary: Devuelve la lista de códigos de banco configurada para persona natural o para persona jurídica, según la cabecera personType.
---
# Listar bancos

Devuelve los bancos que se pueden elegir según el tipo de persona: natural (`PN`) o jurídica (`PJ`). La lista no sale de una tabla: es un texto de configuración con los valores separados por comas.

`GET /v1/commerce/bank`

## Entrada

No lleva parámetros de ruta ni body.

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `personType` | Cabecera | Tipo de persona: `PN` o `PJ`, sin distinguir mayúsculas. Obligatoria: si falta, Micronaut responde HTTP 400. Micronaut también la acepta como `Person-Type`: `@Header` sin nombre busca el del parámetro y, si no está, su forma con guiones. [CommerceController.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceController.java#L26) | `PN` |

[CommerceController.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceController.java#L24-L28), [CommonConstant.java · 56-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L56-L57)

**Entrada · lo que recibe**

```
GET /v1/commerce/bank
personType: PN
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | `personType` es `PN` o `PJ`. Responde `banks` con la lista de la propiedad que corresponde |
| 200 | — | `personType` tiene otro valor. Responde solo `errorMessage`: `Invalid data parameter. Please provide either 'PN' or 'PJ'.` |
| 400 | — | Falta la cabecera `personType`. Responde Micronaut |

Un valor inválido no responde un código de error: responde HTTP 200 y el error va en el campo `errorMessage`. La respuesta no tiene `statusCode`. [BankHandler.java · 18-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BankHandler.java#L18-L25), [BankHandler.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BankHandler.java#L38-L42)

| Campo | Tipo | Qué es |
|---|---|---|
| `banks` | Lista de textos | Valores de la propiedad, separados por coma y sin espacios a los lados. Solo sale con `PN` o `PJ` |
| `errorMessage` | Texto | Mensaje de error. Solo sale con otro valor de `personType` |

Los campos nulos no se envían: la clase lleva `@JsonInclude(NON_NULL)`. [BanksResponseDto.java · 9-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/dto/BanksResponseDto.java#L9-L15)

### Ejemplos

**Salida · lo que responde** con `personType: PN`. Los códigos son de ejemplo:

```json
{
  "banks": ["0001", "0023", "0052"]
}
```

**Salida · lo que responde** con un valor distinto de `PN` o `PJ`: HTTP 200.

```json
{
  "errorMessage": "Invalid data parameter. Please provide either 'PN' or 'PJ'."
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de la lista de bancos por tipo de persona
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant P as Configuración
  C->>S: GET /v1/commerce/bank con la cabecera personType
  alt personType es PN o PJ
    S->>P: Lee commerce.validator.pn o commerce.validator.pj
    P-->>S: Texto con los bancos separados por coma
    S-->>C: HTTP 200 con banks
  else Otro valor
    S-->>C: HTTP 200 con errorMessage
  end
```

**Paso a paso del diagrama**

1. El cliente envía `personType`; el controlador lo pasa al handler. [CommerceController.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceController.java#L24-L28)
2. Con `PN` usa la propiedad `commerce.validator.pn`; con `PJ`, `commerce.validator.pj`. Las dos se cargan al arrancar. No están en `application.yml`: salen de Parameter Store. [BankHandler.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BankHandler.java#L19-L23), [ParametersCommerce.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/parameter/ParametersCommerce.java#L20-L24)
3. El valor es un texto con los bancos separados por coma. [ParametersCommerce.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/parameter/ParametersCommerce.java#L20-L24)
4. Parte el texto por comas, quita los espacios de cada valor y responde la lista en `banks`. No quita valores vacíos. [BankHandler.java · 27-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BankHandler.java#L27-L36)
5. Con otro valor responde `errorMessage`, sin `banks`. [BankHandler.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BankHandler.java#L38-L42)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al listar bancos
  A["Llega la petición"] --> B{"¿Trae personType?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Es PN?"}
  C -->|Sí| RPN["HTTP 200 con banks de commerce.validator.pn"]
  C -->|No| D{"¿Es PJ?"}
  D -->|Sí| RPJ["HTTP 200 con banks de commerce.validator.pj"]
  D -->|No| RERR["HTTP 200 con errorMessage"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /bank` con la cabecera `personType` | [CommerceController.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceController.java#L24-L28) |
| Handler | Elige la propiedad según `personType`, parte el texto y arma la respuesta | [BankHandler.java · 13-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/BankHandler.java#L13-L43) |
| Parámetros | Cargan `commerce.validator.pn` y `commerce.validator.pj` | [ParametersCommerce.java · 10-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/parameter/ParametersCommerce.java#L10-L25) |
| Respuesta | `banks` o `errorMessage`, sin campos nulos | [BanksResponseDto.java · 9-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/dto/BanksResponseDto.java#L9-L15) |

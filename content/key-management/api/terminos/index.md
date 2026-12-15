---
title: Términos
summary: Guardar y consultar si una persona aceptó los términos de la llave.
---
# Términos

## Qué es

Estos endpoints guardan y consultan si una persona aceptó los términos de la llave. La persona se identifica por un hash SHA-256 de su tipo de documento, en minúsculas, y su número; el documento no se guarda. No llaman a servicios externos.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/key/terms/save` | Guarda la aceptación si no estaba guardada | [Guardar aceptación de términos](guardar.md) |
| GET | `/v1/key/terms` | Dice si la persona aceptó | [Consultar aceptación de términos](consultar.md) |

## Dónde se guarda

Ficha en el diccionario de datos: [Tabla de términos](../../arquitectura/datos.md#tabla-de-términos).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de términos | Tabla de DynamoDB con una fila por persona que aceptó. Su nombre sale de `key.terms.table-name` | [KeyParameters.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L37-L38) |
| Clave | `id`, un UUID que genera el servicio al guardar | [SaveKeyTermsEntity.java · 23-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyTermsEntity.java#L23-L26) |
| Índice `username-index` | Clave: `username`, el hash de la persona. Lo usan los dos endpoints para buscarla | [SaveKeyTermsEntity.java · 17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyTermsEntity.java#L17), [SaveKeyTermsEntity.java · 28-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyTermsEntity.java#L28-L31), [SaveTermsDynamoRepository.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L29) |
| Atributo `dateSaveTerms` | Segundos desde 1970 en el momento de la aceptación | [SaveKeyTermsEntity.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyTermsEntity.java#L21) |

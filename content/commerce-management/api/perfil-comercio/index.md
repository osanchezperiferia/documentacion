---
title: Perfil del comercio
summary: Qué es el perfil del comercio, los nueve endpoints que lo crean, actualizan y consultan, y dónde se guarda.
---
# Perfil del comercio

Qué es el perfil del comercio, qué endpoints tiene el grupo y dónde se guarda.

## Qué es

El perfil del comercio es la ficha completa de un comercio: su nombre, su dirección, su documento, su administrador, su imagen y los datos de su QR. Es la fila del comercio en la tabla de comercios, y su copia en la caché.

Los endpoints del grupo crean y actualizan esa ficha, la consultan por identificador o por usuario y manejan su imagen y la imagen de su QR. La mayoría identifica al usuario o al comercio con la cabecera `idtoken`.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/commerce-profile` | Valida los datos y guarda el comercio, nuevo o sobre el que ya tiene el mismo usuario | [Crear perfil del comercio](crear.md) |
| PUT | `/v1/commerce-profile` | Cambia solo los campos que llegan y deja el perfil actualizado en la caché | [Actualizar perfil del comercio](actualizar.md) |
| GET | `/v1/commerce-profile/{id}` | Devuelve el perfil de un comercio por su `id`, de la caché o de la tabla | [Consultar perfil del comercio por id](consultar-por-id.md) |
| POST | `/v1/commerce-profile/find` | Devuelve el comercio de un usuario a partir de su tipo y número de documento | [Consultar perfil del comercio por usuario](consultar-por-usuario.md) |
| POST | `/v1/commerce-profile/upload-image` | Devuelve una URL prefirmada para subir la imagen, borra la anterior y guarda el nombre nuevo | [Subir imagen del comercio](subir-imagen.md) |
| GET | `/v1/commerce-profile/image-url` | Devuelve la URL pública de la imagen del comercio | [Consultar imagen del comercio](consultar-imagen.md) |
| POST | `/v1/commerce-profile/qr-image` | Devuelve el dato guardado para generar el QR del comercio | [Consultar datos del QR](consultar-datos-qr.md) |
| GET | `/v1/commerce-profile/qr-image` | Devuelve la URL de la imagen QR; si la encuentra en el bucket, la guarda en la tabla y en la caché | [Consultar imagen QR](consultar-imagen-qr.md) |
| GET | `/v1/commerce-profile/qr-image/presigned-url` | Devuelve una URL prefirmada para subir la imagen QR y registra el producto en la API de productos | [URL de carga del QR](url-carga-qr.md) |

El detalle de qué lee y qué escribe cada uno está en su página.

## Dónde se guarda

En la [tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios), con una copia en la [caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio). Las imágenes van al [bucket de imágenes del comercio](../../arquitectura/datos.md#bucket-de-imágenes-del-comercio) y al [bucket de imágenes QR](../../arquitectura/datos.md#bucket-de-imágenes-qr).

Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios), [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio), [Bucket de imágenes del comercio](../../arquitectura/datos.md#bucket-de-imágenes-del-comercio), [Bucket de imágenes QR](../../arquitectura/datos.md#bucket-de-imágenes-qr).

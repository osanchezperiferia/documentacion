---
title: Descifrar
summary: El endpoint que descifra con la llave AES del servicio un texto, por ejemplo un token.
---
# Descifrar

Qué endpoint descifra los textos que el servicio cifra con AES.

## Qué es

El servicio entrega los tokens de Cognito cifrados con AES. Este endpoint hace el descifrado contrario y devuelve el texto en claro.

No pide cabeceras ni token, no llama a Cognito y no guarda nada.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/aes-decrypt` | Descifra el texto con AES y lo devuelve en claro | [Descifrar con AES](descifrar.md) |

---
title: Registro
summary: Los 4 endpoints que crean usuarios y consultan o cambian la etapa de su registro.
---
# Registro

Qué endpoints crean usuarios y administran la etapa de registro que el servicio guarda para cada usuario.

## Qué es

Un registro valida el OTP del usuario, lo crea en Cognito, lo asocia al grupo `ADMINISTRATOR` y crea su fila en la tabla de acceso. El servicio también guarda la etapa en que va el registro, que el portal consulta y cambia con el `idtoken`.

Las dos rutas de creación usan el mismo handler. Ver [Registrar usuario por token](registrar-por-token.md).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/signup` | Crea un usuario y devuelve su identificador | [Registrar usuario](registrar.md) |
| POST | `/v1/security-layer/token/signup` | Crea un usuario con el mismo handler | [Registrar usuario por token](registrar-por-token.md) |
| PUT | `/v1/security-layer/signup/stage` | Cambia la etapa del usuario del `idtoken` | [Actualizar etapa](actualizar-etapa.md) |
| GET | `/v1/security-layer/signup/stage` | Devuelve la etapa del usuario del `idtoken` | [Consultar etapa](consultar-etapa.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| | |   | U |
| | |   | T |
| | |   | O |

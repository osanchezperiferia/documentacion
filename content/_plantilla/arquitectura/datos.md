---
title: Datos
summary: Una frase con lo que cubre esta página.
---
# Datos

> **En desarrollo.** Tabla `Almacén | Tipo | Qué guarda | Escriben | Leen | Detalle`, con cada tabla y cada uso de la caché.

## Diccionario de datos

> **En desarrollo.** Un párrafo con qué es una ficha y qué almacenes tienen solo los campos que usa el servicio. Después, una ficha por almacén, como esta. Ver las reglas en el molde.

### Tabla de ejemplo

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | Nombre de la tabla y de dónde sale: constante, propiedad o patrón | `[Archivo.java · 1-2](...)` |
| Clase que la mapea | Clase del código y quién la lee o la escribe | `[Archivo.java · 1-2](...)` |
| Clave de partición | Atributo y qué valor lleva | `[Archivo.java · 1-2](...)` |
| Clave de ordenamiento | Atributo, o "No tiene" | `[Archivo.java · 1-2](...)` |

| Índice | Clave de partición | Clave de ordenamiento | Qué proyecta | Lo usa | Evidencia |
|---|---|---|---|---|---|
| `nombre-index` | Atributo | Atributo, o "No tiene" | Lo que define el código, o "El código no lo define" | Enlace a la operación | `[Archivo.java · 1-2](...)` |

#### Atributos

| Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| `atributo` | Texto | Qué guarda, en lenguaje simple | Los valores que pone el código | [Operación](../api/grupo-ejemplo/endpoint-ejemplo.md) → valor y motivo | [Operación](../api/grupo-ejemplo/endpoint-ejemplo.md) → para qué lo lee | `[Archivo.java · 1-2](...)` |

### Caché de ejemplo

| Dato | Valor | Evidencia |
|---|---|---|
| Nombre real | De dónde sale la llave | `[Archivo.java · 1-2](...)` |
| Patrón de la clave por operación | La llave que arma cada operación | `[Archivo.java · 1-2](...)` |
| Tipo de dato | Qué guarda y con qué comando | `[Archivo.java · 1-2](...)` |
| Tiempo de vida | La propiedad que lo fija, o quién lo define | `[Archivo.java · 1-2](...)` |
| Clase en la que se convierte | Clase del código | `[Archivo.java · 1-2](...)` |
| Cómo se conecta | Cliente, propiedades de servidor y puerto | `[Archivo.java · 1-2](...)` |

#### Campos que usa este servicio

Otros servicios pueden guardar más campos; aquí están solo los que usa este servicio.

| Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia |
|---|---|---|---|---|---|---|
| `campo` | Texto | Qué guarda, en lenguaje simple | Los valores que usa el código | Ninguna operación de este servicio | [Operación](../api/grupo-ejemplo/endpoint-ejemplo.md) → para qué lo lee | `[Archivo.java · 1-2](...)` |

La clase declara estos campos más, que ningún código usa: `otroCampo`.

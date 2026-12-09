# Molde de documentación de API

Cómo documentar la API de un microservicio. El ejemplo real es `content/qr-management/api/`. Todo sale del código: lo que no se puede confirmar va en un aviso `**Por validar.**`.

## Estructura de carpetas

```text
content/<id>/
├── manifest.json
├── index.md              inicio del proyecto
└── api/
    ├── index.md          Introducción
    └── <grupo>/
        ├── index.md      página del grupo
        └── <endpoint>.md una página por endpoint
```

En `manifest.json`, `sections` da el rótulo de cada carpeta y `pages` fija el orden de lectura:

```json
"pages": {
  "": { "order": 1 },
  "api": { "order": 2 },
  "api/sucursales": { "order": 3 },
  "api/sucursales/registrar": { "order": 4 }
},
"sections": {
  "api": { "title": "API" },
  "api/sucursales": { "title": "Sucursales" }
}
```

Llena también la ficha (`repo`, `branch`, `commit`, `updated`, `status`): el commit es el que se documenta.

## Inicio del proyecto

- **Qué es el servicio**: un párrafo con lo que hace.
- **Qué cubre la documentación**: qué partes están documentadas y de qué rama y commit salen.
- **Tabla de secciones**: `Sección | Contenido`, con un enlace a cada una.

## Introducción (`api/index.md`)

- **Grupos de endpoints**: tabla `Grupo | Contenido | Endpoints | Ver`.
- **Cómo responde la API**: las reglas comunes a todos los endpoints (códigos HTTP, errores, campos nulos). Las páginas de endpoint remiten aquí y no las repiten.
- **Autenticación** y **Trazabilidad**: solo lo que hace el código.

## Página de grupo (`api/<grupo>/index.md`)

- **Qué es**: el recurso que gestiona el grupo y sus identificadores.
- **Endpoints**: tabla `Método | Ruta | Qué hace | Ver`.
- **Dónde se guardan**: tablas, claves e índices, en tabla `Elemento | Qué es | Evidencia`.

## Página de endpoint

Título, línea inicial y la ruta en código: `` `POST /v1/...` ``. Después, cuatro secciones:

| Sección | Qué va | Qué no va |
|---|---|---|
| Entrada | Cabeceras, parámetros y tabla del body `Campo \| Tipo \| Obligatorio \| Qué es`, con un ejemplo | Validaciones que el código no hace |
| Salida | Enlace a Cómo responde la API, tabla `HTTP \| statusCode \| Cuándo ocurre` y ejemplos de respuesta | Las reglas comunes de la Introducción |
| Cómo funciona | Diagrama de secuencia con su paso a paso; si hay muchas ramas, un diagrama de decisiones; lo que se envía a servicios externos | Explicaciones de clases o del framework |
| Elementos | Tabla `Elemento \| Qué es \| Evidencia` con cada pieza del código que interviene | Piezas que no tocan este endpoint |

## Reglas de estilo

1. **Línea inicial**: cada página empieza diciendo qué cubre.
2. **Diagrama de secuencia** con `autonumber`, seguido de **Paso a paso del diagrama**: una línea por número, con su evidencia.
3. **Tablas** `Elemento | Qué es | Evidencia` para piezas de código y almacenamiento.
4. **Evidencia compacta** enlazada al commit, no a la rama: `[Archivo.java · 32-36](https://github.com/.../blob/<commit>/...#L32-L36)`.
5. **Por validar junto al dato**: el aviso va justo después de lo que hay que confirmar y dice quién lo resolvería.
6. **Etiquetas encima de los ejemplos**: `**Entrada · lo que recibe**`, `**Salida · lo que responde**` y `**Estructura · lo que envía al servicio externo**`.
7. **Frases cortas y sin secciones vacías**: si no hay nada que decir, la sección no va.

## Qué no va en la documentación

- Valores de ambientes: URLs, nombres de tablas o colas, cuentas. Se nombra la propiedad de configuración, no su valor.
- Datos reales de comercios o personas: los ejemplos usan datos de prueba.
- Secretos: claves, tokens ni contraseñas.
- Detalles de despliegue: clúster, infraestructura ni pipelines.

## Ejemplo completo

[Registrar sucursal](../../qr-management/api/sucursales/registrar.md) aplica todo el molde.

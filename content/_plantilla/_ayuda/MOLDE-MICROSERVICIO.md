# Molde de documentación de API

Cómo documentar la API de un microservicio. El ejemplo real es `content/qr-management/api/`. Todo sale del código: lo que no se puede confirmar, y cumple [Cuándo usar Por validar](#cuándo-usar-por-validar), va en un aviso `**Por validar.**`.

## Alcance

Se documenta lo que el servicio recibe y lo que envía, no quién se lo envía ni quién consume lo que envía.

- **Cola que lee**: su nombre, el cuerpo que llega y cómo lo procesa.
- **Cola en la que escribe**: su nombre, el cuerpo que envía y para qué, según el código y el cuerpo.
- **Servicio externo al que llama**: el método; la URL, como propiedad más la ruta y los parámetros que arma el código; las cabeceras; el cuerpo que envía, y qué lee de la respuesta.

No se pregunta ni se documenta quién llama a los endpoints, quién deja o lee los mensajes, quién escribe las cachés, qué es un sistema externo, qué significan sus códigos o qué valores acepta, cómo usa el portal los endpoints, los datos de un ambiente ni el historial de un archivo.

## Estructura de carpetas

```text
content/<id>/
├── manifest.json
├── index.md              inicio del proyecto
├── primeros-pasos/
│   └── correr-en-local.md  Correr en local
├── arquitectura/
│   ├── index.md          Visión general
│   ├── contexto.md       Con quién se comunica (C4 nivel 1)
│   ├── contenedores.md   Piezas del servicio (C4 nivel 2)
│   ├── componentes.md    Organización del código (C4 nivel 3)
│   ├── desviaciones.md   Desviaciones del estilo
│   ├── datos.md          mapa de lo que guarda y lee
│   └── integraciones.md  mapa de sistemas externos y colas
├── api/
│   ├── index.md          Introducción
│   ├── <id>.postman_collection.json  colección de Postman
│   └── <grupo>/
│       ├── index.md      página del grupo
│       └── <endpoint>.md una página por endpoint
├── procesos/
│   ├── index.md          procesos asíncronos
│   └── <proceso>.md      una página por proceso
└── configuracion/
    ├── index.md                 Cómo se carga
    ├── archivos-y-variables.md  Archivos y variables
    ├── propiedades.md           Propiedades
    └── inconsistencias.md       Inconsistencias
```

## API o proceso asíncrono

- Si un endpoint **deja** un mensaje en una cola (por ejemplo, un correo en la cola de notificaciones), es un efecto del endpoint y va en su página.
- Si el servicio **escucha** una cola y reacciona, es un proceso asíncrono y va en `procesos/`. Ninguna página de `api/` describe el recorrido de un mensaje de cola.
- La arquitectura del código (capas, carpetas, por dónde pasa una petición) va en `arquitectura/`, no en la API.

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
- **Sin tabla de secciones**: el visor genera una tarjeta por sección, con el `summary` de su `index.md` o, si no tiene, el de su primera página. Sin `summary`, la tarjeta sale sin descripción. El orden de las secciones es: Primeros pasos, Arquitectura, API, Procesos asíncronos y Configuración.

## Arquitectura (`arquitectura/`)

Siete páginas, en este orden, con estos títulos (los nombres de archivo no cambian). **Regla para todas**: el primer párrafo explica, sin jerga, qué muestra la página y por qué importa, para que lo entienda alguien funcional. **Regla de público**: lo que es para un público especializado, como las desviaciones del estilo, va en su propia página; la página general solo lo resume y enlaza a ella. La jerga técnica (C4, puertos, adaptadores) va después; en las tres páginas C4, como primera línea técnica: "Vista de contexto, C4 nivel 1.", "Vista de contenedores, C4 nivel 2." o "Vista de componentes, C4 nivel 3.".

Las tres páginas C4 llevan un diagrama `flowchart` con `accTitle`, cuyas flechas llevan un número al inicio de su etiqueta (`"1. HTTP/JSON"`), y debajo su **Paso a paso del diagrama**: una línea por número, con su evidencia. Las seis reúnen lo que ya está en las páginas de endpoint y de proceso y enlazan a ellas; no repiten su detalle.

| Página | Qué va | Qué no va |
|---|---|---|
| `index.md` · Visión general | `## Qué hace el servicio`: un párrafo sin jerga con lo que hace para el negocio. `## Ficha técnica`: tabla `Aspecto \| Valor \| Evidencia` con lenguaje, framework, construcción, servidor, base de datos, caché, mensajería, configuración, pruebas y calidad, tomada del archivo de build y de la configuración. `## Estilo de arquitectura`: el estilo que sigue según la estructura de paquetes, la tabla `Anillo \| Paquetes \| Qué contiene`, la regla de dependencias y, al final, tres líneas: que el servicio sigue el estilo en su estructura, cuántas desviaciones hay por impacto (alto, medio y bajo) y un enlace a Desviaciones del estilo. `## Páginas de esta sección`: tabla `Página \| Qué responde` | Desviaciones sin evidencia ni afirmaciones como "100 % hexagonal" |
| `contexto.md` · Con quién se comunica (C4, nivel 1) | `flowchart LR` con el servicio como una sola caja y, alrededor, como máximo 8 cajas: por dónde recibe trabajo (el cliente de la API y las colas de entrada, como actores neutros, sin Por validar) y los servicios con los que habla, agrupados por dueño o plataforma según los paquetes de los clientes, los nombres de las clases y las propiedades de sus URLs. Una flecha por relación, con su número y el tipo de comunicación. Debajo, tabla `Elemento \| Qué es \| Evidencia` solo con las cajas del diagrama | Cada llamada individual, las colas como cajas, librerías internas, tablas y caché: van en Integraciones, Datos y Piezas del servicio, que se enlazan |
| `contenedores.md` · Piezas del servicio (C4, nivel 2) | `flowchart LR` con lo que corre (la API HTTP y los listeners), las tablas, la caché, las colas que lee y escribe y de dónde sale la configuración. Debajo, tabla `Elemento \| Tecnología \| Qué es \| Evidencia` | Valores de ambientes |
| `componentes.md` · Organización del código (C4, nivel 3) | `## Estructura hexagonal`: `flowchart` con un `subgraph` por anillo (Entrada, Aplicación, Dominio, Infraestructura), flechas hacia donde van las dependencias (las que rompen la regla, punteadas), su paso a paso y un enlace a Estilo de arquitectura. `## Cómo recorre una petición el código`: `flowchart TD` con las capas: filtro, controlador, listener, handler, factory, servicio de dominio, puerto, adaptador, externos y manejador de excepciones. Al final, la tabla `Capa \| Anillo \| Carpeta \| Qué hace` | Las clases de cada endpoint: van en su tabla Elementos |
| `desviaciones.md` · Desviaciones del estilo | Primer párrafo sin jerga: qué es una desviación del estilo y por qué importa. Después, un resumen de las más importantes, cómo se comprobaron (qué `import` se buscaron y dónde) y la tabla `Desviación \| Impacto \| Por qué importa \| Evidencia` con cada violación comprobada en los `import` (si no hay ninguna, se dice) | Desviaciones sin evidencia ni afirmaciones como "100 % hexagonal" |
| `datos.md` · Datos | Tabla `Almacén \| Tipo \| Qué guarda \| Escriben \| Leen \| Detalle`, con cada tabla y cada uso de la caché. Escriben y Leen enlazan a endpoints y procesos; Detalle, a su sección **Dónde se guarda**. Después, `## Diccionario de datos`, según [Diccionario de datos](#diccionario-de-datos) | En la tabla resumen, claves, índices ni atributos: van en el diccionario |
| `integraciones.md` · Integraciones | Servicios HTTP: una frase que diga una vez que el valor base de las URL no está en el repositorio, y la tabla `Sistema \| Para qué \| Método \| URL \| Detalle`, con la URL como «valor de `<propiedad>` + `<ruta o parámetros que agrega el código>`» y su evidencia, y Detalle enlazando al `### Llamada a ...` de la página que la hace. Colas: tabla `Cola \| Nombre (propiedad y valor en application.yml si existe) \| Lee o escribe \| Para qué \| Detalle`. Otros (librerías que escriben fuera, Parameter Store) en su propia tabla | Cabeceras y cuerpos: van en el `###` enlazado. Quién usa o consume cada cosa |

En `manifest.json`, `arquitectura` (su `index.md`) va primero dentro de la sección, y `arquitectura/desviaciones` va justo después de `arquitectura/componentes`.

Todo sistema externo, tabla y cola que aparece en una tabla Elementos de un endpoint o de un proceso tiene que estar en Datos o en Integraciones.

### Diccionario de datos

Va en `arquitectura/datos.md`, después de la tabla resumen, como `## Diccionario de datos`. Empieza con un párrafo que dice qué es una ficha y qué almacenes tienen solo los campos que usa el servicio. Todo sale del código, con evidencia al commit del manifest; no se consulta AWS ni Redis.

- **Una ficha por almacén**: un `### <nombre en lenguaje simple>` por cada tabla de DynamoDB y por cada uso de Redis que tenga el código. Los demás almacenes que usa el código, como Cognito o S3, también llevan ficha, con solo lo que el código usa.
- **Tabla `Dato | Valor | Evidencia`**: el nombre real y de dónde sale (constante, propiedad o patrón), la clase que lo mapea y quién la lee o escribe, la clave de partición y la de ordenamiento. En Redis, además: el patrón de la clave por operación, el tipo de dato y el comando, el tiempo de vida, la clase en la que se convierte y cómo se conecta.
- **Índices**: tabla `Índice | Clave de partición | Clave de ordenamiento | Qué proyecta | Lo usa | Evidencia`. Si el código no define la proyección, se dice.
- **`#### Atributos`**: tabla `Atributo | Tipo | Qué significa | Valores posibles | Escriben (operación → valor y motivo) | Leen (operación → para qué) | Evidencia`, con una fila por cada campo que declara la clase del código: ni uno más, ni uno menos. Escriben y Leen enlazan a la operación y dicen el valor y el motivo, o para qué lo lee. Si nadie lo escribe o lo lee, se dice "Ninguna operación".
- **Almacenes que escribe otro servicio**: en lugar de `#### Atributos`, `#### Campos que usa este servicio`, con la frase "Otros servicios pueden guardar más campos; aquí están solo los que usa este servicio." y solo los campos que usa. Debajo, una frase nombra los demás campos que declara la clase y que ningún código usa, para que el total cuadre con la clase.
- **Almacén sin clase**, como un bucket: la ficha describe el objeto que guarda, en una fila.
- **Coherencia con los flujos**: el significado y los valores de cada atributo coinciden con los de los endpoints, los procesos y **Dónde se guarda**. Si un flujo menciona un atributo que falta en el diccionario, se agrega.
- **Enlaces desde los flujos**: debajo de cada **Dónde se guarda** y de cada `###` de un flujo que lee o escribe un almacén va la línea "Ficha en el diccionario de datos: [<Nombre>](<ruta>/arquitectura/datos.md#<ancla>)." No se borra ni se cambia nada de esas secciones.
- **Al terminar**: se cuenta, por ficha, cuántos campos tiene la clase y cuántos atributos documenta la ficha. Los dos números tienen que ser iguales.

## Introducción (`api/index.md`)

Corta. Solo lleva reglas generales: no enumera qué endpoints las cumplen, eso está en la Salida de cada endpoint.

- **Grupos de endpoints**: tabla `Grupo | Contenido | Endpoints | Ver`; después, una línea que enlaza a Procesos asíncronos.
- **Cómo responde la API**: las reglas comunes, una línea cada una; tabla `Caso | HTTP | Cuerpo` con los errores del framework y de los manejadores globales, y un solo ejemplo. Las páginas de endpoint remiten aquí y no las repiten.
- **Autenticación y autorización** y **Trazabilidad**: uno o dos párrafos cortos con lo que hace el código.

## Colección de Postman (`api/<id>.postman_collection.json`)

La colección va en api/<id>.postman_collection.json; el botón aparece solo arriba de la Introducción de la API al marcar "postman": true en el manifest. No pongas el enlace en el texto.

Se genera desde el código, no a mano, con estas reglas:

- **Formato**: Postman Collection v2.1. `info` con el nombre del servicio y una descripción de una línea que dice de qué commit se generó: el `commit` del manifest.
- **Variables**: una sola variable de colección, `baseUrl`, con `http://localhost:8080` (o el puerto del servicio). Ninguna otra variable, valor real, token ni secreto.
- **Carpetas**: una por grupo de la API, con los mismos nombres y el mismo orden que en el visor, y una petición por endpoint de los controladores (`@Get`, `@Post`, `@Put`, `@Delete`), más `GET /health` si el servicio lo publica.
- **Cada petición**: método y ruta exactos del controlador sobre `{{baseUrl}}`, con los parámetros de ruta como variables de Postman (`:merchantId`) y los de consulta; las cabeceras que lee el endpoint, activas las obligatorias y desactivadas las opcionales; `Content-Type: application/json` si lleva body, y el body de ejemplo con los mismos valores ficticios de su página.
- **Descripción de cada petición**: una línea de qué hace y la ruta de su página en el visor, como `/qr-management/api/sucursales/registrar`.
- **Comprobación**: el JSON es válido y sus peticiones coinciden una a una con las anotaciones de los controladores.

La colección se regenera en el mismo commit en que cambia un endpoint: su ruta, su método, sus cabeceras, sus parámetros o su body.

## Página de grupo (`api/<grupo>/index.md`)

Siempre con estos `##`, en este orden:

- **Qué es**: el recurso que gestiona el grupo y sus identificadores. Si lo hace un proceso asíncrono, dos o tres líneas y un enlace al proceso.
- **Endpoints**: tabla `Método | Ruta | Qué hace | Ver`.
- **Dónde se guarda**: solo si el grupo guarda datos. Tablas, claves e índices en tabla `Elemento | Qué es | Evidencia`, o una línea que enlaza a donde ya está explicado (el proceso o un endpoint).

## Página de endpoint

Título, línea inicial y la ruta en código: `` `POST /v1/...` ``. Después, cuatro secciones:

| Sección | Qué va | Qué no va |
|---|---|---|
| Entrada | Cabeceras, parámetros y tabla del body `Campo \| Tipo \| Obligatorio \| Qué es`, con un ejemplo | Validaciones que el código no hace |
| Salida | Enlace a Cómo responde la API, tabla `HTTP \| statusCode \| Cuándo ocurre` y ejemplos de respuesta | Las reglas comunes de la Introducción |
| Cómo funciona | Diagrama de secuencia con su paso a paso, diagrama de flujo con las decisiones y lo que se envía a servicios externos | Explicaciones de clases o del framework |
| Elementos | Tabla `Elemento \| Qué es \| Evidencia` con cada pieza del código que interviene | Piezas que no tocan este endpoint |

Dentro de las secciones van estos `###`, en este orden y solo los que tengan contenido: nunca un `###` vacío ni con "No aplica".

- **Entrada**: `### Cabeceras`, `### Parámetros` y `### Body` (su tabla, sus avisos y el ejemplo `**Entrada · lo que recibe**`). Si no lleva cabeceras, parámetros o body, una línea que lo diga, sin subtítulo, justo debajo de `## Entrada`.
- **Salida**: la línea "Sigue las reglas de Cómo responde la API" y luego `### Respuestas` (la tabla de casos y lo que la explica) y `### Ejemplos` (los JSON etiquetados `**Salida · lo que responde**`).
- **Cómo funciona**: `### Secuencia` (el diagrama de secuencia y su **Paso a paso del diagrama**), `### Flujo` (el diagrama de flujo), un `### Llamada a <sistema externo>` por cada servicio externo al que llama (método; URL como propiedad más ruta y parámetros; tabla `Cabecera \| Origen`; el cuerpo con su JSON `**Estructura · lo que envía**`, y qué lee de la respuesta) y un `### Mensaje a la cola de <nombre>` por cada cola en la que deja un mensaje (el nombre: propiedad y valor en `application.yml` o por defecto en el código; la tabla del cuerpo, su JSON y para qué). Un tema propio del endpoint, como el bloqueo por intentos, va en su propio `###` después de Flujo.
- **Elementos**: solo la tabla, sin `###`.

## Procesos asíncronos (`procesos/`)

- **`index.md`**: una línea de qué son y tabla `Proceso | Cola (propiedad) | Estado | Ver`, con todos los listeners. Uno inactivo no tiene página: solo una línea con su evidencia.
- **Página de proceso**: una o dos líneas con qué hace y qué cola lo dispara, y luego estos `##`, en este orden:
  - **Entrada**: el mensaje que llega por la cola. Tabla `Campo | Tipo | Qué es`, tomada de la clase que recibe el listener; qué campos llegan cifrados y cómo se descifran; el ejemplo con la etiqueta `**Entrada · lo que recibe**`, y el nombre de la cola: la propiedad y su valor en `application.yml`. No se pregunta quién deja el mensaje.
  - **Cómo funciona**, con estos `###`:
    - **Secuencia**: diagrama de secuencia con `autonumber` y `accTitle`, y participantes con nombres de negocio (la cola, el servicio, la caché, los servicios externos, las tablas, las colas a las que publica y la suscripción de estado). Debajo, su **Paso a paso del diagrama**.
    - **Flujo**: diagrama de flujo con las decisiones y el código de estado de cada salida, sin paso a paso propio: los números van en la secuencia. Debajo, lo que pasa cuando algo falla entre pasos.
    - Después de Flujo, un `###` por cada interacción de salida: `### Llamada a <sistema>`, `### Mensaje a la cola de <nombre>` y `### Publicación en AppSync` (mutación y variables), con el mismo contenido que en los endpoints.
  - **Códigos de estado**: tabla `status | Qué significa | Evidencia`.
  - **Dónde se guarda el estado**: tablas, claves e índices.
  - **Elementos**: tabla `Elemento | Qué es | Evidencia` con listener, handler, servicios, clientes externos, tablas y colas a las que publica.
  - Al final, una línea que enlaza al endpoint que consulta el estado.

## Primeros pasos (`primeros-pasos/`)

Lo que necesita un desarrollador para levantar el servicio en su equipo. En `manifest.json` va justo después del inicio, con `"sections": { "primeros-pasos": { "title": "Primeros pasos" } }`.

- **`correr-en-local.md`** (title "Correr en local"): el primer párrafo dice, sin jerga, qué hace falta para levantar el servicio en un equipo de desarrollo y por qué no basta con clonar y ejecutar. Luego estos `##`, en este orden:
  - **Requisitos**: tabla `Requisito | Para qué | Evidencia` (versión de Java, wrapper de construcción, accesos a la nube, a la caché y librerías internas).
  - **Librerías internas**, si el servicio usa librerías que no están en los repositorios que declara el archivo de build: tabla `Librería (grupo:nombre:versión) | Para qué la usa el servicio | Evidencia`, por qué hace falta el procedimiento y sus pasos numerados, con el cambio al archivo de build en un bloque etiquetado `**Estructura · cambio en build.gradle**`, sin rutas absolutas ni nombres de usuario. Un aviso dice que ese cambio es solo para local y no se sube al repositorio. Dónde se consiguen las librerías, si el código no lo dice, va en un Por validar.
  - **Configuración mínima**: entorno o perfil, variables y credenciales que hacen falta para arrancar, con sus Por validar. Enlaza a Configuración para el detalle.
  - **Arrancar y comprobar**: el comando para iniciar, tomado del README, del archivo de build o de los scripts; el puerto, y cómo comprobar que respondió (por ejemplo, el endpoint de salud). Si en local el servicio consume colas reales, va un aviso `**Importante.**`.

## Configuración (`configuracion/`)

Qué lee el servicio al arrancar, de dónde sale cada parámetro y qué no hace lo que parece. En `manifest.json` va al final, después de `procesos`, con `"sections": { "configuracion": { "title": "Configuración" } }`. Cuatro páginas, en este orden; el primer párrafo de cada una se entiende sin jerga:

- **`index.md`** (title "Cómo se carga"): qué es la configuración y por qué importa; qué archivos lee el servicio al arrancar y cómo trae los parámetros externos (por ejemplo, Parameter Store). Dos `###`: **Secuencia**, diagrama de secuencia con `autonumber` y `accTitle` del arranque (servicio, archivos del repositorio, variables de entorno, almacén de parámetros, servicio listo) y su **Paso a paso del diagrama**; y **Flujo**, `flowchart TD` con `accTitle` de qué valor gana cuando una propiedad está en más de un lugar. El orden de precedencia sale del código o de la versión del framework que usa el repositorio; si no se puede comprobar, va un Por validar. Al final, `## Páginas de esta sección` con tabla `Página | Qué responde` de las otras tres.
- **`archivos-y-variables.md`** (title "Archivos y variables"):
  - **Archivos de configuración**: tabla `Archivo | Qué es | Qué configura | Para qué sirve | Evidencia` con cada archivo de configuración del repositorio, incluidos los de logs y los de pruebas. Un archivo que solo aplica donde se despliega el servicio, como `application-k8s.yml`, lleva solo la línea "No se usa en local; aplica solo en los ambientes donde se despliega el servicio", sin explicar cómo se activa.
  - **Variables de entorno**: tabla `Variable | Para qué sirve | Evidencia`, solo con nombres y solo las que el código o la configuración del proyecto leen y hacen falta para trabajar.
- **`propiedades.md`** (title "Propiedades"): tablas `Propiedad | Para qué sirve | Origen | Evidencia`, con un `##` por tema: Servidor y aplicación, AWS, Clientes HTTP, Seguridad y cifrado, Servicios externos y Otras. Origen dice si sale de un archivo del repositorio, del almacén de parámetros o de una variable de entorno. Si ningún código lee una propiedad, se dice en Para qué sirve. Servicios externos es una sola línea que enlaza a Integraciones, y las tablas y la caché enlazan a Datos: no se repiten. Al final, `## Elementos`: tabla `Elemento | Qué es | Evidencia` con las clases que cargan la configuración.
- **`inconsistencias.md`** (title "Inconsistencias"): el primer párrafo explica que es una configuración que existe pero no hace lo que parece. Tabla `Inconsistencia | Por qué importa | Evidencia`, solo de configuración del repositorio y comprobables en el código.
- **Regla de valores**: nunca se copian valores de ambientes, URLs, ARN, cuentas, claves ni secretos. De cada parámetro van su nombre, para qué sirve y de dónde sale. Un valor por defecto del repositorio solo se muestra si no es una URL, un secreto ni algo propio de un ambiente (por ejemplo, un tiempo de espera o un puerto).

## Reglas de estilo

1. **Línea inicial**: cada página empieza diciendo qué cubre.
2. **Dos diagramas siempre**: todo endpoint y todo proceso lleva un diagrama de secuencia y un diagrama de flujo, los dos con `accTitle`. El de secuencia lleva `autonumber` y va seguido de **Paso a paso del diagrama**: una línea por flecha, con su número y su evidencia. Las salidas del de flujo coinciden con las filas de la tabla de Salida o con los códigos de estado.
3. **Tablas** `Elemento | Qué es | Evidencia` para piezas de código y almacenamiento.
4. **Evidencia compacta** enlazada al commit, no a la rama: `[Archivo.java · 32-36](https://github.com/.../blob/<commit>/...#L32-L36)`.
5. **Por validar junto al dato**: el aviso va justo después de lo que hay que confirmar, en una línea, y solo si cumple [Cuándo usar Por validar](#cuándo-usar-por-validar).
6. **Etiquetas encima de los ejemplos**: `**Entrada · lo que recibe**`, `**Salida · lo que responde**` y `**Estructura · lo que envía al servicio externo**`.
7. **Frases cortas y sin secciones vacías**: cada oración tiene como máximo 40 palabras; si pasa de ahí, se parte en varias. Si no hay nada que decir, la sección no va.

## Cuándo usar Por validar

Un aviso Por validar solo va si cumple las tres condiciones: es sobre el servicio mismo; afecta cómo se entiende, se usa o se corre, y el código no lo resuelve. Si el código lo resuelve, se escribe el dato con su evidencia en lugar del aviso.

| Caso | ¿Va un Por validar? |
|---|---|
| Que un índice de DynamoDB proyecte los atributos que la consulta lee: el código no declara la proyección y, si falta, la consulta devuelve datos vacíos | Sí |
| Cómo se llega a la caché desde un equipo local: hace falta para correr el servicio y no está en el repositorio | Sí |
| Quién llama a un endpoint o quién deja los mensajes en la cola: es fuera de alcance | No |
| Quién lee la cola de notificaciones o quién envía el correo: el servicio solo deja el mensaje | No |
| Qué significan los códigos de un servicio externo o qué valores acepta: es del otro sistema | No |
| Qué fila devuelve una consulta con empate, o si algún camino escribe un estado: se lee en el código y se escribe el dato | No |
| El nombre real de un servicio externo, el equipo dueño o el historial de un archivo | No |
| El valor de una propiedad en un ambiente: va la regla (lo que no está en el repositorio sale de Parameter Store), no un aviso | No |

## Qué no va en la documentación

- Valores de ambientes: URLs, nombres de tablas, cuentas. Se nombra la propiedad de configuración, no su valor. Excepción: el nombre de una cola que fija `application.yml` o que el código pone por defecto sí va, junto a su propiedad.
- Datos reales de comercios o personas: los ejemplos usan datos de prueba.
- Secretos: claves, tokens ni contraseñas.
- **Regla de alcance**: la documentación es del microservicio, para el desarrollador que trabaja en él. No se documenta el despliegue: nada de Jenkins, Jenkinsfile, pipeline, CI/CD, Kubernetes, k8s, EKS, Docker, manifiestos, clústeres ni SonarQube. Única excepción: `application-k8s.yml`, con la línea que indica [Configuración](#configuración-configuracion). Los archivos de configuración del proyecto (`application.yml`, `bootstrap.yml`, `logback.xml`) sí se documentan: qué son, qué configuran y para qué sirven.

## Inicio general

Al documentar un servicio nuevo, se agrega una fila a la tabla "Microservicios documentados" de [Qué es el backend del portal](../../inicio/index.md), y sus términos nuevos se agregan al [Glosario](../../inicio/glosario.md), en orden alfabético y en lenguaje simple.

## Ejemplo completo

[Registrar sucursal](../../qr-management/api/sucursales/registrar.md) aplica todo el molde.

## Revisión antes de terminar

Todo agente que escriba o cambie documentación aplica esta revisión antes de dar la tarea por terminada, y dice el resultado de cada punto:

1. El primer párrafo de cada página lo entiende alguien funcional.
2. Cada diagrama está al nivel que dice su título y tiene paso a paso.
3. Todo lo afirmado tiene evidencia o un Por validar que cumple [Cuándo usar Por validar](#cuándo-usar-por-validar).
4. Cada dato está en un solo lugar; lo demás enlaza.
5. Se nombra el estilo de arquitectura y sus desviaciones comprobadas.
6. El diccionario de datos tiene una ficha por almacén y, en cada una, tantos atributos como campos tiene su clase.

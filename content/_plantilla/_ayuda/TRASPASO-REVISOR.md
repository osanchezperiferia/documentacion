# Traspaso: documentación del backend del Portal de Comercios

Este documento resume las decisiones, reglas y forma de trabajo acordadas hasta el 16 de diciembre de 2026. Sirve para continuar en otra cuenta de Claude sin perder el criterio.

## 1. Qué es y cómo está armado

- Carpeta de trabajo: `C:\documentacion-avc`
  - `visor/`: el visor de documentación (React 18 + Vite + TypeScript). Es un repo git.
  - `repos/`: los repos de los microservicios. Son de solo lectura y la fuente de verdad.
  - `.claude/commands/` y `.opencode/commands/`: los comandos. No están en git; sus copias versionadas están en `visor/content/_plantilla/_ayuda/`. `.opencode/commands/` solo existe en los equipos donde se usa OpenCode.
- Cada servicio documentado vive en `visor/content/<id>/`, con su `manifest.json`.
- El molde terminado es `visor/content/qr-management/`. La guía es `visor/content/_plantilla/_ayuda/MOLDE-MICROSERVICIO.md`.

## 2. Roles

- **El usuario** ejecuta los comandos y los prompts en su equipo (Claude u OpenCode) y envía el zip de `documentacion-avc` para revisión.
- **El revisor (este chat)** no ejecuta nada en el repo del usuario. Analiza cada zip contra el código y, si hace falta, entrega un prompt para pegar.

## 3. Preferencias del usuario (importantes)

- No darle la razón por darla. Dar criterio profesional con argumentos, y decir con honestidad cuándo y por qué se cambia de opinión.
- Nada de ciclos infinitos de mejoras. Un servicio se cierra con los 7 puntos (sección 6). Cualquier extra que no rompa esos puntos se menciona en una línea, como opcional y sin prompt.
- Respuestas en español, concretas y cortas. Trabaja mucho desde el celular.
- Cuando pida un prompt, entregarlo completo, listo para pegar.

## 4. Reglas de alcance (no negociables)

1. Documentar solo el microservicio: qué recibe, qué hace, qué guarda y qué envía.
2. Colas que lee: nombre (propiedad y valor), body y cómo se procesa. Colas que escribe: nombre, body y por qué.
3. Servicios externos: método, URL (propiedad + path que arma el código), cabeceras, body y qué lee de la respuesta.
4. No documentar quién llama la API, quién produce o consume las colas, quién escribe las cachés, ni qué son por dentro los sistemas externos.
5. Nada de despliegue: ni Jenkins, pipeline, CI/CD, Kubernetes, EKS, Docker ni Sonar. Única excepción: la línea de `application-k8s.yml` ("No se usa en local; aplica solo en los ambientes donde se despliega el servicio").
6. No inventar datos. Todo lleva evidencia enlazada a GitHub en el commit completo del manifest. Si el código no resuelve una duda del propio servicio, va como `> **Por validar.**`.
7. Versiones de Java y librerías: las de `build.gradle` o `gradle.properties`, nunca de capturas ni del IDE. Librerías internas: la versión del build y, si no existe, la más reciente.
8. Redacción: los primeros párrafos los entiende alguien funcional; el resto, un junior. Máximo 40 palabras por oración, también dentro de las tablas.

## 5. Estructura de cada servicio

Inicio · Primeros pasos (correr en local: PowerShell, bash e IntelliJ) · Arquitectura (Visión general, Con quién se comunica C4-1, Piezas del servicio C4-2, Organización del código C4-3, Desviaciones, Datos con diccionario, Integraciones) · API (Introducción + una página por endpoint) · Procesos asíncronos (uno por cola que lee) · Configuración (Cómo se carga, Archivos y variables, Propiedades, Inconsistencias).

Cada endpoint y proceso lleva: Entrada · Salida · Cómo funciona (secuencia con autonumber + "Paso a paso del diagrama", flujo con cada decisión y error, una subsección por llamada externa o cola) · Elementos.

**Diccionario de datos** (en Datos, por servicio, no global): una ficha por almacén (DynamoDB, Redis, Cognito, S3 con datos del negocio) y una fila por atributo de la clase del código, con "Escriben (operación → valor y motivo)" y "Leen". Si el almacén lo escribe otro servicio: "Campos que usa este servicio". No se quita nada de los flujos; solo se enlaza.

## 6. Cierre de un servicio: los 7 puntos

1. Alcance completo. 2. Cobertura completa (todos los endpoints y procesos del código). 3. Molde cumplido (los dos diagramas y el paso a paso). 4. Navegable (subtítulos). 5. Verificable (evidencia o Por validar). 6. Sin errores (`npm test` y el build pasan). 7. Repetible.

## 7. Flujo por microservicio

1. Clonar el repo en `repos\` (rama `develop`). Si usa librerías internas, copiar los jar en `librerias\` del repo.
2. `/documentar-micro NOMBRE-DEL-REPO` → "continúa" (en Claude u OpenCode).
3. `/revisar-micro <id>` → "corrige". **Siempre, sin importar con qué se generó.**
4. `/revisar-visor` → "corrige" si hay hallazgos.
5. `npm run paquete -- <id>` y subir `exportes\paquetes\<id>` a Azure.
6. Enviar el zip para la revisión de cierre.

Siempre abrir Claude u OpenCode en `C:\documentacion-avc`, nunca dentro de `visor` ni de `repos`.

## 8. Qué revisar en cada zip

1. `git log` y `git status` del visor: commits de generación, revisión y revisión final. Sin cambios pendientes.
2. Inventario propio desde el código del repo, antes de mirar la documentación: controllers y rutas, `@JMSListener`/`@Queue`, clientes HTTP, `@DynamoDbBean`, Redis (directo o por librería interna), S3, Cognito y versión.
3. Postman: los endpoints del código más `GET /health`.
4. Profundidad: palabras por página de endpoint frente a qr-management (~1.200).
5. Diagramas: bloques mermaid del contenido = SVG del export o del paquete.
6. Evidencias: todas al commit del manifest (igual al HEAD del repo), con archivos y líneas que existen.
7. Oraciones de más de 40 palabras (incluidas las celdas), términos de despliegue, tablas válidas, PDF al día (huella de `public/pdf/<id>.json`).
8. Inicio: fila en "Microservicios documentados"; en el glosario, solo términos nuevos y ninguna fila de microservicio.
9. Pérdidas: comparar el commit de generación con el de revisión. Ninguna página debe perder más del 10 % de su texto ni filas sin justificación.
10. Verificar contra el código los datos delicados (cabeceras, estados, nombres de tabla).

## 9. Errores ya vistos

- OpenCode: páginas delgadas, JSON en una línea, varios campos por fila y 21 datos falsos en Key Management. Por eso el revisor es obligatorio.
- Claude también inventó un dato (la cabecera `idtoken` en SDS Management). Por eso `/revisar-micro` va siempre.
- Un script dañó 11 tablas en Security Layer. Hoy el build valida las tablas y el revisor deja un punto de regreso y compara antes y después.
- El `build.gradle` local (librerías internas) puede cambiar la versión. No se sube; la versión del manifest sale del commit.
- `node_modules` desaparece a veces. `npm run diagramas`, `pdf` y `paquete` ya se preparan solos.
- En los zip se dañan las tildes de los nombres de archivo. Los exportes usan nombres sin tildes ni espacios.

## 10. Decisiones tomadas y descartadas

- Descartado: ocultar evidencias con un interruptor, vista previa de enlaces, colores por línea o líneas punteadas en los diagramas de contexto (las etiquetas ya dicen HTTP o SQS), un diccionario global, y el archivo de lecciones `AGENTS.md`.
- Tomado: PDF sin fecha (la versión y el commit identifican la documentación), numeración continua en los exportes, nombres con el id del manifest y el certificado de S3 solo en Integraciones (en SDS Management, Notificaciones EKS, OTP Management y Secure Transactions quedó en el diccionario; es una diferencia menor aceptada).

## 11. Estado al 24 de diciembre de 2026

Documentados y revisados (21 de 21): todos los servicios de la tabla "Microservicios documentados" del [Inicio](../../inicio/index.md).

Estados de avance: Documentado 40 % · Revisado 70 % (después de `/revisar-micro` y `/revisar-visor`) · Validado 90 % (un desarrollador del equipo lo lee y resuelve o acepta los Por validar; el manifest pasa a `"status": "Validado"`) · Publicado 100 % (paquete en Azure).

Pendientes:
- Mover el repo del visor de la cuenta personal al repositorio de la empresa, con todo su historial.
- Resolver o aceptar los 30 avisos Por validar, para pasar cada servicio a Validado.
- Opcional: un resumen de avance generado desde los manifests.

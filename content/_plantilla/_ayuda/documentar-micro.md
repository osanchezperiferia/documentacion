---
description: Documenta un microservicio del backend en el visor con el mismo molde de QR Management
argument-hint: <nombre-del-repo>
---

# Documentar el microservicio $ARGUMENTS

Fuentes de verdad:
- Código: repos/$ARGUMENTS. Es solo de lectura. La única excepción es lo necesario para las librerías internas (jars en librerias/ y flatDir), sin hacer commit.
- Molde: visor/content/_plantilla/ y visor/content/_plantilla/_ayuda/MOLDE-MICROSERVICIO.md.
- Ejemplo terminado: visor/content/qr-management/. Copia su estructura, títulos, tono y nivel de detalle, no su contenido.

## Reglas de alcance (no negociables)
1. Documenta solo el microservicio: qué recibe, qué hace, qué guarda y qué envía.
2. Colas que lee: nombre (propiedad y valor), body y cómo se procesa. Colas que escribe: nombre, body y por qué.
3. Servicios externos: método, URL (propiedad + path que arma el código), cabeceras, body y qué lee de la respuesta.
4. No preguntes ni documentes quién llama la API, quién produce o consume las colas, quién escribe las cachés, qué son por dentro los sistemas externos ni qué significan sus códigos.
5. Nada de despliegue: ni Jenkins, pipeline, CI/CD, Kubernetes/k8s/EKS, Docker ni Sonar. Única excepción: application-k8s.yml, con la línea "No se usa en local; aplica solo en los ambientes donde se despliega el servicio".
6. No inventes ni alteres datos. Todo dato lleva evidencia enlazada a GitHub en el commit completo. Si el código no responde una duda del propio servicio, va como "> **Por validar.**" con lo que falta. Si la duda es externa al servicio, no va.
7. Redacción: los primeros párrafos de cada página los entiende alguien funcional; el resto, un desarrollador junior. Máximo 40 palabras por oración. Sin encabezados vacíos ni "No aplica".
8. Las versiones de Java y de las librerías se toman de build.gradle o pom.xml, nunca de capturas ni del IDE. Si una librería interna no está en esa versión, aplica la regla de librerías internas de "Calidad obligatoria".

## Fase 1. Reconocimiento (solo en el chat, sin escribir archivos)
Lee el repo completo y muéstrame:
- Datos: nombre, id propuesto (kebab-case, ej. qr-management), badge de 2 letras, lenguaje y versión, framework, rama y commit completo (git rev-parse HEAD).
- Conteos, cada uno con su lista: controllers; endpoints (método + ruta); colas que lee; colas que escribe; clientes HTTP; otras integraciones (AppSync u otras); tablas e índices; uso de Redis; Parameter Store; archivos de configuración.
- Librerías internas que necesita para compilar.
- Estilo de arquitectura y desviaciones detectadas.
- Dudas del propio servicio que el código no resuelve.
Luego DETENTE y espera a que escriba "continúa".

## Fase 2. Escribir la documentación
Crea visor/content/<id>/ a partir de _plantilla, con el mismo orden de secciones que qr-management:
- Inicio
- Primeros pasos: Correr en local, con comandos de Windows PowerShell y bash y la configuración de IntelliJ IDEA.
- Arquitectura: Visión general, Con quién se comunica (C4 nivel 1), Piezas del servicio (C4 nivel 2), Organización del código (C4 nivel 3), Desviaciones del estilo, Datos, Integraciones.
- API: Introducción y una página por endpoint, agrupadas por controller.
- Procesos asíncronos: una página por cola que lee.
- Configuración: Cómo se carga, Archivos y variables, Propiedades, Inconsistencias.
Arquitectura → Datos incluye el diccionario de datos según MOLDE-MICROSERVICIO.md: una ficha por almacén y una fila por atributo de la clase del código, con quién escribe (valor y motivo) y quién lee.
Si el servicio no tiene un tema (por ejemplo, no lee colas), no crees esa sección.

Cada endpoint y cada proceso sigue el molde completo:
- ## Entrada (### Cabeceras / ### Parámetros / ### Body)
- ## Salida (### Respuestas / ### Ejemplos)
- ## Cómo funciona (### Secuencia con autonumber y su "Paso a paso del diagrama"; ### Flujo; una subsección por cada llamada externa, cola que escribe o publicación)
- ## Elementos (tabla Elemento | Qué es | Evidencia)
Omite un subtítulo solo si el código no tiene nada para él; nunca lo dejes vacío.

Además:
- manifest.json con el commit completo, el badge y "postman": true en la página api.
- Colección de Postman generada desde el código en api/<id>.postman_collection.json (v2.1, variable baseUrl).
- La colección de Postman incluye GET /health si el servicio lo expone.
- En content/inicio: agrega el servicio a la tabla "Microservicios documentados" y agrega al glosario solo los términos nuevos.

Calidad obligatoria (igual que qr-management):
- Nivel de detalle de qr-management: explicación inicial, todos los casos de error del código, flujos con cada decisión y cada error, y cada llamada externa completa.
- Ejemplos JSON con sangría de 2 espacios.
- Tablas con un campo por fila, su tipo y si es obligatorio.
- correr-en-local con "### Desde IntelliJ IDEA" y el procedimiento de librerías de qr-management.
- Librerías internas, regla de disponibilidad:
  - "Disponible" = el .jar está en repos/<repo>/librerias/.
  - La versión que se documenta es la de build.gradle (o gradle.properties) del commit. Si ese .jar no está en la carpeta del repo, se documenta el que está en la carpeta y que usa el build.gradle local del repo.
  - Si el repo no tiene carpeta librerias/ o no tiene el build.gradle modificado, la documentación dice qué .jar hay que copiar, con la versión del build.gradle, y de qué otro repo de repos/ se puede copiar. No se afirma que "compiló en una copia local".
  - Nunca se documenta un .jar que no esté en ninguna carpeta librerias/ de repos/.
- No inventes datos: cada campo, cabecera, código HTTP, propiedad y URL sale de una línea del código que enlazas como evidencia.

## Fase 3. Verificación y cierre
Comprueba los 7 puntos:
1. Alcance completo.
2. Cobertura completa: todos los endpoints y procesos del reconocimiento.
3. Molde cumplido: los dos diagramas y el paso a paso.
4. Navegable: con subtítulos.
5. Verificable: evidencia o Por validar.
6. Sin errores: npm test y el build pasan.
7. Repetible.
Comprueba también:
- búsqueda de términos de despliegue = 0;
- oraciones de más de 40 palabras = 0;
- todos los enlaces de evidencia apuntan al commit del manifest.
Genera los PDF: npm run pdf:solo -- <id> y regenera el de inicio.
Haz commit: "Documentación de <nombre>".
Entrégame una tabla con los 7 puntos (✅/❌ y la prueba) y la lista de Por validar.

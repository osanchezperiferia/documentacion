---
description: Revisa y corrige la documentación de un microservicio generada por otra herramienta, contra el código y contra QR Management
argument-hint: <id-del-microservicio>
---

# Revisar y corregir la documentación de $ARGUMENTS

Tú tienes la última palabra. La documentación de visor/content/$ARGUMENTS/ la pudo generar otra herramienta y puede tener errores, omisiones o datos inventados. No confíes en ella: compárala.

Referencias:
- Código (la verdad): el repo en repos/ que indica el manifest de $ARGUMENTS. Si el manifest no lo indica, pregúntame cuál es.
- Reglas: visor/content/_plantilla/_ayuda/documentar-micro.md y MOLDE-MICROSERVICIO.md.
- Molde terminado: visor/content/qr-management/ (estructura, títulos, tono y nivel de detalle).

## Fase 1. Diagnóstico (sin modificar archivos)
1. Inventario propio desde el código, ANTES de leer la documentación: controllers, endpoints (método + ruta), colas que lee y escribe, clientes HTTP, otras integraciones, tablas e índices, Redis, Parameter Store, archivos de configuración, versión de Java y commit completo (git rev-parse HEAD).
2. Cobertura: compara tu inventario con la documentación. Lista lo que falta y lo que sobra (documentado pero inexistente en el código).
3. Veracidad: por cada endpoint y proceso, confirma contra el código la ruta, las cabeceras, los parámetros, los campos del body, las respuestas y sus códigos, los nombres de cola con su propiedad, las URLs (propiedad + path) y las tablas. Cada enlace de evidencia debe apuntar al commit del manifest y a líneas que contengan lo que dice. El commit del manifest debe ser el HEAD del repo.
4. Molde, contra qr-management:
   - mismas secciones y páginas, en el mismo orden;
   - manifest con commit, badge, group, order y "postman": true en api;
   - cada endpoint y proceso con Entrada, Salida, Cómo funciona (Secuencia con autonumber + Paso a paso del diagrama, Flujo y una subsección por cada llamada, cola o publicación) y Elementos;
   - etiquetas "Entrada · lo que recibe", "Salida · lo que responde" y "Estructura · lo que envía";
   - la colección de Postman tiene exactamente los endpoints del código;
   - Postman incluye GET /health si el servicio lo expone.
5. Reglas: términos de despliegue = 0 (salvo la línea de application-k8s.yml); oraciones de más de 40 palabras = 0; sin encabezados vacíos ni "No aplica"; cada Por validar es del propio servicio y el código no lo resuelve; versiones tomadas de build.gradle o pom.xml; tablas sin celdas vacías y con el mismo número de columnas que su encabezado.
6. Inicio: el servicio está en la tabla "Microservicios documentados" y el glosario solo tiene términos nuevos y correctos.
7. Calidad frente a qr-management:
   - Profundidad: compara las palabras promedio por página de endpoint y de proceso con las de qr-management y repórtalo. Cada página debe tener explicación inicial, todos los casos de error del código en Respuestas, flujos con cada decisión y cada error (no flujos lineales) y cada llamada externa completa (método, propiedad + path, cabeceras una por fila, body y qué lee de la respuesta).
   - Ejemplos JSON con sangría de 2 espacios, nunca en una sola línea.
   - Tablas de Cabeceras, Parámetros y Body con un campo por fila, su tipo y si es obligatorio.
   - correr-en-local con la subsección "### Desde IntelliJ IDEA" y su tabla (SDK Java 11, módulo según settings.gradle, clase principal, directorio de trabajo y variables de entorno), y con el procedimiento de librerías internas de qr-management (dónde conseguir los jar y qué versión, según la regla de librerías internas de documentar-micro.md). Sin Por validar sobre librerías.
   - Librerías internas: los .jar que recomienda correr-en-local.md coinciden con repos/<repo>/librerias/ y con el build.gradle local; si el repo no está preparado, la documentación dice qué copiar y de dónde, sin afirmar que compiló.
   - Por validar: ninguno sobre la intención del código si el hecho ya está en Inconsistencias (en ese caso se enlaza la fila), y ninguno sobre lo que envía quien llama al servicio.
   - Glosario sin filas de microservicios; los microservicios van solo en la tabla del Inicio.
   - Diccionario de datos: una ficha por cada almacén del código; los atributos de cada ficha son exactamente los campos de su clase; los valores y motivos de Escriben salen del código; el significado y los valores coinciden con los flujos y con Dónde se guarda.

Muéstrame:
- un reporte con la tabla Hallazgo | Archivo | Gravedad (alta: dato falso o faltante; media: molde; baja: redacción) | Corrección;
- un resumen de conteos: código vs documentación.
Luego DETENTE y espera a que escriba "corrige".

## Fase 2. Corrección
0. Punto de regreso: si en visor hay cambios sin commit de este servicio, haz primero un commit "Generado: $ARGUMENTS (antes de la revisión)" con esos archivos tal como están. Anota su hash.
1. Corrige todos los hallazgos. Si un dato no sale del código, no lo inventes: quítalo o, si es del propio servicio, conviértelo en Por validar.
2. Repite la Fase 1 completa sobre el resultado: el reporte debe quedar sin hallazgos altos ni medios.
3. Si usas scripts o reemplazos que cambian varios archivos a la vez, revisa el git diff de cada archivo antes de seguir.
4. Compara el resultado contra el commit del punto 0. Reporta cada página que perdió más del 10 % de sus palabras o alguna fila de tabla, y justifícalo con un hallazgo. Si no hay hallazgo que lo justifique, es un daño: restáuralo desde ese commit.
5. Corre npm test y el build; los dos deben pasar. Regenera los PDF: npm run pdf:solo -- $ARGUMENTS y el de inicio.
6. Commit: "Revisión de $ARGUMENTS con Claude".
7. Entrégame una tabla con los 7 puntos de cierre (✅/❌ y la prueba), la lista de lo corregido, la lista de Por validar, el hash del commit del punto 0 y la lista de páginas que perdieron contenido, con su justificación.

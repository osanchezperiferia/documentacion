---
description: Revisión final de todo el visor: consistencia entre servicios, actualidad frente a los repos y calidad global
---

# Revisión final del visor

Revisas todo visor/content a la vez, no un servicio. No inventas datos: todo sale de los repos en repos/ y de las reglas en visor/content/_plantilla/_ayuda/.

## Fase 1. Diagnóstico (sin modificar archivos)
1. Actualidad: para cada servicio, compara el "commit" de su manifest con git rev-parse HEAD de su repo. Si no coinciden, márcalo como "documentación desactualizada" e indica cuántos archivos de src/ cambiaron (git diff --stat).
2. Manifests: todos tienen los mismos campos (id, name, description, group, order, repo, branch, commit completo, version, status, updated, badge, icon, sections, pages, tags). Reporta los que falten o difieran.
3. Estructura: todos los servicios tienen las mismas secciones y el mismo orden que qr-management (salvo Procesos si no lee colas).
4. Postman: cada colección tiene exactamente los endpoints del código, más GET /health si el servicio lo expone.
5. Diccionarios: si una misma tabla o caché (mismo nombre real) aparece en varios servicios, debe tener el mismo nombre en español en todos. Reporta las diferencias.
6. Inicio: la tabla "Microservicios documentados" tiene todos los servicios de content/ y ninguno más; el glosario no tiene términos duplicados ni filas de microservicios.
7. Reglas globales: términos de despliegue = 0 (salvo la línea de application-k8s.yml), oraciones de más de 40 palabras = 0, enlaces de evidencia al commit de su manifest y a líneas que existen, tablas válidas.
8. PDF: cada public/pdf/<id>.json coincide con el contenido actual.
9. npm test y el build pasan.
10. Lista total de Por validar, por servicio.

Muéstrame:
- una tabla por servicio con ✅/❌ en cada punto;
- la lista de hallazgos: Hallazgo | Servicio | Gravedad | Corrección.
Luego DETENTE y espera a que escriba "corrige".

## Fase 2. Corrección
1. Punto de regreso: si hay cambios sin commit, haz primero un commit "Antes de revisar-visor".
2. Corrige los hallazgos. Una documentación desactualizada NO se corrige aquí: indícame que corra /revisar-micro <id> para ese servicio.
3. Compara contra el punto de regreso: ninguna página puede perder más del 10 % de sus palabras ni filas de tabla sin un hallazgo que lo justifique.
4. npm test y el build deben pasar. Regenera los PDF que cambiaron.
5. Commit: "Revisión final del visor". Haz git push.
6. Entrégame la tabla final por servicio.

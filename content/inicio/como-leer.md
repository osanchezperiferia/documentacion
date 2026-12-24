---
title: Cómo leer esta documentación
summary: El orden de las secciones de cada servicio, qué son las evidencias y los Por validar, y cómo descargar el PDF y la colección de Postman.
---
# Cómo leer esta documentación

Esta página explica cómo está ordenada la documentación de cada microservicio y cómo leer sus marcas. Sirve para encontrar rápido lo que buscas y para saber qué tan seguro es cada dato.

## Las secciones de cada servicio

Cada servicio se documenta con las mismas secciones, en este orden. El menú de la izquierda las muestra igual.

| Sección | Qué responde |
|---|---|
| Inicio | Qué hace el servicio y de qué código sale la documentación: repositorio, rama, commit y fecha, en la ficha |
| Primeros pasos | Cómo correr el servicio en un equipo propio: qué hace falta, qué configurar y cómo comprobar que funciona |
| Arquitectura | Con quién se comunica, qué piezas tiene, cómo está organizado su código, dónde se aparta de su propio estilo y qué datos guarda |
| API | Qué endpoints tiene, qué recibe y qué responde cada uno, y cómo responde ante un error |
| Procesos asíncronos | Qué hace cuando le llega un mensaje a una cola o la hora de una tarea programada, paso a paso |
| Configuración | Qué archivos y propiedades lee, de dónde salen sus valores y qué configuraciones no hacen lo que parece |

Las páginas de endpoints y procesos llevan dos diagramas: uno de secuencia, con un paso a paso debajo, y uno de flujo.

## Evidencias

Una evidencia es el enlace al código que respalda un dato. Se ve como una pastilla gris con el archivo y las líneas, por ejemplo `Archivo.java · 32-36`. Enlaza al repositorio en el commit de la ficha del servicio, no a la rama: muestra el código tal como estaba cuando se escribió la documentación, aunque la rama haya cambiado después.

## Por validar y Pendientes

Un aviso **Por validar**, en amarillo, marca un dato que el código no resuelve y que cambia cómo se entiende, se usa o se corre el servicio. Va justo después del dato que hay que confirmar. Un aviso **En desarrollo**, en rosa, marca una parte que aún se está escribiendo.

La página [Pendientes](/pendientes), en el menú de la izquierda, reúne todos esos avisos de todos los servicios, con la página y la sección donde está cada uno.

## Descargas

- **PDF**: dentro de un servicio, el botón **Descargar PDF** de la cabecera descarga toda su documentación en un solo archivo, en el mismo orden que el menú.
- **Colección de Postman**: en el inicio de un servicio con API, el botón **Descargar colección de Postman** descarga sus endpoints listos para importar en Postman. Antes de enviar una petición, cambia la variable `baseUrl` por la URL del ambiente al que vas a llamar.

## Acerca de esta documentación

> **Importante.** Esta documentación sale del código de la rama `develop`, en el commit que dice la ficha de cada servicio. Puede tener errores u omisiones: ante una duda, manda el código de la evidencia. Todo cambio en el código de un servicio debe reflejarse en su página.

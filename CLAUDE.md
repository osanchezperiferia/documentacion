# DocViewer
Visor de documentación multi-proyecto. React 18 + Vite 6 + TypeScript + CSS Modules. Node 22.18 o posterior.
Cada repo es un proyecto independiente del catálogo. Contenido en content/<id>/.

## Decisiones tomadas
- Router: react-router con rutas reales (BrowserRouter) + public/_redirects ("/* /index.html 200"). No usar HashRouter.
- URLs: "/" catálogo; "/pendientes" lista de pendientes; "/:proyecto" inicio del proyecto; "/:proyecto/imprimir/sin-dialogo" solo para npm run pdf, sin enlace visible (PRINT_PATH y PRINT_SILENT en paths.mjs: ninguna página puede llamarse imprimir ni ir debajo); "/:proyecto/*" página dentro del proyecto. Los ids de RESERVED_IDS (contentRules.mjs) no pueden ser proyectos.
- Proyectos: una carpeta content/<id>/ con manifest.json mínimo: id (igual al nombre de la carpeta), name, description, group, order; opcionales repo, version, icon (nombre del mapa de Icon; por defecto book), tags (hasta 3 textos no vacíos de máximo 20 caracteres), start (true en como mucho un proyecto: la portada dice "empieza por") y la ficha: branch, commit, updated (fecha AAAA-MM-DD real) y status.
- Menú lateral en todas las páginas: todos los proyectos (insignia ProjectBadge, con tono derivado del id, y número de páginas), "Pendientes" si hay alguno y, dentro de un proyecto, su árbol. Sin selector de proyecto.
- Pendientes: un aviso `> **Por validar.**` o `> **En desarrollo.**` (mismo formato que los demás avisos; "Por validar" se pinta como advertencia con los tokens --color-warning-*) se reúne en /pendientes con su página y sección. La carga inicial solo lleva los totales por proyecto; los avisos se descargan al abrir la página.
- Las páginas no muestran tiempo de lectura ni botón "Copiar enlace". content/_plantilla/ se excluye del catálogo y copiarla (cambiando id) produce un proyecto válido; su ayuda está en content/_plantilla/_ayuda/.
- Páginas y secciones: se derivan de las carpetas y archivos .md; título/summary/order opcionales por frontmatter simple. El manifest solo sobrescribe (orden y ocultar páginas; rótulo de sección). Las secciones son libres por proyecto: no mostrar vacías.
- Rótulos de sección: campo opcional sections del manifest, por ruta de carpeta ("" es la raíz): "sections": { "guias": { "title": "Guías" } }. Solo cambia el rótulo (title, texto no vacío); la carpeta debe tener páginas o el build falla. Sin configurar: "General" en la raíz y, en las demás, el nombre de la carpeta con inicial mayúscula, guiones como espacios y " / " entre niveles.
- Orden de lectura: un solo cálculo (organizePages en src/domain/contentRules.mjs) para menú, portada, migas y anterior/siguiente. El inicio del proyecto va primero; cada carpeta es una sección, su index.md incluido; la raíz va antes que las demás y estas siguen el orden de su primera página. Las páginas con order van primero y las demás al final, por ruta, comparando los números por su valor.
- Portada del catálogo: recuadro de bienvenida oscuro en los dos temas (tokens --hero-*), sin botones ni "Continuar leyendo": kicker, h1 con una parte resaltada, cuatro puntos de color, texto con "empieza por" (proyecto con start). La nota de cómo agregar un proyecto solo aparece en desarrollo (import.meta.env.DEV). Las tarjetas muestran páginas y fecha de updated. Los subtítulos de grupo están en GROUP_SUBTITLES (src/data/constants.ts).
- Validación en build: ids únicos y = carpeta, archivos existentes, enlaces entre .md sin romper; error claro.
- Markdown: react-markdown + remark-gfm + rehype-slug. Un solo h1 por página. Los bloques `mermaid` se dibujan como diagrama.
- Diagramas: MarkdownPage/MermaidBlock carga components/MermaidDiagram solo si la página tiene un bloque `mermaid`, y este importa mermaid (securityLevel "strict", tema según el del visor). Mermaid no puede entrar en el bundle principal. La sintaxis no se valida en el build.
- Contenido: lo prepara en el build un plugin de Vite propio (scripts/content/vitePlugin.mjs). La carga inicial solo lleva proyectos y datos de página, sin texto; cada página (Markdown, encabezados, imágenes y adjuntos) se descarga al visitarla. Las carpetas _ y las páginas ocultas no se publican.
- Motor de Markdown: fuera del bundle principal. ProjectPage y PrintDocument cargan MarkdownPage/MarkdownView con React.lazy (MarkdownPage/lazyMarkdown.ts); lo que el navegador necesita al arrancar sale de src/domain/paths.mjs, no de contentRules.mjs.
- PDF: sin dependencias. Lo genera npm run pdf y se publica en public/pdf/<id>.pdf, con public/pdf/<id>.json al lado (commit: último commit que tocó content/<id>/; generated: fecha). El botón "Descargar PDF" de la cabecera (Header, en el inicio y las páginas del proyecto) es un enlace de descarga directa a /pdf/<id>.pdf con download="<pdfTitle>.pdf"; solo aparece si el proyecto tiene PDF (campo pdf del proyecto, que calcula vitePlugin.mjs). validate-content.mjs avisa (sin fallar) si el commit del .json no es el último que tocó content/<id>/ (scripts/pdfStatus.mjs). Nada de imprimir desde la página.
- Documento del PDF: solo en /:proyecto/imprimir/sin-dialogo, donde App muestra pages/PrintPage/PrintDocument y nada más: portada (ficha del manifest), índice y todas las páginas en el orden del menú (menuPages), con MarkdownView en modo print. Fuerza el tema claro (forceTheme, sin guardarlo), pone <html data-print> (paleta --pdf-* de global.css, la de tailwind.config.js del visor del frontend; fuentes Plus Jakarta Sans y Jost de src/fuentes/, OFL, declaradas en PrintPage/printFonts.css) y document.title = pdfTitle. Cuando no queda [data-loading] ni [data-diagram-pending] y están las fuentes (printReady.ts), marca <html data-listo="1">.
- Diseño del PDF (el del modo de impresión del visor del frontend; la pantalla no cambia): números por sección (printNumbers en registry.ts: sección N, página N.M y endpoint N.M.K dentro de su grupo; los títulos dentro de una página no llevan número, y el índice muestra la misma numeración), rótulo grande de la sección en su primera página y título de página en franja con borde izquierdo. En modo print, MarkdownPage/printBlocks.ts (rehypePrintDesign) quita la etiqueta "Entrada · …", "Salida · …" o "Estructura · …" que presenta un bloque de código y la pasa a su barra (lenguaje + rol en azul, verde o rosa); las evidencias (enlaces github.com/…/blob/…) son pastillas grises; tablas con cabecera sombreada y texto de 8.5pt; avisos Por validar en amarillo, En desarrollo en rosa y los demás como la nota (celeste). Las reglas van con .content.printView en MarkdownPage.module.css.
- Hoja del PDF: A4 horizontal, márgenes de 12 mm a los lados y texto en 9.5pt. En @page (global.css) los seis espacios del borde van con content: "" para que el navegador no ponga sus encabezados; PrintDocument inyecta el pie (proyecto a la izquierda, "Página N de M" a la derecha) y repite @page :first vacío (Chrome deja ganar al último @page). Hoja nueva solo antes del índice y donde diga startsSheet (registry.ts): cada sección de primer nivel salvo la raíz y cada grupo de la API (api/<grupo>/, en su primera página); lo demás, endpoints y procesos incluidos, sigue a continuación con su franja de título, que no queda sola al pie (break-after: avoid). printBlocks.ts marca las etiquetas de bloque, que quedan pegadas a lo que sigue como los h2 a h4, y junta cada diagrama Mermaid con su "Paso a paso del diagrama" y su lista: en papel, diagrama a la izquierda y recuadro sombreado con números en círculos a la derecha (60/40) sin partirse; los de secuencia y los más anchos que altos (proporción del viewBox > 1.2: MermaidDiagram/diagramShape.ts pone data-wide), apilados: el diagrama a todo el ancho y como mucho 105 mm de alto, y los pasos debajo en dos columnas (el par puede partirse entre los dos, pero no el diagrama ni el recuadro de pasos). En el PDF los diagramas van a su tamaño propio (MermaidDiagram no los ajusta a la pantalla si hay html[data-print]), encogidos solo si no caben, con 150 mm de alto como máximo; en pantalla, display: contents. Las tablas se parten entre filas y repiten la cabecera; solo los avisos y los bloques de código de menos de 25 líneas evitan partirse. Las consultas de diseño móvil van con "screen" para no aplicarse al papel.
- npm run pdf (scripts/pdf.mjs, sin dependencias): sirve dist/ con node:http (respaldo a index.html), abre en el Chrome/Edge instalado (--headless=new, --remote-debugging-pipe) /<id>/imprimir/sin-dialogo de cada proyecto (pdfProjects.mjs: carpetas de content/ con manifest.json que no empiezan por _), espera data-listo y guarda Page.printToPDF (displayHeaderFooter: false) en public/pdf/<id>.pdf con su .json. pdf:solo no compila y acepta ids. Rutina: tras cambiar la documentación de un proyecto, npm run build, npm run pdf:solo -- <id> y commit del PDF y su .json.
- Búsqueda: el texto por secciones se genera en el build y se descarga al abrir la búsqueda por primera vez; el índice (proyecto, página, ancla, título, texto) se construye y normaliza una sola vez, y se busca tras una breve espera al teclear.

## Estructura
```text
src/
├── main.tsx · App.tsx · App.module.css · content.d.ts · vite-env.d.ts
├── components/
│   ├── ErrorBoundary/ · Header/ · Icon/ · Sidebar/ · SearchBar/
│   ├── SearchDialog/ · MarkdownPage/ · MermaidDiagram/ · ThemeToggle/ · ProjectBadge/
├── pages/
│   ├── CatalogPage/ · ProjectPage/ · PendingPage/ · PrintPage/ · NotFoundPage/
├── data/constants.ts
├── domain/contentRules.mjs · markdownTree.mjs · paths.mjs · registry.ts · pageContent.ts · search.ts · searchData.ts · pending.ts · pendingData.ts · types.ts
├── fuentes/ (Plus Jakarta Sans y Jost con su OFL, solo para el PDF)
├── navigation/useIsMobile.ts · useRouteScroll.ts · useScrollLock.ts
├── theme/ThemeContext.ts · ThemeProvider.tsx
└── styles/global.css (tokens) · shared.module.css (piezas repetidas)
scripts/
├── validate-content.mjs · themeColor.mjs · pdf.mjs · pdfProjects.mjs · pdfStatus.mjs
└── content/loadContent.mjs · vitePlugin.mjs · imageSize.mjs
test/   pruebas de dominio con node:test
```

## Convenciones
- Una carpeta por componente con su .module.css. Colores solo vía tokens de src/styles/global.css (los del PDF, --pdf-*, solo en el documento de impresión); sin estilos inline.
- Kicker, chips, migas y texto solo para lectores de pantalla salen de src/styles/shared.module.css con composes; los radios, de los tokens --radius-*.
- El código se muestra sin resaltado de sintaxis, salvo los bloques `json`: los colorea src/domain/jsonTokens.ts (sin dependencias) con los tokens --code-*.
- Accesibilidad: contraste AA, :focus-visible, navegación con enlaces (no botones), aria correcto, h1 único.
- Textos de interfaz en español.

## Documentar un microservicio
- El código de cada microservicio está en ../repos/<repo> y es la única fuente de verdad: solo lectura.
- La estructura y las reglas están en content/_plantilla/_ayuda/MOLDE-MICROSERVICIO.md; el ejemplo terminado es content/qr-management/.
- Regla de alcance: no se documenta el despliegue (Jenkins, pipeline, CI/CD, Kubernetes, Docker, Sonar).

## Reglas de trabajo
- Cambios pequeños y solo lo pedido en cada tarea. No agregar dependencias sin pedir permiso (permitidas: react-router, react-markdown, remark-gfm, rehype-slug, github-slugger, @fontsource-variable/inter, @fontsource-variable/fraunces, @fontsource-variable/jetbrains-mono, mermaid).
- No usar gray-matter (necesita Buffer en el navegador): parsear el frontmatter a mano.
- No inventar APIs: ante la duda, leer el package.json o README del paquete en node_modules.
- Al terminar cada tarea: npm test && npm run typecheck && npm run lint && npm run build, y pegar el resultado.
- No tocar content/ salvo que la tarea lo pida.

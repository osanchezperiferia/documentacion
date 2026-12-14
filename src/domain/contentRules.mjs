// @ts-check
// Reglas de contenido. Las usan scripts/content/ (validador y build); el navegador usa paths.mjs.
// Sin acceso a disco ni APIs de Vite: debe poder ejecutarse en ambos entornos.
import { analyzeMarkdown } from './markdownTree.mjs'
import { ICON_NAMES, PRINT_PATH, compareText, resolveImage, resolveMarkdownLink } from './paths.mjs'

// Viven en paths.mjs para que el navegador no cargue el motor de Markdown; se reexportan para scripts/ y test/.
export { ICON_NAMES, PRINT_PATH, compareText, resolveImage, resolveMarkdownLink }

/** Direcciones de primer nivel que usa el visor: ningún proyecto puede llamarse así. */
export const RESERVED_IDS = /** @type {const} */ (['pendientes'])

export const ASSET_EXTENSIONS =/** @type {const} */ (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif'])

// Archivos que un enlace puede adjuntar.
export const ATTACHMENT_EXTENSIONS = /** @type {const} */ ([...ASSET_EXTENSIONS, 'pdf', 'zip', 'csv', 'txt', 'json', 'docx', 'xlsx', 'pptx'])

/** Colección de Postman de un proyecto: api/<id>.postman_collection.json. Devuelve su ruta si está entre los archivos, o undefined.
 * @param {string} id @param {Iterable<string>} files rutas relativas a content/<id>/ */
export function postmanCollection(id, files) {
  const target = `api/${id}.postman_collection.json`
  for (const file of files) if (file === target) return target
  return undefined
}

/**
 * @typedef {object} Manifest
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {string} group
 * @property {number} order
 * @property {string} [repo]
 * @property {string} [version]
 * @property {typeof ICON_NAMES[number]} [icon]
 * @property {string[]} [tags]
 * @property {string} [badge] letras del distintivo; por defecto, las iniciales del nombre
 * @property {boolean} [start] proyecto por el que se recomienda empezar; como mucho uno en el catálogo
 * @property {string} [branch] ficha del proyecto: rama documentada
 * @property {string} [commit] ficha del proyecto: commit documentado
 * @property {string} [updated] ficha del proyecto: fecha AAAA-MM-DD de la última revisión
 * @property {string} [status] ficha del proyecto: estado de la documentación
 * @property {Record<string, { order?: number, hidden?: boolean, postman?: boolean }>} [pages] postman: la página muestra arriba el botón de la colección de Postman
 * @property {Record<string, { title: string }>} [sections] rótulo por carpeta; "" es la raíz
 */

/**
 * @typedef {object} ContentPage
 * @property {string} path
 * @property {string} source
 * @property {string} folder carpeta del archivo .md; vacía en la raíz
 * @property {string} title
 * @property {string | undefined} summary
 * @property {string[]} tags
 * @property {number | undefined} order
 * @property {string} markdown
 * @property {() => import('./markdownTree.mjs').Analysis} analyze analiza el Markdown la primera vez que se pide
 * @property {{ href: string, path: string }[]} attachments enlaces a archivos del proyecto
 * @property {boolean} hidden
 * @property {boolean} postman muestra arriba el botón de la colección de Postman (manifest pages.<ruta>.postman)
 */

/**
 * @param {string} file
 * @param {string} reason
 * @param {string} fix
 * @returns {never}
 */
export function contentError(file, reason, fix) {
  throw new Error(`${file} → ${reason} → ${fix}`)
}

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** @param {unknown} value @returns {value is string} */
function isText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

/** @param {unknown} tags */
function validTags(tags) {
  return Array.isArray(tags) && tags.length <= 3 && tags.every((tag) => isText(tag) && tag.length <= 20)
}

/** Fecha AAAA-MM-DD que existe en el calendario. @param {unknown} value */
function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const time = Date.parse(`${value}T00:00:00Z`)
  // Date.parse acepta días como el 31 de abril; al volver a texto se notaría el cambio de mes.
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value)
}

/** @param {string} value */
function isWebUrl(value) {
  try {
    return /^https?:\/\//i.test(value) && ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

/**
 * @param {unknown} input
 * @param {string} folder
 * @returns {Manifest}
 */
export function validateManifest(input, folder) {
  const file = `content/${folder}/manifest.json`
  if (!isObject(input)) contentError(file, 'manifest.json inválido', 'usa un objeto JSON válido')
  // El id es igual a la carpeta, así que también queda garantizado que es único.
  if (input.id !== folder) contentError(file, 'id distinto del nombre de la carpeta', `cambia id a ${folder}`)
  if (!/^[a-z0-9][a-z0-9-]*$/.test(folder)) contentError(file, `id inválido (${folder})`, 'usa minúsculas, números y guiones')
  if (RESERVED_IDS.some((id) => id === folder)) contentError(file, `id reservado (${folder})`, 'el visor usa esa dirección para otra página: renombra la carpeta y cambia id')
  for (const field of ['name', 'description', 'group']) {
    if (!isText(input[field])) contentError(file, `${field} debe ser un texto no vacío`, `completa ${field}`)
  }
  if (typeof input.order !== 'number' || !Number.isFinite(input.order)) contentError(file, 'order debe ser un número finito', 'define order con un número finito')
  if (input.version !== undefined && !isText(input.version)) contentError(file, 'version debe ser un texto no vacío', 'escríbela entre comillas, por ejemplo "1.0", o quita el campo')
  if (input.repo !== undefined && (!isText(input.repo) || !isWebUrl(input.repo))) contentError(file, 'repo debe ser una URL http o https', 'usa una dirección que empiece por https:// o quita el campo')
  if (input.icon !== undefined && !ICON_NAMES.some((name) => name === input.icon)) contentError(file, 'icon no existe en el mapa de Icon', `usa uno de: ${ICON_NAMES.join(', ')}`)
  if (input.tags !== undefined && !validTags(input.tags)) contentError(file, 'tags inválidos', 'usa hasta 3 textos no vacíos de máximo 20 caracteres')
  if (input.badge !== undefined && (typeof input.badge !== 'string' || !/^[\p{L}\p{N}]{2,3}$/u.test(input.badge))) contentError(file, 'badge inválido', 'usa 2 o 3 letras o números, por ejemplo "QM", o quita el campo')
  if (input.start !== undefined && typeof input.start !== 'boolean') contentError(file, 'start debe ser true o false', 'escribe "start": true en el proyecto por el que se empieza, o quita el campo')
  for (const field of ['branch', 'commit', 'status']) {
    if (input[field] !== undefined && !isText(input[field])) contentError(file, `${field} debe ser un texto no vacío`, `escríbelo entre comillas o quita ${field}`)
  }
  if (input.updated !== undefined && !isDate(input.updated)) contentError(file, `updated inválido (${String(input.updated)})`, 'usa una fecha real con el formato AAAA-MM-DD, por ejemplo "2026-11-03"')
  if (input.pages !== undefined && !isObject(input.pages)) contentError(file, 'pages debe ser un objeto', 'define pages como objeto de rutas')
  if (input.sections !== undefined && !isObject(input.sections)) contentError(file, 'sections debe ser un objeto', 'define sections como objeto de carpetas')
  return /** @type {Manifest} */ (/** @type {unknown} */ (input))
}

/** @param {string} source @param {string} file */
function parseMarkdown(source, file) {
  const lines = source.split(/\r?\n/)
  /** @type {Record<string, string>} */
  const metadata = {}
  if (lines[0] !== '---') return { metadata, markdown: source }
  const end = lines.indexOf('---', 1)
  if (end < 0) contentError(file, `falta el cierre del frontmatter en la línea ${lines.length + 1}`, 'añade una línea --- al final del frontmatter')
  for (let index = 1; index < end; index++) {
    const field = lines[index].match(/^([a-zA-Z]+):\s*(.*?)\s*$/)
    if (!field) contentError(file, `frontmatter inválido en la línea ${index + 1}`, 'usa el formato clave: valor')
    metadata[field[1]] = field[2].replace(/^(["'])(.*)\1$/, '$2')
  }
  return { metadata, markdown: lines.slice(end + 1).join('\n') }
}

/** @param {string} anchor */
function decodeAnchor(anchor) {
  try {
    return decodeURIComponent(anchor)
  } catch {
    return null
  }
}

/** @param {string} source ruta del .md dentro del proyecto */
function toPagePath(source) {
  return source.replace(/\.md$/i, '').replace(/(^|\/)index$/i, '').replace(/\/$/, '')
}

/** @param {string} source ruta del .md dentro del proyecto */
function toFolder(source) {
  return source.slice(0, Math.max(0, source.lastIndexOf('/')))
}

/**
 * Título tomado del documento. El h1 va al principio, así que casi siempre basta con analizar el primer bloque.
 * @param {string} markdown
 * @param {ContentPage['analyze']} analyze
 */
function documentTitle(markdown, analyze) {
  const head = markdown.replace(/^\s*\n/, '').split(/\n\s*\n/)[0]
  return analyzeMarkdown(head).h1Title || analyze().h1Title || analyze().headings[0]?.title
}

/**
 * @param {string} file
 * @param {string} source
 * @param {string} text
 * @param {Manifest} manifest
 * @returns {ContentPage}
 */
function readPage(file, source, text, manifest) {
  const path = toPagePath(source)
  const { metadata, markdown } = parseMarkdown(text, file)
  /** @type {import('./markdownTree.mjs').Analysis | undefined} */
  let analysis
  const analyze = () => (analysis ??= analyzeMarkdown(markdown))
  const tags = metadata.tags === undefined ? [] : metadata.tags.split(',').map((tag) => tag.trim())
  if (!validTags(tags)) contentError(file, 'tags inválidos', 'usa hasta 3 textos separados por comas, no vacíos y de máximo 20 caracteres')
  if (metadata.order !== undefined && (!metadata.order || !Number.isFinite(Number(metadata.order)))) contentError(file, `order inválido (${metadata.order})`, 'define order con un número finito')
  const options = manifest.pages?.[path]
  return {
    path,
    source,
    folder: toFolder(source),
    title: metadata.title || documentTitle(markdown, analyze) || source.split('/').slice(-1)[0].replace(/\.md$/i, ''),
    summary: metadata.summary,
    tags,
    order: options?.order ?? (metadata.order === undefined ? undefined : Number(metadata.order)),
    markdown,
    analyze,
    attachments: [],
    hidden: options?.hidden ?? false,
    postman: options?.postman ?? false,
  }
}

/**
 * Valida un enlace interno. Los externos y las rutas absolutas de la aplicación no se comprueban.
 * @param {string} file
 * @param {ContentPage} page
 * @param {ContentPage[]} pages
 * @param {string} href tal como llega al render (ya normalizado como URL)
 */
function checkLink(file, page, pages, href) {
  const shown = decodeAnchor(href) ?? href
  if (!href || href.startsWith('/') || href.startsWith('?') || /^[a-z][a-z\d+.-]*:/i.test(href)) return
  if (href.startsWith('#')) {
    const anchor = decodeAnchor(href.slice(1))
    if (anchor === null || (anchor && !page.analyze().ids.has(anchor))) contentError(file, `ancla inexistente en la página (${shown})`, 'usa el id de un encabezado de esta página; el título principal no necesita ancla')
    return
  }
  const resolved = resolveMarkdownLink(page.source, href)
  if (resolved) {
    const target = pages.find((item) => item.source === resolved.source)
    if (!target) contentError(file, `enlace roto (${shown})`, 'crea la página de destino o corrige la ruta')
    if (target.hidden && !page.hidden) contentError(file, `enlace a una página oculta (${shown})`, 'quita hidden en manifest.json o elimina el enlace')
    const anchor = resolved.suffix.match(/#(.*)$/)?.[1]
    const id = anchor === undefined ? undefined : decodeAnchor(anchor)
    if (id !== undefined && (id === null || !target.analyze().ids.has(id))) contentError(file, `ancla inexistente en enlace (${shown})`, 'usa el id de un encabezado de la página de destino; el título principal no necesita ancla')
    return
  }
  const name = href.split(/[?#]/)[0]
  if (!ATTACHMENT_EXTENSIONS.some((extension) => name.endsWith(`.${extension}`))) {
    contentError(file, `enlace relativo no admitido (${shown})`, `enlaza un archivo .md o un adjunto (${ATTACHMENT_EXTENSIONS.join(', ')}, extensión en minúsculas)`)
  }
  const asset = resolveImage(page.source, href)
  if (asset.type !== 'local') contentError(file, `enlace con codificación inválida (${shown})`, 'renombra el archivo sin % o escribe % como %25')
  page.attachments.push({ href, path: asset.path })
}

/**
 * Comprueba encabezados y enlaces. Obliga a analizar todas las páginas.
 * @param {string} folder
 * @param {ContentPage[]} pages
 */
function checkContent(folder, pages) {
  for (const page of pages) {
    const file = `content/${folder}/${page.source}`
    const { h1Count, h1Misplaced, links } = page.analyze()
    if (h1Count > 1) contentError(file, 'más de un h1', 'deja un solo título de nivel 1 (# o subrayado con ===) y cambia los demás a ##')
    if (h1Misplaced) contentError(file, 'h1 fuera del inicio', 'pon el título de nivel 1 al principio del documento o cámbialo a ##')
    for (const href of links) checkLink(file, page, pages, href)
  }
}

/**
 * Valida un proyecto completo y devuelve su manifest y todas sus páginas (incluidas las ocultas).
 * @param {string} folder
 * @param {unknown} input contenido ya parseado de manifest.json
 * @param {{ source: string, text: string }[]} files archivos .md con su ruta relativa al proyecto
 */
export function readProject(folder, input, files) {
  const manifest = validateManifest(input, folder)
  const manifestFile = `content/${folder}/manifest.json`
  for (const { source } of files) {
    // #, ?, % y los espacios romperían la URL de la página.
    const name = source.split('/').find((part) => /[#?%\s]/.test(part))
    if (name !== undefined) contentError(`content/${folder}/${source}`, `nombre con caracteres no permitidos (${name})`, 'usa solo letras, números, guiones y guiones bajos')
  }
  const paths = new Set(files.map((file) => toPagePath(file.source)))
  if (paths.size !== files.length) contentError(manifestFile, 'rutas de páginas duplicadas', 'renombra los archivos que comparten ruta')
  const reserved = files.find((file) => { const path = toPagePath(file.source); return path === PRINT_PATH || path.startsWith(`${PRINT_PATH}/`) })
  if (reserved) contentError(`content/${folder}/${reserved.source}`, `ruta reservada (${PRINT_PATH})`, 'el visor usa esa dirección para la vista de impresión (PDF): renombra el archivo o la carpeta')
  for (const [path, options] of Object.entries(manifest.pages ?? {})) {
    if (!paths.has(path)) contentError(manifestFile, `página inexistente (${path})`, 'crea el archivo .md o quita la entrada de pages')
    if (!isObject(options) || (options.order !== undefined && (typeof options.order !== 'number' || !Number.isFinite(options.order))) || (options.hidden !== undefined && typeof options.hidden !== 'boolean') || (options.postman !== undefined && typeof options.postman !== 'boolean')) {
      contentError(manifestFile, `configuración inválida de página (${path})`, 'usa order numérico, y hidden y postman booleanos')
    }
  }
  const pages = files.map((file) => readPage(`content/${folder}/${file.source}`, file.source, file.text, manifest))
  for (const [key, options] of Object.entries(manifest.sections ?? {})) {
    if (!pages.some((page) => page.path && page.folder === key)) {
      contentError(manifestFile, `sección inexistente (${key})`, 'usa la ruta de una carpeta con páginas ("" para la raíz) o quita la entrada de sections')
    }
    if (!isObject(options) || !isText(options.title)) contentError(manifestFile, `configuración inválida de sección (${key})`, 'define title con un texto no vacío')
  }
  checkContent(folder, pages)
  return { manifest, pages }
}

/** Primero las páginas con order, de menor a mayor; las que no lo tienen van al final, por ruta. @param {ContentPage} a @param {ContentPage} b */
function comparePages(a, b) {
  if (a.order !== b.order) {
    if (a.order === undefined) return 1
    if (b.order === undefined) return -1
    return a.order - b.order
  }
  return compareText(a.path, b.path)
}

/** @param {string} folder */
function defaultLabel(folder) {
  if (!folder) return 'General'
  const label = folder.split('/').map((segment) => segment.replace(/[-_]+/g, ' ')).join(' / ')
  return label.charAt(0).toLocaleUpperCase('es') + label.slice(1)
}

/**
 * Único cálculo de secciones y orden de lectura. El menú, la portada, las migas y anterior/siguiente parten de aquí.
 * Cada carpeta es una sección (su index.md incluido). La raíz va primero y las demás según su primera página.
 * @param {ContentPage[]} pages páginas publicables
 * @param {Manifest['sections']} [options]
 */
export function organizePages(pages, options) {
  const sorted = [...pages].sort(comparePages)
  const listed = sorted.filter((page) => page.path)
  const folders = [...new Set(listed.map((page) => page.folder))].sort((a, b) => Number(Boolean(a)) - Number(Boolean(b)))
  return {
    pages: [...sorted.filter((page) => !page.path), ...folders.flatMap((folder) => listed.filter((page) => page.folder === folder))],
    sections: folders.map((folder) => ({ folder, label: options?.[folder]?.title ?? defaultLabel(folder) })),
  }
}

/**
 * Lo que se publica de un proyecto: sin las páginas ocultas y en el orden de lectura de organizePages.
 * @param {ContentPage[]} pages todas las páginas, incluidas las ocultas
 * @param {Manifest['sections']} [options]
 */
export function publishPages(pages, options) {
  return organizePages(pages.filter((page) => !page.hidden), options)
}

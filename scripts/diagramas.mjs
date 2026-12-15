// Exporta los diagramas Mermaid de cada proyecto tal como se dibujan en pantalla (tema claro del portal),
// en exportes/diagramas/<id>/, con numeración propia y continua en el orden del menú (scripts/diagramPaths.mjs):
//   npm run diagramas                    -> todos los proyectos de content/ con diagramas
//   npm run diagramas -- qr-management   -> solo los indicados
// Usa el visor ya compilado (dist/) y el mismo Chrome sin ventana que npm run pdf (headlessChrome.mjs).
// Por diagrama: un SVG con sus estilos y fuentes incrustados y fondo blanco, y su PNG a escala 2.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadContent } from './content/loadContent.mjs'
import { publishPages } from '../src/domain/contentRules.mjs'
import { diagramName, pageFolders } from './diagramPaths.mjs'
import { findBrowser, launchBrowser, pause, serveDist } from './headlessChrome.mjs'
import { pdfProjects } from './pdfProjects.mjs'

const root = path.resolve(fileURLToPath(import.meta.url), '../..')
const dist = path.join(root, 'dist')
const contentDir = path.join(root, 'content')
const output = path.join(root, 'exportes', 'diagramas')
/** Lo que puede tardar una página en descargarse y dibujar sus diagramas. */
const TIMEOUT = 60_000
const SCALE = 2
/** Dirección del visor para los enlaces de indice.html; por defecto, npm run preview. */
const VISOR_URL = (process.env.VISOR_URL ?? 'http://localhost:4173').replace(/\/+$/, '')

function fail(message) {
  console.error(message)
  process.exit(1)
}

if (!fs.existsSync(path.join(dist, 'index.html'))) fail('No existe dist/index.html: corre primero "npm run build".')

let ids
try {
  ids = pdfProjects(contentDir, process.argv.slice(2))
} catch (error) {
  fail(`No se pueden exportar los diagramas: ${error.message}.`)
}

/** Bloques ```mermaid de un archivo Markdown. @param {string} text */
const mermaidBlocks = (text) => (text.match(/^ {0,3}(`{3,}|~{3,})\s*mermaid\b/gm) ?? []).length

const projects = new Map(loadContent(contentDir).map(({ directory, manifest, pages }) => [manifest.id, {
  project: { id: manifest.id, name: manifest.name, ...publishPages(pages, manifest.sections) },
  directory,
}]))

const browser = findBrowser()
if (!browser) fail('No encontré Chrome ni Edge. Indica la ruta del ejecutable con la variable CHROME.')

// --- En la página del visor -------------------------------------------------------------------------------

/** ¿Terminó de descargar la página y dibujar sus `expected` diagramas (o mostrar su error)? */
function pageReady(expected) {
  const main = document.querySelector('main')
  if (!main || !main.querySelector('h1') || document.querySelector('[data-loading], [data-diagram-pending]')) return false
  const done = main.querySelectorAll('[data-diagram] [role="region"] svg').length + main.querySelectorAll('[role="alert"]').length
  return done >= expected && document.fonts.status === 'loaded'
}

/** Cada diagrama de la página como SVG autónomo: estilos de mermaid, fuentes en base64, fondo blanco y tamaño propio. */
async function extractDiagrams() {
  const NS = 'http://www.w3.org/2000/svg'
  const main = document.querySelector('main')
  const headings = [...main.querySelectorAll('h2[id], h3[id], h4[id]')]
  const faces = [...document.styleSheets].flatMap((sheet) => {
    try {
      return [...sheet.cssRules].filter((rule) => rule instanceof CSSFontFaceRule).map((rule) => ({ rule, base: sheet.href ?? location.href }))
    } catch {
      return []
    }
  })
  const unquote = (family) => family.trim().replace(/^["']|["']$/g, '')
  const fontCache = new Map()
  async function embed(url) {
    if (!fontCache.has(url)) {
      fontCache.set(url, fetch(url).then((response) => response.blob()).then((blob) => new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(blob)
      })))
    }
    return fontCache.get(url)
  }

  const result = []
  for (const box of main.querySelectorAll('[data-diagram]')) {
    const svg = box.querySelector('[role="region"] svg')
    if (!svg) continue
    const heading = headings.filter((item) => item.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).pop()
    const view = svg.viewBox.baseVal
    const width = view.width || svg.getBoundingClientRect().width
    const height = view.height || svg.getBoundingClientRect().height

    // Fuentes que usa el dibujo: familia, grosor y estilo de cada elemento con texto.
    const used = new Set()
    for (const element of [svg, ...svg.querySelectorAll('*')]) {
      if (!element.textContent?.trim()) continue
      const style = getComputedStyle(element)
      for (const family of style.fontFamily.split(',').map(unquote)) used.add(`${family}|${style.fontWeight}|${style.fontStyle}`)
    }
    const css = []
    for (const { rule, base } of faces) {
      const family = unquote(rule.style.getPropertyValue('font-family'))
      const weight = rule.style.getPropertyValue('font-weight') || '400'
      const fontStyle = rule.style.getPropertyValue('font-style') || 'normal'
      if (!used.has(`${family}|${weight}|${fontStyle}`)) continue
      const url = /url\(["']?([^"')]+)["']?\)/.exec(rule.style.getPropertyValue('src'))?.[1]
      if (!url) continue
      const data = await embed(new URL(url, base).href)
      css.push(`@font-face{font-family:"${family}";src:url(${data}) format("woff2");font-weight:${weight};font-style:${fontStyle};}`)
    }
    // Lo que las etiquetas heredan del visor (MermaidDiagram.module.css, .canvas).
    css.push('svg{line-height:1.6;overflow-wrap:normal;}svg p{margin:0;}')

    const copy = svg.cloneNode(true)
    copy.setAttribute('xmlns', NS)
    copy.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')
    copy.setAttribute('width', String(width))
    copy.setAttribute('height', String(height))
    copy.style.removeProperty('max-width')
    copy.style.setProperty('background-color', '#ffffff')
    const style = document.createElementNS(NS, 'style')
    style.textContent = css.join('\n')
    const background = document.createElementNS(NS, 'rect')
    for (const [name, value] of [['x', view.x], ['y', view.y], ['width', width], ['height', height], ['fill', '#ffffff']]) background.setAttribute(name, String(value))
    copy.insertBefore(background, copy.firstChild)
    copy.insertBefore(style, copy.firstChild)
    const accTitle = svg.getAttribute('aria-label')?.replace(/^Diagrama:?\s*/, '').trim() ?? ''
    result.push({ heading: heading?.textContent?.trim() ?? '', accTitle, width, height, svg: new XMLSerializer().serializeToString(copy) })
  }
  const errors = [...main.querySelectorAll('[role="alert"]')].map((item) => item.textContent?.trim() ?? '')
  return { title: main.querySelector('h1')?.textContent?.trim() ?? '', diagrams: result, errors }
}

/** Pone el SVG solo, sobre blanco, y devuelve su caja cuando sus fuentes están listas. */
async function showAlone(svg) {
  document.documentElement.style.background = '#ffffff'
  document.body.style.margin = '0'
  document.body.innerHTML = svg
  await document.fonts.ready
  await Promise.all([...document.fonts].map((font) => font.load().catch(() => {})))
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const box = document.querySelector('svg').getBoundingClientRect()
  return { x: box.x, y: box.y, width: box.width, height: box.height }
}

// --- En Node ----------------------------------------------------------------------------------------------

const call = (fn, ...args) => `(${fn})(${args.map((arg) => JSON.stringify(arg)).join(',')})`

const { server, origin } = await serveDist(dist)
const { send, close } = launchBrowser(browser)

async function openTab(url) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  await send('Page.enable', {}, sessionId)
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId)
  // El tema del portal en claro, sin depender del sistema.
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('docviewer-theme', 'light') } catch {}" }, sessionId)
  if (url) await send('Page.navigate', { url }, sessionId)
  return { targetId, sessionId }
}

async function evaluate(sessionId, expression) {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId)
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
  return result.value
}

/** PNG del SVG autónomo a escala 2: se dibuja solo en una pestaña aparte y se captura su caja. */
async function toPng(sessionId, diagram) {
  await send('Emulation.setDeviceMetricsOverride', { width: Math.ceil(diagram.width), height: Math.ceil(diagram.height), deviceScaleFactor: SCALE, mobile: false }, sessionId)
  const clip = await evaluate(sessionId, call(showAlone, diagram.svg))
  const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 }, captureBeyondViewport: true, fromSurface: true }, sessionId)
  return Buffer.from(data, 'base64')
}

const html = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const href = (parts) => parts.map(encodeURIComponent).join('/')

/**
 * indice.html: secciones, grupos y páginas con sus títulos reales, la carpeta de cada página, el enlace a la página
 * del visor de donde sale y cada diagrama con su vista previa y sus enlaces al SVG y al PNG.
 */
function writeIndex(folder, name, entries) {
  const sections = []
  for (const entry of entries) {
    let section = sections.at(-1)
    if (section?.folder !== entry.folders[0]) sections.push(section = { folder: entry.folders[0], title: entry.titles[0], pages: [] })
    section.pages.push(entry)
  }
  const body = sections.map((section) => {
    const pages = section.pages.map((page) => {
      const label = page.titles.slice(1).join(' › ') || page.title
      const files = page.files.map((file) => {
        const svg = href([...page.folders, `${file.name}.svg`])
        const png = href([...page.folders, `${file.name}.png`])
        return `<li><a href="${svg}"><img src="${svg}" alt="${html(file.title)}" loading="lazy"></a><strong>${html(file.title)}</strong><span><a href="${svg}">${html(file.name)}.svg</a> · <a href="${png}">PNG</a></span></li>`
      }).join('\n')
      return `<h3>${page.number ? `<span class="n">${html(page.number)}</span> ` : ''}${html(label)}</h3>
<p class="meta"><code>${html(page.folders.join('/'))}/</code> · <a href="${html(page.url)}">Ver en el visor</a></p>
<ul>
${files}
</ul>`
    }).join('\n')
    return `<section>
<h2>${html(section.title)}</h2>
<p class="meta"><code>${html(section.folder)}/</code></p>
${pages}
</section>`
  }).join('\n')
  const total = entries.reduce((sum, entry) => sum + entry.files.length, 0)
  fs.writeFileSync(path.join(folder, 'indice.html'), `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${html(name)} · diagramas</title>
<style>
body{margin:32px auto;max-width:1100px;padding:0 24px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#0f172a;background:#f7f7fc}
h1{margin-bottom:4px}h2{margin:40px 0 0;border-bottom:2px solid #0b7dbb;padding-bottom:4px}h3{margin:24px 0 2px;font-size:16px}
.n{color:#0a6597}.meta{margin:4px 0 10px;color:#475569;font-size:13px}code{font-size:12px}
ul{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;margin:0;padding:0;list-style:none}
li{display:flex;flex-direction:column;gap:6px;padding:12px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;font-size:13px}
li img{width:100%;height:160px;object-fit:contain}a{color:#0a6597}
</style>
</head>
<body>
<h1>${html(name)}</h1>
<p>${total} diagramas. Los enlaces "Ver en el visor" apuntan a ${html(VISOR_URL)} (variable VISOR_URL).</p>
${body}
</body>
</html>
`)
}

async function exportProject(id) {
  const { project, directory } = projects.get(id)
  const counts = new Map(project.pages.map((page) => [page, mermaidBlocks(fs.readFileSync(path.join(directory, page.source), 'utf8'))]))
  const pages = pageFolders(project, (page) => counts.get(page) ?? 0).map((entry) => ({ ...entry, expected: counts.get(entry.page) ?? 0 }))
  const expected = pages.reduce((sum, entry) => sum + entry.expected, 0)
  const folder = path.join(output, id)
  fs.rmSync(folder, { recursive: true, force: true })
  if (!expected) return { id, expected, svg: 0, png: 0, problems: [] }

  const viewer = await openTab()
  const render = await openTab()
  const problems = []
  const entries = []
  let svgCount = 0
  let pngCount = 0
  try {
    for (const entry of pages) {
      const pagePath = `/${id}${entry.page.path ? `/${entry.page.path}` : ''}`
      await send('Page.navigate', { url: `${origin}${pagePath}` }, viewer.sessionId)
      const limit = Date.now() + TIMEOUT
      while (!(await evaluate(viewer.sessionId, call(pageReady, entry.expected)).catch(() => false))) {
        if (Date.now() > limit) break
        await pause(200)
      }
      await pause(150)
      const { diagrams, errors } = await evaluate(viewer.sessionId, call(extractDiagrams))
      for (const error of errors) problems.push(`${entry.page.source}: ${error}`)
      if (diagrams.length !== entry.expected) problems.push(`${entry.page.source}: ${entry.expected} bloques mermaid y ${diagrams.length} diagramas dibujados`)
      if (!diagrams.length) continue
      const target = path.join(folder, ...entry.folders)
      fs.mkdirSync(target, { recursive: true })
      const files = []
      for (const [index, diagram] of diagrams.entries()) {
        const name = diagramName(index + 1, { heading: diagram.heading, accTitle: diagram.accTitle, page: entry.page })
        fs.writeFileSync(path.join(target, `${name}.svg`), `<?xml version="1.0" encoding="UTF-8"?>\n${diagram.svg}\n`)
        svgCount++
        fs.writeFileSync(path.join(target, `${name}.png`), await toPng(render.sessionId, diagram))
        pngCount++
        files.push({ name, title: diagram.accTitle || diagram.heading || entry.page.title })
      }
      entries.push({ folders: entry.folders, titles: entry.titles, number: entry.number, title: entry.page.title, url: `${VISOR_URL}${pagePath}`, files })
    }
  } finally {
    for (const tab of [viewer, render]) await send('Target.closeTarget', { targetId: tab.targetId }).catch(() => {})
  }
  writeIndex(folder, project.name, entries)
  return { id, expected, svg: svgCount, png: pngCount, problems }
}

let failures = 0
try {
  for (const id of ids) {
    const started = Date.now()
    try {
      const { expected, svg, png, problems } = await exportProject(id)
      if (!expected) {
        console.log(`${id}: sin diagramas, no se exporta`)
        continue
      }
      console.log(`${id}: ${expected} bloques mermaid, ${svg} SVG, ${png} PNG  ${((Date.now() - started) / 1000).toFixed(1)} s`)
      for (const problem of problems) console.error(`  ${problem}`)
      if (problems.length || svg !== expected) failures++
    } catch (error) {
      failures++
      console.error(`${id}: ${error.message}`)
    }
  }
  console.log(`\nDiagramas en ${output}`)
} finally {
  await close()
  server.close()
}
process.exit(failures ? 1 : 0)

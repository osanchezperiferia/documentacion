// Genera el PDF completo de cada proyecto en public/pdf/<id>.pdf, desde dist/, y a su lado
// public/pdf/<id>.json con la huella del contenido de content/<id>/ (contentHash) y la fecha. El botón "Descargar PDF"
// descarga ese archivo; el build avisa si el contenido cambió después (scripts/pdfStatus.mjs).
//   npm run pdf                          -> compila el visor y genera todos
//   npm run pdf:solo -- qr-management    -> sin compilar, solo los proyectos indicados
// Sirve dist/ con un servidor mínimo y usa el Chrome (o Edge) instalado, sin ventana y por
// --remote-debugging-pipe: no necesita dependencias. Otro navegador: variable CHROME con la ruta.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRINT_PATH, PRINT_SILENT } from '../src/domain/paths.mjs'
import { pdfProjects } from './pdfProjects.mjs'
import { contentHash, pdfDirectory } from './pdfStatus.mjs'

const root = path.resolve(fileURLToPath(import.meta.url), '../..')
const dist = path.join(root, 'dist')
const output = pdfDirectory(root)
/** Lo que puede tardar un proyecto en descargar sus páginas y dibujar sus diagramas. */
const TIMEOUT = 5 * 60_000

function fail(message) {
  console.error(message)
  process.exit(1)
}

if (!fs.existsSync(path.join(dist, 'index.html'))) fail('No existe dist/index.html: corre primero "npm run build" (o usa "npm run pdf").')

let ids
try {
  ids = pdfProjects(path.join(root, 'content'), process.argv.slice(2))
} catch (error) {
  fail(`No se pueden generar los PDF: ${error.message}.`)
}
if (!ids.length) fail('No hay proyectos en content/.')

const browser = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge',
].find((file) => file && fs.existsSync(file))
if (!browser) fail('No encontré Chrome ni Edge. Indica la ruta del ejecutable con la variable CHROME.')

// Servidor estático de dist/: un archivo si existe y, si no, index.html para las rutas de React Router.
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8',
}
const server = http.createServer((request, response) => {
  let file
  try {
    file = path.join(dist, decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname))
  } catch {
    file = ''
  }
  if (!file.startsWith(dist + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) file = path.join(dist, 'index.html')
  response.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream' })
  fs.createReadStream(file).pipe(response)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const origin = `http://127.0.0.1:${server.address().port}`

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'visor-pdf-'))
const chrome = spawn(
  browser,
  ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank'],
  { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
)

// Protocolo DevTools por el pipe: mensajes JSON terminados en \0.
const waiting = new Map()
let nextId = 0
let chunks = []
chrome.stdio[4].on('data', (data) => {
  let start = 0
  for (let end = data.indexOf(0); end >= 0; end = data.indexOf(0, start)) {
    chunks.push(data.subarray(start, end))
    const message = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    chunks = []
    start = end + 1
    const pending = message.id && waiting.get(message.id)
    if (pending) {
      waiting.delete(message.id)
      if (message.error) pending.reject(new Error(message.error.message))
      else pending.resolve(message.result)
    }
  }
  if (start < data.length) chunks.push(data.subarray(start))
})
chrome.on('exit', () => {
  for (const pending of waiting.values()) pending.reject(new Error('Chrome se cerró'))
  waiting.clear()
})
chrome.on('error', (error) => {
  for (const pending of waiting.values()) pending.reject(error)
  waiting.clear()
})
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const id = ++nextId
  waiting.set(id, { resolve, reject })
  chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0')
})
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function generate(id) {
  const { targetId } = await send('Target.createTarget', { url: `${origin}/${id}/${PRINT_PATH}/${PRINT_SILENT}` })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  try {
    const limit = Date.now() + TIMEOUT
    for (;;) {
      const { result } = await send('Runtime.evaluate', { expression: "document.documentElement.dataset.listo === '1'", returnByValue: true }, sessionId)
      if (result?.value === true) break
      if (Date.now() > limit) throw new Error(`la vista de impresión no terminó de descargar las páginas y dibujar los diagramas en ${TIMEOUT / 60_000} minutos (revísala en ${origin}/${id}/${PRINT_PATH}/${PRINT_SILENT})`)
      await pause(300)
    }
    const { data } = await send('Page.printToPDF', { landscape: true, printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false, generateDocumentOutline: true }, sessionId)
    const file = path.join(output, `${id}.pdf`)
    fs.writeFileSync(file, Buffer.from(data, 'base64'))
    const status = { contentHash: contentHash(root, id), generated: new Date().toISOString() }
    fs.writeFileSync(path.join(output, `${id}.json`), `${JSON.stringify(status, null, 2)}\n`)
    return file
  } finally {
    await send('Target.closeTarget', { targetId }).catch(() => {})
  }
}

let failures = 0
try {
  fs.mkdirSync(output, { recursive: true })
  for (const id of ids) {
    const started = Date.now()
    try {
      const file = await generate(id)
      console.log(`${id}.pdf  ${Math.round(fs.statSync(file).size / 1024)} KB  ${((Date.now() - started) / 1000).toFixed(1)} s`)
    } catch (error) {
      failures++
      console.error(`${id}: ${error.message}`)
    }
  }
  console.log(`\nPDF en ${output}. Haz commit del PDF y de su .json.`)
} finally {
  await Promise.race([send('Browser.close').catch(() => {}), pause(2000)])
  chrome.kill()
  server.close()
  await pause(500)
  try {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  } catch {
    console.warn(`No se pudo borrar el perfil temporal ${profile}: Chrome aún lo tenía abierto.`)
  }
}
process.exit(failures ? 1 : 0)

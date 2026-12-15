// Genera el PDF completo de cada proyecto en public/pdf/<id>.pdf, desde dist/, y a su lado
// public/pdf/<id>.json con la huella del contenido de content/<id>/ (contentHash) y la fecha. El botón "Descargar PDF"
// descarga ese archivo; el build avisa si el contenido cambió después (scripts/pdfStatus.mjs).
//   npm run pdf                          -> compila el visor y genera todos
//   npm run pdf:solo -- qr-management    -> sin compilar, solo los proyectos indicados
// Sirve dist/ con un servidor mínimo y usa el Chrome (o Edge) instalado, sin ventana y por
// --remote-debugging-pipe: no necesita dependencias. Otro navegador: variable CHROME con la ruta.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRINT_PATH, PRINT_SILENT } from '../src/domain/paths.mjs'
import { findBrowser, launchBrowser, pause, serveDist } from './headlessChrome.mjs'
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

const browser = findBrowser()
if (!browser) fail('No encontré Chrome ni Edge. Indica la ruta del ejecutable con la variable CHROME.')

const { server, origin } = await serveDist(dist)
const { send, close } = launchBrowser(browser)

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
  await close()
  server.close()
}
process.exit(failures ? 1 : 0)

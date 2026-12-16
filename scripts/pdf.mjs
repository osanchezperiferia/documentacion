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
import { findBrowser, launchBrowser, serveDist } from './headlessChrome.mjs'
import { generatePdf } from './pdfGenerate.mjs'
import { pdfProjects } from './pdfProjects.mjs'
import { pdfDirectory } from './pdfStatus.mjs'

const root = path.resolve(fileURLToPath(import.meta.url), '../..')
const dist = path.join(root, 'dist')
const output = pdfDirectory(root)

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

let failures = 0
try {
  for (const id of ids) {
    const started = Date.now()
    try {
      const file = await generatePdf({ send, origin, root, id })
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

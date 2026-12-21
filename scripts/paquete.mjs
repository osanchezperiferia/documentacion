// Arma el paquete de entrega de cada servicio en exportes/paquetes/<id>/ (ignorada en git):
//   <id>.pdf, <id>.postman_collection.json (si existe) y diagramas/ (estructura numerada e indice.html).
//   npm run paquete                    -> todos los proyectos de content/ salvo los _ e inicio
//   npm run paquete -- qr-management   -> solo los indicados
// Si public/pdf/<id>.json tiene la huella del contenido actual (pdfUpToDate), copia ese PDF tal cual; si no, o si
// no existe, lo genera con lo mismo que npm run pdf:solo (pdfGenerate.mjs: también actualiza public/pdf/<id>.pdf y
// su .json). Al empezar borra solo exportes/paquetes/<id>/ de ese servicio; los diagramas los genera ahí mismo, en
// diagramas/, con lo mismo que npm run diagramas (diagramExport.mjs), y copia el PDF y Postman (paqueteFiles.mjs).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { findBrowser, launchBrowser, serveDist } from './headlessChrome.mjs'
import { generatePdf } from './pdfGenerate.mjs'
import { clearPackage, copyIntoPackage, diagramsDirectory, packageContents, packageFiles, packageServices, packagesDirectory, pdfUpToDate } from './paqueteFiles.mjs'

// diagramExport.mjs importa src/domain/registry.ts: primero los hooks que lo resuelven en Node.
await import('../test/setup.mjs')
const { createDiagramExporter } = await import('./diagramExport.mjs')

const root = path.resolve(fileURLToPath(import.meta.url), '../..')
const dist = path.join(root, 'dist')
const contentDir = path.join(root, 'content')

function fail(message) {
  console.error(message)
  process.exit(1)
}

if (!fs.existsSync(path.join(dist, 'index.html'))) fail('No existe dist/index.html: corre primero "npm run build".')

let ids
try {
  ids = packageServices(contentDir, process.argv.slice(2))
} catch (error) {
  fail(`No se pueden armar los paquetes: ${error.message}.`)
}
if (!ids.length) fail('No hay servicios en content/.')

const browser = findBrowser()
if (!browser) fail('No encontré Chrome ni Edge. Indica la ruta del ejecutable con la variable CHROME.')

const { server, origin } = await serveDist(dist)
const { send, close } = launchBrowser(browser)
const { exportProject } = createDiagramExporter({ send, origin, contentDir })

const results = []
let failures = 0
try {
  for (const id of ids) {
    const started = Date.now()
    console.log(`${id}...`)
    try {
      clearPackage(root, id)
      const pdfReused = pdfUpToDate(root, id)
      if (pdfReused) console.log('  PDF al día: se copia el de public/pdf/')
      else await generatePdf({ send, origin, root, id })
      const diagrams = await exportProject(id, diagramsDirectory(root, id))
      for (const problem of diagrams.problems) console.error(`  ${problem}`)
      copyIntoPackage(root, id, packageFiles(root, id))
      const contents = packageContents(root, id)
      const count = (extension) => contents.filter((name) => name.startsWith('diagramas/') && name.endsWith(extension)).length
      const result = {
        id,
        pdf: contents.includes(`${id}.pdf`),
        pdfReused,
        postman: contents.includes(`${id}.postman_collection.json`),
        mermaid: diagrams.expected,
        svg: count('.svg'),
        png: count('.png'),
        seconds: (Date.now() - started) / 1000,
      }
      results.push(result)
      if (diagrams.problems.length || result.svg !== result.mermaid || result.png !== result.mermaid) failures++
    } catch (error) {
      failures++
      results.push({ id, error: error.message })
      console.error(`  ${error.message}`)
    }
  }
} finally {
  await close()
  server.close()
}

console.log(`\nPaquetes en ${packagesDirectory(root)}`)
for (const result of results) {
  if (result.error) {
    console.log(`${result.id}: ❌ ${result.error}`)
    continue
  }
  const diagrams = result.svg === result.mermaid && result.png === result.mermaid ? '✅' : `❌ (${result.mermaid} bloques mermaid)`
  console.log(`${result.id}: PDF ${result.pdf ? '✅' : '❌'}${result.pdfReused ? ' (reutilizado)' : ''}, Postman ${result.postman ? '✅' : '—'}, ${result.svg} SVG y ${result.png} PNG ${diagrams}  ${result.seconds.toFixed(1)} s`)
}
process.exit(failures ? 1 : 0)

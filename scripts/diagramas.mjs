// Exporta los diagramas Mermaid de cada proyecto tal como se dibujan en pantalla (tema claro del portal),
// en exportes/paquetes/<id>/diagramas/ (paqueteFiles.mjs), con numeración propia y continua en el orden del menú (scripts/diagramPaths.mjs):
//   npm run diagramas                    -> todos los proyectos de content/ con diagramas
//   npm run diagramas -- qr-management   -> solo los indicados
// Usa el visor ya compilado (dist/) y el mismo Chrome sin ventana que npm run pdf (headlessChrome.mjs).
// Por diagrama: un SVG con sus estilos y fuentes incrustados y fondo blanco, y su PNG a escala 2.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createDiagramExporter } from './diagramExport.mjs'
import { findBrowser, launchBrowser, serveDist } from './headlessChrome.mjs'
import { diagramsDirectory, packagesDirectory } from './paqueteFiles.mjs'
import { pdfProjects } from './pdfProjects.mjs'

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
  ids = pdfProjects(contentDir, process.argv.slice(2))
} catch (error) {
  fail(`No se pueden exportar los diagramas: ${error.message}.`)
}

const browser = findBrowser()
if (!browser) fail('No encontré Chrome ni Edge. Indica la ruta del ejecutable con la variable CHROME.')

const { server, origin } = await serveDist(dist)
const { send, close } = launchBrowser(browser)
const { exportProject } = createDiagramExporter({ send, origin, contentDir })

let failures = 0
try {
  for (const id of ids) {
    const started = Date.now()
    try {
      const { expected, svg, png, problems } = await exportProject(id, diagramsDirectory(root, id))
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
  console.log(`\nDiagramas en ${packagesDirectory(root)}/<id>/diagramas`)
} finally {
  await close()
  server.close()
}
process.exit(failures ? 1 : 0)

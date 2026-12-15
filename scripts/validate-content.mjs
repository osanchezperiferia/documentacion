import path from 'node:path'
import { loadContent } from './content/loadContent.mjs'
import { validateTables } from './markdownTables.mjs'
import { pdfWarnings } from './pdfStatus.mjs'

const projects = loadContent(path.resolve('content'))

// Tablas Markdown de todo content/, también las de las carpetas _: sin filas con la primera celda vacía
// ni con más o menos celdas que el encabezado.
validateTables(path.resolve('content'))

// Un PDF desactualizado no detiene el build: solo se avisa.
for (const warning of pdfWarnings(path.resolve('.'), projects.map(({ manifest }) => manifest.id))) {
  console.warn(`ADVERTENCIA: ${warning}`)
}

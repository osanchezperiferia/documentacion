import path from 'node:path'
import { loadContent } from './content/loadContent.mjs'
import { pdfWarnings } from './pdfStatus.mjs'

const projects = loadContent(path.resolve('content'))

// Un PDF desactualizado no detiene el build: solo se avisa.
for (const warning of pdfWarnings(path.resolve('.'), projects.map(({ manifest }) => manifest.id))) {
  console.warn(`ADVERTENCIA: ${warning}`)
}

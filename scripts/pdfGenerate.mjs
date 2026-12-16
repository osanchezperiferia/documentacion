// @ts-check
// Genera el PDF de un proyecto desde la vista de impresión del visor compilado (dist/), con el Chrome sin ventana
// de headlessChrome.mjs. Lo usan npm run pdf, pdf:solo y paquete. Escribe public/pdf/<id>.pdf y, a su lado,
// public/pdf/<id>.json con la huella del contenido (contentHash) y la fecha en que se generó.
import fs from 'node:fs'
import path from 'node:path'
import { PRINT_PATH, PRINT_SILENT } from '../src/domain/paths.mjs'
import { pause } from './headlessChrome.mjs'
import { contentHash, pdfDirectory } from './pdfStatus.mjs'

/** Lo que puede tardar un proyecto en descargar sus páginas y dibujar sus diagramas. */
const TIMEOUT = 5 * 60_000

/** Claves de fecha que Chrome escribe en el diccionario Info del PDF. */
const DATE_ENTRY = /\/(?:CreationDate|ModDate)\s*\((?:\\.|[^\\)])*\)/g

/**
 * Quita las fechas de los metadatos del PDF (/CreationDate y /ModDate): cada entrada se cambia por espacios
 * del mismo largo, así no se mueve ningún byte y la tabla xref sigue siendo válida.
 * @param {Buffer} pdf
 * @returns {Buffer}
 */
export function stripPdfDates(pdf) {
  const text = pdf.toString('latin1')
  return Buffer.from(text.replace(DATE_ENTRY, (entry) => ' '.repeat(entry.length)), 'latin1')
}

/**
 * Genera public/pdf/<id>.pdf y su .json. Devuelve la ruta del PDF.
 * @param {{ send: (method: string, params?: object, sessionId?: string) => Promise<any>, origin: string, root: string, id: string }} options
 */
export async function generatePdf({ send, origin, root, id }) {
  const output = pdfDirectory(root)
  fs.mkdirSync(output, { recursive: true })
  const url = `${origin}/${id}/${PRINT_PATH}/${PRINT_SILENT}`
  const { targetId } = await send('Target.createTarget', { url })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  try {
    const limit = Date.now() + TIMEOUT
    for (;;) {
      const { result } = await send('Runtime.evaluate', { expression: "document.documentElement.dataset.listo === '1'", returnByValue: true }, sessionId)
      if (result?.value === true) break
      if (Date.now() > limit) throw new Error(`la vista de impresión no terminó de descargar las páginas y dibujar los diagramas en ${TIMEOUT / 60_000} minutos (revísala en ${url})`)
      await pause(300)
    }
    const { data } = await send('Page.printToPDF', { landscape: true, printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false, generateDocumentOutline: true }, sessionId)
    const file = path.join(output, `${id}.pdf`)
    fs.writeFileSync(file, stripPdfDates(Buffer.from(data, 'base64')))
    const status = { contentHash: contentHash(root, id), generated: new Date().toISOString() }
    fs.writeFileSync(path.join(output, `${id}.json`), `${JSON.stringify(status, null, 2)}\n`)
    return file
  } finally {
    await send('Target.closeTarget', { targetId }).catch(() => {})
  }
}

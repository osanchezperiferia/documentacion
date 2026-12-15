// Revisión de las tablas Markdown del contenido. La usa validate-content.mjs.
// Una fila con la primera celda vacía o con un número de celdas distinto al del encabezado hace fallar el build.
// Los bloques de código (``` o ~~~, y los sangrados con 4 espacios) no se revisan.
import fs from 'node:fs'
import path from 'node:path'

const FENCE = /^ {0,3}(`{3,}|~{3,})/
const DELIMITER_CELL = /^\s*:?-+:?\s*$/
const BLOCK_START = /^ {0,3}(#{1,6}(\s|$)|>|`{3,}|~{3,})/

/** Celdas de una fila de tabla, según GFM: | sin escapar separa celdas, también dentro de `código`. */
export function splitRow(line) {
  let row = line.trim()
  if (row.startsWith('|')) row = row.slice(1)
  if (row.endsWith('|') && !row.endsWith('\\|')) row = row.slice(0, -1)
  return row.split(/(?<!\\)\|/).map((cell) => cell.trim())
}

const isDelimiter = (line) => line.includes('-') && splitRow(line).every((cell) => DELIMITER_CELL.test(cell))
const isIndentedCode = (line) => /^( {4}|\t)/.test(line)

/**
 * Problemas de las tablas de un documento Markdown.
 * @param {string} text
 * @returns {{ line: number, reason: string }[]} line cuenta desde 1
 */
export function tableErrors(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const errors = []
  let fence = null
  let previousBlank = true
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const opening = line.match(FENCE)
    if (fence) {
      if (opening && opening[1][0] === fence[0] && opening[1].length >= fence.length && !line.slice(line.indexOf(opening[1]) + opening[1].length).trim()) fence = null
      previousBlank = false
      continue
    }
    if (opening) {
      fence = opening[1]
      previousBlank = false
      continue
    }
    const code = previousBlank && isIndentedCode(line)
    previousBlank = !line.trim()
    if (code || !line.includes('|') || isIndentedCode(line) || i + 1 >= lines.length || !isDelimiter(lines[i + 1])) continue
    const columns = splitRow(line).length
    // Sin el mismo número de celdas que el delimitador no es una tabla: GFM la deja como texto.
    if (splitRow(lines[i + 1]).length !== columns) continue
    let row = i + 2
    for (; row < lines.length && lines[row].trim() && !BLOCK_START.test(lines[row]); row++) {
      const cells = splitRow(lines[row])
      if (!cells[0]) errors.push({ line: row + 1, reason: 'fila de tabla con la primera celda vacía' })
      if (cells.length !== columns) {
        errors.push({ line: row + 1, reason: `fila de tabla con ${cells.length} celdas y el encabezado tiene ${columns}` })
      }
    }
    i = row - 1
    previousBlank = false
  }
  return errors
}

function markdownFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return markdownFiles(full)
    return entry.name.endsWith('.md') ? [full] : []
  })
}

/** Revisa todos los .md de root; si hay problemas, lanza un error con una línea por cada uno. */
export function validateTables(root) {
  const problems = markdownFiles(root).flatMap((file) => {
    const shown = path.relative(path.dirname(root), file).split(path.sep).join('/')
    return tableErrors(fs.readFileSync(file, 'utf8')).map(({ line, reason }) =>
      `${shown}:${line} → ${reason} → completa la primera celda y deja en la fila tantas celdas como columnas tiene el encabezado`)
  })
  if (problems.length) throw new Error(problems.join('\n'))
}

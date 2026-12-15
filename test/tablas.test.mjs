import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { tableErrors, validateTables } from '../scripts/markdownTables.mjs'

const encabezado = '| Elemento | Qué es | Evidencia |\n|---|---|---|\n'

test('acepta una tabla completa', () => {
  assert.deepEqual(tableErrors(`# A\n\n${encabezado}| Tabla | DynamoDB | [x](y) |\n| Clave | \`id\` | [x](y) |\n`), [])
})

test('acepta celdas con | escapado', () => {
  assert.deepEqual(tableErrors(`${encabezado}| Tabla | \`A \\| B\` | [x](y) |\n`), [])
})

test('rechaza una fila con la primera celda vacía', () => {
  assert.deepEqual(tableErrors(`${encabezado}| | DynamoDB | [x](y) |\n`), [{ line: 3, reason: 'fila de tabla con la primera celda vacía' }])
})

test('rechaza una fila con más celdas que el encabezado', () => {
  assert.deepEqual(tableErrors(`${encabezado}| Tabla | DynamoDB | [x](y) | T |\n`), [
    { line: 3, reason: 'fila de tabla con 4 celdas y el encabezado tiene 3' },
  ])
})

test('rechaza una fila con menos celdas que el encabezado', () => {
  assert.deepEqual(tableErrors(`${encabezado}| Tabla | DynamoDB |\n`), [
    { line: 3, reason: 'fila de tabla con 2 celdas y el encabezado tiene 3' },
  ])
})

test('rechaza las filas dañadas con una letra en una cuarta columna', () => {
  const errores = tableErrors(`${encabezado}| | |   | T |\n`)
  assert.deepEqual(errores.map(({ reason }) => reason), [
    'fila de tabla con la primera celda vacía',
    'fila de tabla con 4 celdas y el encabezado tiene 3',
  ])
})

test('la tabla termina en la línea en blanco', () => {
  assert.deepEqual(tableErrors(`${encabezado}| Tabla | DynamoDB | [x](y) |\n\nTexto | con | barras | sueltas | aquí\n`), [])
})

for (const [caso, bloque] of [
  ['```', '```text\n| a | b |\n|---|---|\n| | b | c |\n```'],
  ['~~~', '~~~\n| a | b |\n|---|---|\n| | b | c |\n~~~'],
  ['sangrado', '    | a | b |\n    |---|---|\n    | | b | c |'],
]) {
  test(`no revisa un bloque de código ${caso}`, () => {
    assert.deepEqual(tableErrors(`# A\n\n${bloque}\n`), [])
  })
}

test('validateTables falla con archivo y línea, también en carpetas _', () => {
  const root = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'docviewer-')), 'content')
  fs.mkdirSync(path.join(root, '_plantilla'), { recursive: true })
  fs.writeFileSync(path.join(root, '_plantilla', 'ayuda.md'), `# A\n\n${encabezado}| | x | y |\n`)
  try {
    assert.throws(() => validateTables(root), /content\/_plantilla\/ayuda\.md:5 → fila de tabla con la primera celda vacía/)
    fs.writeFileSync(path.join(root, '_plantilla', 'ayuda.md'), `# A\n\n${encabezado}| Tabla | x | y |\n`)
    assert.doesNotThrow(() => validateTables(root))
  } finally {
    fs.rmSync(path.dirname(root), { recursive: true, force: true })
  }
})

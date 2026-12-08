import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyzeMarkdown } from '../src/domain/markdownTree.mjs'
import { buildSearchIndex, searchIndex } from '../src/domain/search.ts'

const project = (id, title) => ({ id, name: id, pages: [{ path: 'guia', title }] })
const index = buildSearchIndex([project('uno', 'Instalación'), project('dos', 'Otra')], {
  'uno/guia': analyzeMarkdown('## Requisitos\n\nNecesita conexión.').sections,
  'dos/guia': analyzeMarkdown('Habla de la instalación.').sections,
})

test('ignora tildes y mayúsculas, y prioriza el título de página', () => {
  assert.deepEqual(searchIndex(index, 'INSTALACION').map((result) => result.ruta), ['/uno/guia', '/dos/guia'])
})

test('lleva al ancla de la sección y marca la coincidencia', () => {
  const [result] = searchIndex(index, 'requisitos')
  const match = result.best.entry.ancla ? result.best : result.headings[0]
  assert.equal(match.entry.ancla, 'requisitos')
  const [{ start, length }] = match.highlights
  assert.equal(match.excerpt.slice(start, start + length), 'Requisitos')
})

test('filtra por proyecto y exige dos caracteres', () => {
  assert.deepEqual(searchIndex(index, 'instalacion', 'dos').map((result) => result.ruta), ['/dos/guia'])
  assert.deepEqual(searchIndex(index, 'i'), [])
})

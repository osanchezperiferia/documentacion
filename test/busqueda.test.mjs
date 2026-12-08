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

/** Texto resaltado en el mejor resultado de una página con ese Markdown. */
function resaltado(markdown, query) {
  const [result] = searchIndex(buildSearchIndex([project('tres', 'Otra')], { 'tres/guia': analyzeMarkdown(markdown).sections }), query)
  const [{ start, length }] = result.best.highlights
  return result.best.excerpt.slice(start, start + length)
}

test('resalta bien tras una tilde escrita como carácter combinado', () => {
  assert.equal(resaltado('Café xyz', 'xyz'), 'xyz')
})

test('resalta una palabra con tilde precompuesta', () => {
  assert.equal(resaltado('Una canción corta', 'canción'), 'canción')
})

test('una búsqueda sin tilde resalta el texto con tilde', () => {
  assert.equal(resaltado('Una canción corta', 'cancion'), 'canción')
})

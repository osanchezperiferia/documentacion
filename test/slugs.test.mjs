import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyzeMarkdown } from '../src/domain/markdownTree.mjs'

const anchors = (markdown) => analyzeMarkdown(markdown).headings.map((heading) => heading.anchor)

test('las anclas conservan tildes y guion bajo', () => {
  assert.deepEqual(anchors('## Configuración inicial\n\n## mi_variable'), ['configuración-inicial', 'mi_variable'])
})

test('los encabezados repetidos reciben un sufijo', () => {
  assert.deepEqual(anchors('## Uso\n\n## Uso'), ['uso', 'uso-1'])
})

test('un h2 igual al h1 inicial usa el id sin sufijo', () => {
  assert.deepEqual(anchors('# Guía\n\n## Guía'), ['guía'])
})

test('el HTML escrito en un título se trata como texto', () => {
  const [heading] = analyzeMarkdown('## El componente <Icon>').headings
  assert.deepEqual([heading.title, heading.anchor], ['El componente <Icon>', 'el-componente-icon'])
})

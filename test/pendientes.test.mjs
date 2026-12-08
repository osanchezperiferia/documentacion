import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyzeMarkdown } from '../src/domain/markdownTree.mjs'
import { groupPending } from '../src/domain/pending.ts'

const pending = (markdown) => analyzeMarkdown(markdown).pending

test('reúne los avisos con su tipo, texto y sección', () => {
  assert.deepEqual(pending('# T\n\n> **Por validar.** Antes\n\n## Uso\n\n> **En desarrollo.** Falta el *back*.\n> Sigue aquí.'), [
    { kind: 'validar', text: 'Antes', anchor: '', section: '' },
    { kind: 'desarrollo', text: 'Falta el back. Sigue aquí.', anchor: 'uso', section: 'Uso' },
  ])
})

test('ignora otros avisos, citas normales y código', () => {
  assert.deepEqual(pending('> **Nota.** a\n\n> Texto **Por validar.**\n\n> **Por validar** sin punto\n\n```\n> **Por validar.** b\n```'), [])
})

const page = (path, title) => ({ path, title, source: `${path || 'index'}.md`, folder: '', tags: [] })
const project = (id, pages) => ({ id, name: id, pages })
const item = (kind, anchor = '') => ({ kind, text: kind, anchor, section: anchor })

test('agrupa por tipo y proyecto en orden de lectura, y filtra por proyecto', () => {
  const projects = [project('uno', [page('', 'Inicio'), page('b', 'B')]), project('dos', [page('a', 'A')])]
  const data = { 'uno/b': [item('validar', 'uso'), item('desarrollo')], 'uno/': [item('validar')], 'dos/a': [item('validar')] }
  const [desarrollo, validar] = groupPending(projects, data, null)
  assert.equal(desarrollo.total, 1)
  assert.deepEqual(validar.projects.map((group) => [group.project.id, group.entries.map((entry) => entry.url)]), [
    ['uno', ['/uno', '/uno/b#uso']],
    ['dos', ['/dos/a']],
  ])
  assert.deepEqual(groupPending(projects, data, 'dos').map((group) => group.total), [0, 1])
})

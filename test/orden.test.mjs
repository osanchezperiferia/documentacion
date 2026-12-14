import assert from 'node:assert/strict'
import { test } from 'node:test'
import { organizePages } from '../src/domain/contentRules.mjs'
import { demo } from './proyecto.mjs'

const organize = (files, extra) => {
  const { manifest, pages } = demo(files, extra)
  return organizePages(pages, manifest.sections)
}

test('inicio primero, páginas con order antes y números por su valor', () => {
  const { pages } = organize({
    'zebra-10.md': '# Zebra 10',
    'zebra-2.md': '# Zebra 2',
    'ultima.md': '---\norder: 1\n---\n# Última',
    'index.md': '# Inicio',
  })
  assert.deepEqual(pages.map((page) => page.path), ['', 'ultima', 'zebra-2', 'zebra-10'])
})

test('la raíz va antes y cada carpeta es una sección con su index', () => {
  const { pages, sections } = organize({
    'guias-avanzadas/index.md': '---\norder: 1\n---\n# Guías',
    'raiz.md': '# Raíz',
  })
  assert.deepEqual(pages.map((page) => page.path), ['raiz', 'guias-avanzadas'])
  assert.deepEqual(sections.map((section) => section.label), ['General', 'Guias avanzadas'])
})

test('el manifest cambia el rótulo de una sección', () => {
  const { sections } = organize({ 'guias/a.md': '# A' }, { sections: { guias: { title: 'Guías' } } })
  assert.equal(sections[0].label, 'Guías')
})

test('pone el grupo General antes que Microservicios y los grupos sin subtítulo al final', async () => {
  const { sortByGroup } = await import('../src/domain/registry.ts')
  const { GROUP_SUBTITLES } = await import('../src/data/constants.ts')
  const items = [{ id: 'z', group: 'Apoyo' }, { id: 'qr', group: 'Microservicios' }, { id: 'inicio', group: 'General' }]
  assert.deepEqual(sortByGroup(items, [...GROUP_SUBTITLES.keys()]).map((item) => item.id), ['inicio', 'qr', 'z'])
})

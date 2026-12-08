import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateManifest } from '../src/domain/contentRules.mjs'
import { demo } from './proyecto.mjs'

const inicio = { 'index.md': '# Inicio' }

test('acepta un proyecto mínimo', () => {
  assert.equal(demo(inicio).pages[0].title, 'Inicio')
})

test('acepta la ficha completa', () => {
  const ficha = { start: true, branch: 'develop', commit: '8eee262', updated: '2024-02-29', status: 'Hecho' }
  assert.deepEqual(Object.keys(demo(inicio, ficha).manifest).filter((key) => key in ficha), Object.keys(ficha))
})

test('rechaza un id reservado por el visor', () => {
  assert.throws(() => validateManifest({ id: 'pendientes', name: 'P', description: 'D', group: 'G', order: 1 }, 'pendientes'), /id reservado/)
})

for (const [caso, extra, motivo] of [
  ['version numérica', { version: 2 }, /version debe ser un texto/],
  ['repo con javascript:', { repo: 'javascript:alert(1)' }, /repo debe ser una URL/],
  ['cuatro tags', { tags: ['a', 'b', 'c', 'd'] }, /tags inválidos/],
  ['icono desconocido', { icon: 'cohete' }, /icon no existe/],
  ['id distinto de la carpeta', { id: 'otro' }, /id distinto/],
  ['sección sin páginas', { sections: { guias: { title: 'Guías' } } }, /sección inexistente/],
  ['start que no es booleano', { start: 'sí' }, /start debe ser true o false/],
  ['rama vacía', { branch: ' ' }, /branch debe ser un texto/],
  ['fecha con otro formato', { updated: '03/11/2026' }, /updated inválido/],
  ['fecha que no existe', { updated: '2026-02-30' }, /updated inválido/],
]) {
  test(`rechaza ${caso}`, () => assert.throws(() => demo(inicio, extra), motivo))
}

for (const [caso, markdown, motivo] of [
  ['order no numérico', '---\norder: primero\n---\n# A', /order inválido/],
  ['dos h1', '# A\n\n# B', /más de un h1/],
  ['h1 fuera del inicio', 'Texto\n\n# A', /h1 fuera del inicio/],
  ['enlace roto', '# A\n\n[t](no.md)', /enlace roto/],
  ['enlace por referencia roto', '# A\n\n[t][r]\n\n[r]: no.md', /enlace roto/],
  ['ancla local inexistente', '# A\n\n[t](#nada)', /ancla inexistente/],
]) {
  test(`rechaza ${caso}`, () => assert.throws(() => demo({ 'index.md': markdown }), motivo))
}

test('ignora enlaces escritos como código', () => {
  assert.doesNotThrow(() => demo({ 'index.md': '# A\n\n`[t](no.md)`' }))
})

test('rechaza enlaces a páginas ocultas', () => {
  assert.throws(() => demo({ 'index.md': '# A\n\n[t](b.md)', 'b.md': '# B' }, { pages: { b: { hidden: true } } }), /página oculta/)
})

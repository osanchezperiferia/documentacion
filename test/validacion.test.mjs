import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { loadContent } from '../scripts/content/loadContent.mjs'
import { validateManifest } from '../src/domain/contentRules.mjs'
import { initials } from '../src/domain/paths.mjs'
import { demo } from './proyecto.mjs'

const inicio = { 'index.md': '# Inicio' }

test('acepta un proyecto mínimo', () => {
  assert.equal(demo(inicio).pages[0].title, 'Inicio')
})

test('acepta la ficha completa', () => {
  const ficha = { start: true, branch: 'develop', commit: '8eee262', updated: '2024-02-29', status: 'Hecho' }
  assert.deepEqual(Object.keys(demo(inicio, ficha).manifest).filter((key) => key in ficha), Object.keys(ficha))
})

test('saca el distintivo de las iniciales del nombre', () => {
  assert.deepEqual(['QR Management', 'Notificaciones', 'órdenes de pago'].map(initials), ['QM', 'NO', 'ÓD'])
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
  ['badge de una letra', { badge: 'Q' }, /badge inválido/],
  ['badge de cuatro letras', { badge: 'QMGT' }, /badge inválido/],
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

for (const [caso, source] of [
  ['#', 'hola#dos.md'],
  ['?', 'que?.md'],
  ['espacio', 'mis guias/uno.md'],
]) {
  test(`rechaza un nombre con ${caso}`, () => {
    assert.throws(() => demo({ ...inicio, [source]: '# B' }), /nombre con caracteres no permitidos[\s\S]*usa solo letras, números, guiones y guiones bajos/)
  })
}

test('ignora enlaces escritos como código', () => {
  assert.doesNotThrow(() => demo({ 'index.md': '# A\n\n`[t](no.md)`' }))
})

test('rechaza enlaces a páginas ocultas', () => {
  assert.throws(() => demo({ 'index.md': '# A\n\n[t](b.md)', 'b.md': '# B' }, { pages: { b: { hidden: true } } }), /página oculta/)
})

/** Proyecto en disco, en una carpeta temporal fuera de content/. */
function enDisco(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'docviewer-'))
  const manifest = { id: 'demo', name: 'Demo', description: 'Proyecto de prueba', group: 'Pruebas', order: 1 }
  for (const [source, text] of Object.entries({ 'manifest.json': JSON.stringify(manifest), ...files })) {
    const target = path.join(root, 'demo', source)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, text)
  }
  return root
}

for (const [caso, markdown] of [
  ['una imagen', '# A\n\n![logo](_privado/logo.png)'],
  ['un adjunto', '# A\n\n[informe](_privado/informe.pdf)'],
]) {
  test(`rechaza ${caso} de una carpeta privada`, () => {
    const root = enDisco({ 'index.md': markdown, '_privado/logo.png': '', '_privado/informe.pdf': '' })
    try {
      assert.throws(() => loadContent(root), /carpeta privada \(_\.\.\.\)[\s\S]*mueve el archivo a una carpeta sin _ o quita el enlace/)
    } finally {
      fs.rmSync(root, { recursive: true, force: true })
    }
  })
}

test('admite un adjunto .json, como la colección de Postman de la API', () => {
  const root = enDisco({
    'api/index.md': '# API\n\n[Descargar colección de Postman](demo.postman_collection.json)',
    'api/demo.postman_collection.json': '{}',
  })
  try {
    const [{ pages }] = loadContent(root)
    assert.deepEqual(pages[0].attachments, [{ href: 'demo.postman_collection.json', path: 'api/demo.postman_collection.json' }])
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('rechaza un adjunto .json que no existe', () => {
  const root = enDisco({ 'index.md': '# A\n\n[colección](falta.json)' })
  try {
    assert.throws(() => loadContent(root), /falta\.json/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('ofrece la colección de Postman solo si el proyecto la tiene', () => {
  const con = enDisco({ 'index.md': '# Inicio', 'api/index.md': '# API', 'api/demo.postman_collection.json': '{}' })
  const sin = enDisco({ 'index.md': '# Inicio', 'api/index.md': '# API', 'api/otra.postman_collection.json': '{}' })
  try {
    assert.equal(loadContent(con)[0].postman, 'api/demo.postman_collection.json')
    assert.equal(loadContent(sin)[0].postman, undefined)
  } finally {
    fs.rmSync(con, { recursive: true, force: true })
    fs.rmSync(sin, { recursive: true, force: true })
  }
})

test('marca con postman la página que lo pide en el manifest', () => {
  const { pages } = demo({ 'index.md': '# Inicio', 'api/index.md': '# API' }, { pages: { api: { postman: true } } })
  assert.deepEqual(pages.map((page) => [page.path, page.postman]), [['', false], ['api', true]])
})

test('rechaza postman que no es booleano', () => {
  assert.throws(() => demo({ 'index.md': '# Inicio', 'api/index.md': '# API' }, { pages: { api: { postman: 'sí' } } }), /hidden y postman booleanos/)
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { publishPages } from '../src/domain/contentRules.mjs'
import { menuPages } from '../src/domain/registry.ts'
import { demo } from './proyecto.mjs'

/** Proyecto como lo publica el build (vitePlugin.mjs): sin ocultas y en orden de lectura. */
function publish(files, extra) {
  const { manifest, pages } = demo(files, extra)
  return { id: manifest.id, name: manifest.name, ...publishPages(pages, manifest.sections) }
}

const paths = (project) => menuPages(project).map((page) => page.path)

test('Imprimir todo sigue el menú: inicio, raíz y cada sección con sus internas', () => {
  const project = publish({
    'index.md': '# Inicio',
    'arquitectura.md': '---\norder: 1\n---\n# Arquitectura',
    'api/index.md': '---\norder: 2\n---\n# API',
    'api/errores.md': '---\norder: 9\n---\n# Errores',
    'api/sucursales/registrar.md': '---\norder: 3\n---\n# Registrar',
    'api/sucursales/index.md': '---\norder: 4\n---\n# Sucursales',
    'codigo/index.md': '---\norder: 10\n---\n# Código',
  })
  // El index.md de la sección interna va delante aunque su order sea mayor, como en el menú.
  assert.deepEqual(paths(project), ['', 'arquitectura', 'api', 'api/errores', 'api/sucursales', 'api/sucursales/registrar', 'codigo'])
})

test('una sección interna va tras las páginas de su sección aunque empiece antes en el orden de lectura', () => {
  const project = publish({
    'api/sucursales/alta.md': '---\norder: 1\n---\n# Alta',
    'api/index.md': '---\norder: 2\n---\n# API',
  })
  assert.deepEqual(project.pages.map((page) => page.path), ['api/sucursales/alta', 'api'])
  assert.deepEqual(paths(project), ['api', 'api/sucursales/alta'])
})

test('Imprimir todo no incluye las páginas ocultas', () => {
  const project = publish({
    'index.md': '# Inicio',
    'guia.md': '# Guía',
    'borrador.md': '# Borrador',
    'api/interna.md': '# Interna',
  }, { pages: { borrador: { hidden: true }, 'api/interna': { hidden: true } } })
  assert.deepEqual(paths(project), ['', 'guia'])
  assert.deepEqual(project.sections.map((section) => section.folder), [''])
})

test('sin index.md raíz empieza por la primera sección', () => {
  assert.deepEqual(paths(publish({ 'b.md': '# B', 'a.md': '# A' })), ['a', 'b'])
})

test('ninguna página puede ocupar la ruta de Imprimir todo', () => {
  assert.throws(() => demo({ 'imprimir.md': '# Imprimir' }), /ruta reservada \(imprimir\)/)
})

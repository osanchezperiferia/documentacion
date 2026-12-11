import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { publishPages } from '../src/domain/contentRules.mjs'
import { menuPages, pdfTitle, printFooter } from '../src/domain/registry.ts'
import { pdfProjects } from '../scripts/pdfProjects.mjs'
import { demo } from './proyecto.mjs'

/** Proyecto como lo publica el build (vitePlugin.mjs): sin ocultas y en orden de lectura. */
function publish(files, extra) {
  const { manifest, pages } = demo(files, extra)
  return { id: manifest.id, name: manifest.name, ...publishPages(pages, manifest.sections) }
}

const paths = (project) => menuPages(project).map((page) => page.path)

test('el PDF se llama "<proyecto> - documentación - <updated>" y su pie lleva el nombre del proyecto', () => {
  assert.equal(pdfTitle({ name: 'QR Management', updated: '2026-12-10' }), 'QR Management - documentación - 2026-12-10')
  assert.equal(pdfTitle({ name: 'QR Management' }), 'QR Management - documentación')
  assert.equal(printFooter({ name: 'QR Management' }), 'QR Management — Documentación técnica')
})

test('el PDF sigue el menú: inicio, raíz y cada sección con sus internas', () => {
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

test('el orden del PDF respeta el order del manifest, también entre secciones', () => {
  const project = publish({
    'index.md': '# Inicio',
    'api/index.md': '# API',
    'api/errores.md': '# Errores',
    'arquitectura/index.md': '# Arquitectura',
    'arquitectura/datos.md': '# Datos',
    'primeros-pasos/correr.md': '# Correr',
  }, { pages: { '': { order: 1 }, 'primeros-pasos/correr': { order: 2 }, arquitectura: { order: 3 }, 'arquitectura/datos': { order: 4 }, api: { order: 5 }, 'api/errores': { order: 6 } } })
  assert.deepEqual(paths(project), ['', 'primeros-pasos/correr', 'arquitectura', 'arquitectura/datos', 'api', 'api/errores'])
})

test('el PDF no incluye las páginas ocultas', () => {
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

test('ninguna página puede ocupar la ruta de la vista de impresión ni ir debajo de ella', () => {
  assert.throws(() => demo({ 'imprimir.md': '# Imprimir' }), /ruta reservada \(imprimir\)/)
  assert.throws(() => demo({ 'imprimir/sin-dialogo.md': '# Sin diálogo' }), /imprimir\/sin-dialogo\.md → ruta reservada/)
})

test('npm run pdf genera un PDF por proyecto publicado: sin carpetas _ ni carpetas sin manifest', (t) => {
  const content = fs.mkdtempSync(path.join(os.tmpdir(), 'visor-pdf-test-'))
  t.after(() => fs.rmSync(content, { recursive: true, force: true }))
  for (const folder of ['zeta', 'alfa', '_plantilla', 'sin-manifest']) fs.mkdirSync(path.join(content, folder))
  for (const folder of ['zeta', 'alfa', '_plantilla']) fs.writeFileSync(path.join(content, folder, 'manifest.json'), '{}')
  fs.writeFileSync(path.join(content, 'suelto.json'), '{}')
  assert.deepEqual(pdfProjects(content), ['alfa', 'zeta'])
  assert.deepEqual(pdfProjects(content, ['zeta']), ['zeta'])
  assert.throws(() => pdfProjects(content, ['_plantilla']), /no existe el proyecto _plantilla \(disponibles: alfa, zeta\)/)
})

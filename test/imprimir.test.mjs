import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { publishPages } from '../src/domain/contentRules.mjs'
import { menuPages, pdfTitle, printFooter, printNumbers, startsSheet } from '../src/domain/registry.ts'
import { rehypePrintBlocks, rehypePrintDesign } from '../src/components/MarkdownPage/printBlocks.ts'
import { diagramRatio, isWideDiagram } from '../src/components/MermaidDiagram/diagramShape.ts'
import { pdfProjects } from '../scripts/pdfProjects.mjs'
import { pdfWarning, pdfWarnings } from '../scripts/pdfStatus.mjs'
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

/** Páginas del PDF que empiezan en hoja nueva, en su orden. */
const sheets = (project) => menuPages(project).filter((page, index, pages) => startsSheet(page, pages[index - 1])).map((page) => page.path)

test('en el PDF solo empiezan hoja nueva cada sección y cada grupo de la API', () => {
  const project = publish({
    'index.md': '# Inicio',
    'glosario.md': '# Glosario',
    'primeros-pasos/correr-en-local.md': '# Correr en local',
    'arquitectura/index.md': '# Arquitectura',
    'arquitectura/contexto.md': '# Contexto',
    'arquitectura/datos.md': '# Datos',
    'api/index.md': '# API',
    'api/errores.md': '# Errores',
    'api/sucursales/index.md': '# Sucursales',
    'api/sucursales/registrar.md': '# Registrar',
    'api/sucursales/consultar.md': '# Consultar',
    'api/devoluciones/index.md': '# Devoluciones',
    'api/devoluciones/listar.md': '# Listar',
    'procesos/index.md': '# Procesos',
    'procesos/inscripcion-qr.md': '# Inscripción',
    'procesos/devolucion-qr.md': '# Devolución',
    'configuracion/index.md': '# Configuración',
    'configuracion/propiedades.md': '# Propiedades',
  }, { pages: {
    '': { order: 1 }, glosario: { order: 2 }, 'primeros-pasos/correr-en-local': { order: 3 },
    arquitectura: { order: 4 }, 'arquitectura/contexto': { order: 5 }, 'arquitectura/datos': { order: 6 },
    api: { order: 7 }, 'api/errores': { order: 8 }, 'api/sucursales': { order: 9 }, 'api/sucursales/registrar': { order: 10 },
    'api/sucursales/consultar': { order: 11 }, 'api/devoluciones': { order: 12 }, 'api/devoluciones/listar': { order: 13 },
    procesos: { order: 14 }, 'procesos/inscripcion-qr': { order: 15 }, 'procesos/devolucion-qr': { order: 16 },
    configuracion: { order: 17 }, 'configuracion/propiedades': { order: 18 },
  } })
  // Ni el inicio ni las páginas de la raíz (van tras el índice), ni las demás páginas de una sección, ni la
  // introducción de la API, ni los endpoints ni los procesos: siguen a continuación con su franja de título.
  assert.deepEqual(sheets(project), [
    'primeros-pasos/correr-en-local',
    'arquitectura',
    'api',
    'api/sucursales',
    'api/devoluciones',
    'procesos',
    'configuracion',
  ])
})

test('un grupo de la API sin index.md empieza hoja en su primer endpoint', () => {
  const project = publish({
    'api/index.md': '---\norder: 1\n---\n# API',
    'api/sucursales/registrar.md': '---\norder: 2\n---\n# Registrar',
    'api/sucursales/consultar.md': '---\norder: 3\n---\n# Consultar',
  })
  assert.deepEqual(sheets(project), ['api', 'api/sucursales/registrar'])
})

test('una sección sin index.md empieza hoja en su primera página', () => {
  const project = publish({ 'index.md': '# Inicio', 'guias/b.md': '# B', 'guias/a.md': '# A' })
  assert.deepEqual(sheets(project), ['guias/a'])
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

test('en el PDF cada sección es un número y sus páginas N.M, también las de las secciones internas', () => {
  const project = publish({
    'index.md': '# Inicio',
    'arquitectura/index.md': '---\norder: 1\n---\n# Arquitectura',
    'arquitectura/contenedores.md': '---\norder: 2\n---\n# Contenedores',
    'api/index.md': '---\norder: 3\n---\n# API',
    'api/sucursales/index.md': '---\norder: 4\n---\n# Sucursales',
    'api/sucursales/registrar.md': '---\norder: 5\n---\n# Registrar',
  })
  const { pages, sections } = printNumbers(project)
  assert.deepEqual(menuPages(project).map((page) => pages.get(page) ?? ''), ['', '1.1', '1.2', '2.1', '2.2', '2.2.1'])
  assert.deepEqual([...sections].map(([section, number]) => `${number} ${section.label}`), ['1 Arquitectura', '2 Api'])
})

/** Árbol hast mínimo para los plugins de printBlocks. */
const text = (value) => ({ type: 'text', value })
const el = (tagName, children = [], properties = {}) => ({ type: 'element', tagName, properties, children })
const label = (value) => el('p', [el('strong', [text(value)])])
const code = (language, value) => el('pre', [el('code', [text(value)], { className: [`language-${language}`] })])

test('en el PDF la etiqueta "Entrada · …" pasa a la barra del bloque de código y no se repite', () => {
  const tree = el('root', [
    label('Entrada · lo que recibe'), text('\n'), code('json', '{}'),
    label('Salida · lo que responde.'), code('json', '{}'),
    label('Estructura · lo que envía'), el('p', [text('sin código después')]),
  ])
  rehypePrintDesign()(tree)
  const blocks = tree.children.filter((node) => node.tagName === 'pre')
  assert.deepEqual(blocks.map((node) => [node.properties.dataRole, node.properties.dataLabel]), [['entrada', 'lo que recibe'], ['salida', 'lo que responde']])
  assert.equal(tree.children.filter((node) => node.tagName === 'p').length, 2)
})

test('en el PDF los títulos dentro de una página no llevan número: la numeración llega hasta la página', () => {
  const tree = el('root', [el('h2', [text('Entrada')]), el('h3', [text('Ejemplos')])])
  rehypePrintDesign()(tree)
  assert.deepEqual(tree.children.map((node) => node.children.map((child) => child.value)), [['Entrada'], ['Ejemplos']])
})

test('un diagrama de secuencia con su paso a paso se marca para ir apilado', () => {
  const tree = el('root', [code('mermaid', 'sequenceDiagram\n  A->>B: hola'), label('Paso a paso del diagrama'), el('ol', [el('li', [text('Uno')])])])
  rehypePrintBlocks({ label: 'l', pair: 'par', steps: 'pasos', stacked: 'apilado' })(tree)
  assert.deepEqual(tree.children[0].properties.className, ['par', 'apilado'])
})

test('el build avisa cuando el PDF no es del último commit que tocó el contenido', () => {
  assert.equal(pdfWarning('qr-management', { commit: 'abc' }, 'abc'), null)
  assert.equal(pdfWarning('qr-management', { commit: 'abc' }, 'def'), 'El PDF de qr-management está desactualizado: corre npm run pdf')
  assert.equal(pdfWarning('qr-management', null, 'def'), 'El PDF de qr-management está desactualizado: corre npm run pdf')
  // Sin git (o sin commits del proyecto) no se puede saber: no se avisa.
  assert.equal(pdfWarning('qr-management', null, null), null)
})

test('solo se revisan los proyectos que tienen su PDF publicado', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'visor-pdf-status-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  assert.deepEqual(pdfWarnings(root, ['qr-management']), [])
})

test('en el PDF un diagrama más ancho que alto (proporción > 1.2) es ancho; los demás, no', () => {
  assert.equal(diagramRatio('<svg id="d" viewBox="0 0 1200 400" style="max-width: 1200px">'), 3)
  assert.equal(isWideDiagram('<svg viewBox="-8 -8 1300 500">'), true)
  assert.equal(isWideDiagram('<svg viewBox="0 0 600 500">'), false)
  assert.equal(isWideDiagram('<svg viewBox="0 0 400 900">'), false)
  assert.equal(isWideDiagram('<svg width="100">'), false)
})

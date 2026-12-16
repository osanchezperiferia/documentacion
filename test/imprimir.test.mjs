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
import { stripPdfDates } from '../scripts/pdfGenerate.mjs'
import { contentHash, pdfDirectory, pdfWarning, pdfWarnings } from '../scripts/pdfStatus.mjs'
import { demo } from './proyecto.mjs'

/** Proyecto como lo publica el build (vitePlugin.mjs): sin ocultas y en orden de lectura. */
function publish(files, extra) {
  const { manifest, pages } = demo(files, extra)
  return { id: manifest.id, name: manifest.name, ...publishPages(pages, manifest.sections) }
}

const paths = (project) => menuPages(project).map((page) => page.path)

test('el PDF se llama "<proyecto> - documentación", sin fecha, y su pie lleva el nombre del proyecto', () => {
  assert.equal(pdfTitle({ name: 'QR Management', updated: '2026-12-10' }), 'QR Management - documentación')
  assert.equal(pdfTitle({ name: 'QR Management' }), 'QR Management - documentación')
  assert.equal(printFooter({ name: 'QR Management' }), 'QR Management — Documentación técnica')
})

test('la portada del PDF no muestra la fecha: su ficha no lleva "Actualizado" ni updated', () => {
  const source = fs.readFileSync(new URL('../src/pages/PrintPage/PrintPage.tsx', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /Actualizado/)
  assert.doesNotMatch(source, /\.updated\b/)
  assert.doesNotMatch(source, /formatDate/)
})

test('stripPdfDates quita CreationDate y ModDate sin mover ningún byte', () => {
  const info = "1 0 obj\n<</Producer (Skia/PDF m140)\n/CreationDate (D:20261216141632+00'00')\n/ModDate (D:20261216141632+00'00')>>\nendobj\nxref\n"
  const pdf = Buffer.from(`%PDF-1.4\n${info}`, 'latin1')
  const clean = stripPdfDates(pdf)
  assert.equal(clean.length, pdf.length)
  const text = clean.toString('latin1')
  assert.doesNotMatch(text, /CreationDate|ModDate|D:2026/)
  assert.match(text, /\/Producer \(Skia\/PDF m140\)/)
  assert.equal(text.indexOf('xref'), pdf.toString('latin1').indexOf('xref'))
  // Paréntesis escapados dentro de la fecha tampoco la cortan.
  assert.equal(stripPdfDates(Buffer.from('/ModDate (D:2026\\) x)>>')).toString(), `${' '.repeat(21)}>>`)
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

const OUTDATED = 'El PDF de qr-management está desactualizado: corre npm run pdf'

/** Visor de prueba con content/qr-management/ (y una carpeta _ que no cuenta) y su PDF publicado. */
function pdfRoot(t, recorded) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'visor-pdf-status-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const content = path.join(root, 'content', 'qr-management')
  fs.mkdirSync(path.join(content, 'api'), { recursive: true })
  fs.mkdirSync(path.join(content, '_borrador'), { recursive: true })
  fs.writeFileSync(path.join(content, 'index.md'), '# Inicio')
  fs.writeFileSync(path.join(content, 'api', 'index.md'), '# API')
  fs.writeFileSync(path.join(content, '_borrador', 'nota.md'), 'sin publicar')
  const pdf = pdfDirectory(root)
  fs.mkdirSync(pdf, { recursive: true })
  fs.writeFileSync(path.join(pdf, 'qr-management.pdf'), '%PDF')
  if (recorded) fs.writeFileSync(path.join(pdf, 'qr-management.json'), JSON.stringify(recorded(root)))
  return { root, content }
}

test('el build no avisa si el PDF corresponde a la huella del contenido actual', (t) => {
  const { root, content } = pdfRoot(t, (root) => ({ contentHash: contentHash(root, 'qr-management'), generated: '2026-12-14T00:00:00.000Z' }))
  assert.deepEqual(pdfWarnings(root, ['qr-management']), [])
  // Las carpetas que empiezan por _ no cuentan.
  fs.writeFileSync(path.join(content, '_borrador', 'nota.md'), 'otra cosa')
  assert.deepEqual(pdfWarnings(root, ['qr-management']), [])
})

test('el build avisa si el contenido cambió después de generar el PDF', (t) => {
  const { root, content } = pdfRoot(t, (root) => ({ contentHash: contentHash(root, 'qr-management'), generated: '2026-12-14T00:00:00.000Z' }))
  fs.writeFileSync(path.join(content, 'api', 'index.md'), '# API cambiada')
  assert.deepEqual(pdfWarnings(root, ['qr-management']), [OUTDATED])
})

test('un .json con el formato viejo (commit) se trata como desactualizado y el aviso lo dice', (t) => {
  const { root } = pdfRoot(t, () => ({ commit: '606dc05e79e26d9046e8c199eba29090ef2952f9', generated: '2026-12-12T02:43:54.883Z' }))
  const [warning, ...rest] = pdfWarnings(root, ['qr-management'])
  assert.deepEqual(rest, [])
  assert.ok(warning.startsWith(OUTDATED))
  assert.match(warning, /formato viejo/)
})

test('el build avisa si el PDF no tiene su .json', (t) => {
  const { root } = pdfRoot(t, null)
  assert.deepEqual(pdfWarnings(root, ['qr-management']), [OUTDATED])
})

test('la huella depende de la ruta y del contenido de cada archivo', (t) => {
  const { root, content } = pdfRoot(t, null)
  const before = contentHash(root, 'qr-management')
  assert.match(before, /^[0-9a-f]{64}$/)
  fs.renameSync(path.join(content, 'api', 'index.md'), path.join(content, 'api', 'otra.md'))
  assert.notEqual(contentHash(root, 'qr-management'), before)
  assert.equal(pdfWarning('qr-management', null, null), null)
})

test('la huella no cambia si los finales de línea pasan de LF a CRLF', (t) => {
  const { root, content } = pdfRoot(t, null)
  fs.writeFileSync(path.join(content, 'api', 'index.md'), '# API\n\nTexto\n')
  const lf = contentHash(root, 'qr-management')
  fs.writeFileSync(path.join(content, 'api', 'index.md'), '# API\r\n\r\nTexto\r\n')
  assert.equal(contentHash(root, 'qr-management'), lf)
  fs.writeFileSync(path.join(content, 'api', 'index.md'), '# API\r\n\r\nOtro texto\r\n')
  assert.notEqual(contentHash(root, 'qr-management'), lf)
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

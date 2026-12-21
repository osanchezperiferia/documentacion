import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { clearPackage, copyIntoPackage, diagramsDirectory, packageContents, packageFiles, packageServices, packagesDirectory, pdfUpToDate } from '../scripts/paqueteFiles.mjs'
import { contentHash, pdfDirectory } from '../scripts/pdfStatus.mjs'

/** Visor de prueba: content/ con los proyectos indicados, su PDF publicado y sus diagramas ya generados en el paquete. */
function visor(t, files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'visor-paquete-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  for (const [file, text] of Object.entries(files)) {
    const target = path.join(root, ...file.split('/'))
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, text)
  }
  return root
}

const QR = {
  'content/qr-management/manifest.json': '{}',
  'content/qr-management/api/qr-management.postman_collection.json': '{"info":{}}',
  'content/qr-management/_borrador/viejo.postman_collection.json': '{}',
  'public/pdf/qr-management.pdf': '%PDF',
  'exportes/paquetes/qr-management/diagramas/indice.html': '<!DOCTYPE html>',
  'exportes/paquetes/qr-management/diagramas/02-api/02.01-introduccion/01-flujo.svg': '<svg/>',
  'exportes/paquetes/qr-management/diagramas/02-api/02.01-introduccion/01-flujo.png': 'png',
  'exportes/paquetes/qr-management/diagramas/01-arquitectura/01.01-con-quien-se-comunica/01-contexto-c4.svg': '<svg/>',
  'exportes/paquetes/qr-management/diagramas/01-arquitectura/01.01-con-quien-se-comunica/01-contexto-c4.png': 'png',
}

test('los diagramas se generan dentro del paquete: exportes/paquetes/<id>/diagramas/', () => {
  assert.equal(diagramsDirectory('visor', 'qr-management'), path.join('visor', 'exportes', 'paquetes', 'qr-management', 'diagramas'))
  assert.equal(path.dirname(path.dirname(diagramsDirectory('visor', 'qr-management'))), packagesDirectory('visor'))
})

test('al paquete se copian el PDF y la colección de Postman; los diagramas ya están en él', (t) => {
  const root = visor(t, QR)
  const files = packageFiles(root, 'qr-management')
  assert.deepEqual(files.map(({ to }) => to), ['qr-management.pdf', 'qr-management.postman_collection.json'])
  assert.equal(files[0].from, path.join(pdfDirectory(root), 'qr-management.pdf'))
  // La colección de las carpetas _ no cuenta.
  assert.equal(files[1].from, path.join(root, 'content', 'qr-management', 'api', 'qr-management.postman_collection.json'))
  copyIntoPackage(root, 'qr-management', files)
  assert.deepEqual(packageContents(root, 'qr-management'), [
    'diagramas/01-arquitectura/01.01-con-quien-se-comunica/01-contexto-c4.png',
    'diagramas/01-arquitectura/01.01-con-quien-se-comunica/01-contexto-c4.svg',
    'diagramas/02-api/02.01-introduccion/01-flujo.png',
    'diagramas/02-api/02.01-introduccion/01-flujo.svg',
    'diagramas/indice.html',
    'qr-management.pdf',
    'qr-management.postman_collection.json',
  ])
})

test('sin colección de Postman ni diagramas, el paquete solo lleva el PDF', (t) => {
  const root = visor(t, { 'content/sin-api/manifest.json': '{}', 'public/pdf/sin-api.pdf': '%PDF' })
  assert.deepEqual(packageFiles(root, 'sin-api').map(({ to }) => to), ['sin-api.pdf'])
})

test('la colección se renombra <id>.postman_collection.json y dos colecciones son un error', (t) => {
  const root = visor(t, {
    'content/km/manifest.json': '{}',
    'content/km/api/otra.postman_collection.json': '{}',
  })
  assert.deepEqual(packageFiles(root, 'km').map(({ to }) => to), ['km.pdf', 'km.postman_collection.json'])
  fs.writeFileSync(path.join(root, 'content', 'km', 'segunda.postman_collection.json'), '{}')
  assert.throws(() => packageFiles(root, 'km'), /más de una colección de Postman/)
})

test('un nombre con tildes o espacios en el paquete es un error', (t) => {
  const root = visor(t, { 'content/km/manifest.json': '{}', 'exportes/paquetes/km/diagramas/01-sección/01 flujo.svg': '<svg/>' })
  assert.throws(() => packageContents(root, 'km'), /tildes o espacios.*diagramas\/01-sección\/01 flujo\.svg/)
})

test('los servicios son los proyectos de content/ salvo los _ e inicio', (t) => {
  const root = visor(t, {
    'content/inicio/manifest.json': '{}',
    'content/_plantilla/manifest.json': '{}',
    'content/qr-management/manifest.json': '{}',
    'content/key-management/manifest.json': '{}',
  })
  const content = path.join(root, 'content')
  assert.deepEqual(packageServices(content), ['key-management', 'qr-management'])
  assert.deepEqual(packageServices(content, ['qr-management']), ['qr-management'])
  assert.throws(() => packageServices(content, ['inicio']), /no es un servicio/)
  assert.throws(() => packageServices(content, ['no-existe']), /no existe el proyecto no-existe/)
})

test('clearPackage borra solo el paquete de ese servicio', (t) => {
  const root = visor(t, { ...QR, 'exportes/paquetes/km/km.pdf': '%PDF' })
  const old = path.join(packagesDirectory(root), 'qr-management', 'diagramas', 'viejo.svg')
  fs.writeFileSync(old, '<svg/>')
  const folder = clearPackage(root, 'qr-management')
  assert.equal(fs.existsSync(folder), false)
  assert.ok(fs.existsSync(path.join(packagesDirectory(root), 'km', 'km.pdf')))
})

test('el PDF se reutiliza solo si su .json tiene la huella del contenido actual', (t) => {
  const root = visor(t, { 'content/km/manifest.json': '{}', 'content/km/index.md': '# Inicio\n' })
  const pdf = path.join(pdfDirectory(root), 'km.pdf')
  const json = path.join(pdfDirectory(root), 'km.json')
  // Sin PDF: hay que generarlo.
  assert.equal(pdfUpToDate(root, 'km'), false)
  // PDF sin .json, o con un .json ilegible o del formato viejo: hay que generarlo.
  fs.mkdirSync(pdfDirectory(root), { recursive: true })
  fs.writeFileSync(pdf, '%PDF')
  assert.equal(pdfUpToDate(root, 'km'), false)
  fs.writeFileSync(json, 'no es json')
  assert.equal(pdfUpToDate(root, 'km'), false)
  fs.writeFileSync(json, JSON.stringify({ commit: 'abc1234' }))
  assert.equal(pdfUpToDate(root, 'km'), false)
  // Misma huella que el contenido actual: se copia tal cual.
  fs.writeFileSync(json, JSON.stringify({ contentHash: contentHash(root, 'km'), generated: '2026-12-16T00:00:00.000Z' }))
  assert.equal(pdfUpToDate(root, 'km'), true)
  // El contenido cambió después: está desactualizado.
  fs.writeFileSync(path.join(root, 'content', 'km', 'index.md'), '# Inicio cambiado\n')
  assert.equal(pdfUpToDate(root, 'km'), false)
  // El .json está al día pero falta el PDF: hay que generarlo.
  fs.writeFileSync(json, JSON.stringify({ contentHash: contentHash(root, 'km') }))
  assert.equal(pdfUpToDate(root, 'km'), true)
  fs.rmSync(pdf)
  assert.equal(pdfUpToDate(root, 'km'), false)
})

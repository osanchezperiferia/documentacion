import assert from 'node:assert/strict'
import { test } from 'node:test'
import { publishPages } from '../src/domain/contentRules.mjs'
import { diagramName, folderNumber, HOME_FOLDER, pageFolders, safeName } from '../scripts/diagramPaths.mjs'
import { demo } from './proyecto.mjs'

function publish(files, extra) {
  const { manifest, pages } = demo(files, extra)
  return { id: manifest.id, name: manifest.name, ...publishPages(pages, manifest.sections) }
}

const ALLOWED = /^[\p{L}0-9 ._-]+$/u

test('los nombres solo llevan letras con tildes, dígitos, espacios, punto, guion y guion bajo', () => {
  assert.equal(safeName('Inscripción del QR'), 'Inscripción del QR')
  assert.equal(safeName('¿Qué / cómo?: <C4> "contexto" | *'), 'Qué cómo C4 contexto')
  assert.equal(safeName('  Ñandú_v1.2-beta.  '), 'Ñandú_v1.2-beta')
  assert.equal(safeName('Cifrado (AES) → JWT'), 'Cifrado AES JWT')
  // Una tilde escrita como letra + acento combinado queda como una sola letra.
  assert.equal(safeName('Configuración'), 'Configuración')
  assert.equal(safeName('?*'), 'Diagrama')
  assert.equal(safeName('...', 'otro'), 'otro')
  for (const name of [safeName('a\\b/c:d*e?f"g<h>i|j'), safeName('Línea 1\nLínea 2\tfin')]) assert.match(name, ALLOWED)
})

test('los diagramas se numeran con dos cifras según su orden en la página', () => {
  assert.equal(diagramName(1, 'Secuencia'), '01 Secuencia')
  assert.equal(diagramName(2, 'Flujo: errores'), '02 Flujo errores')
  assert.equal(diagramName(12, ''), '12 Diagrama')
  assert.equal(folderNumber('3'), '03')
  assert.equal(folderNumber('3.10.1'), '03.10.1')
})

test('las carpetas siguen el orden y la numeración del PDF', () => {
  const project = publish({
    'index.md': '# Inicio',
    'arquitectura/index.md': '---\norder: 1\n---\n# Visión general',
    'arquitectura/contexto.md': '---\norder: 2\n---\n# Con quién: se comunica',
    'api/index.md': '---\norder: 3\n---\n# Introducción',
    'api/sucursales/index.md': '---\norder: 4\n---\n# Sucursales',
    'api/sucursales/registrar.md': '---\norder: 5\n---\n# Registrar sucursal',
    'api/inscripcion/validar.md': '---\norder: 6\n---\n# Validar llaves',
    'api/inscripcion/consultar.md': '---\norder: 7\n---\n# Consultar estado',
  }, { sections: { api: { title: 'API' }, 'api/inscripcion': { title: 'Inscripción QR' } } })
  const folders = pageFolders(project).map((entry) => [entry.number, entry.folders.join('/')])
  assert.deepEqual(folders, [
    ['', HOME_FOLDER],
    ['1.1', '01 Arquitectura/01.1 Visión general'],
    ['1.2', '01 Arquitectura/01.2 Con quién se comunica'],
    ['2.1', '02 API/02.1 Introducción'],
    // El index.md del grupo va en la carpeta del grupo; sus páginas, en subcarpetas.
    ['2.2', '02 API/02.2 Sucursales'],
    ['2.2.1', '02 API/02.2 Sucursales/02.2.1 Registrar sucursal'],
    // Sin index.md, el grupo toma el rótulo de su sección.
    ['2.3.1', '02 API/02.3 Inscripción QR/02.3.1 Validar llaves'],
    ['2.3.2', '02 API/02.3 Inscripción QR/02.3.2 Consultar estado'],
  ])
  for (const [, folder] of folders) for (const part of folder.split('/')) assert.match(part, ALLOWED)
})

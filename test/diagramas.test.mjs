import assert from 'node:assert/strict'
import { test } from 'node:test'
import { publishPages } from '../src/domain/contentRules.mjs'
import { diagramName, entryName, pageFolders, slug } from '../scripts/diagramPaths.mjs'
import { demo } from './proyecto.mjs'

function publish(files, extra) {
  const { manifest, pages } = demo(files, extra)
  return { id: manifest.id, name: manifest.name, ...publishPages(pages, manifest.sections) }
}

/** Carpetas de las páginas con diagramas: las de `withDiagrams` tienen uno y las demás ninguno. */
const folders = (project, withDiagrams) => pageFolders(project, (page) => (withDiagrams.includes(page.path) ? 1 : 0)).map((entry) => entry.folders.join('/'))

const ALLOWED = /^[a-z0-9.-]+$/

test('los nombres van en minúsculas, sin tildes ni espacios y con las palabras unidas por guiones', () => {
  assert.equal(slug('Inscripción del QR'), 'inscripcion-del-qr')
  assert.equal(slug('Año / Configuración: ¿cómo?'), 'ano-configuracion-como')
  assert.equal(slug('Cifrado (AES) → JWT_v2'), 'cifrado-aes-jwt-v2')
  // Una tilde escrita como letra + acento combinado también se quita.
  assert.equal(slug('Configuración'), 'configuracion')
  assert.equal(slug('Diagrama de contexto'), 'de-contexto')
  assert.equal(slug('?*'), '')
  assert.equal(entryName('02.01.01', 'Registrar sucursal'), '02.01.01-registrar-sucursal')
  for (const name of [entryName('03', 'Señales: ÚLTIMA versión'), slug('a\\b/c:d*e?f"g<h>i|j'), slug('x'.repeat(80))]) assert.match(name, ALLOWED)
  assert.ok(slug('palabra '.repeat(20)).length <= 60)
})

test('el diagrama se llama por su subtítulo; si es "Diagrama" o no hay, por su accTitle, y en las páginas C4 por su nivel', () => {
  const endpoint = { path: 'api/sucursales/registrar', title: 'Registrar sucursal' }
  assert.equal(diagramName(1, { heading: 'Secuencia', accTitle: 'Registro de sucursal', page: endpoint }), '01-secuencia')
  assert.equal(diagramName(2, { heading: 'Estructura hexagonal', page: endpoint }), '02-estructura-hexagonal')
  assert.equal(diagramName(1, { heading: 'Diagrama', accTitle: 'Validación de llaves', page: endpoint }), '01-validacion-de-llaves')
  assert.equal(diagramName(3, { accTitle: 'Decisiones al validar', page: endpoint }), '03-decisiones-al-validar')
  assert.equal(diagramName(1, { heading: 'Diagrama', page: endpoint }), '01-registrar-sucursal')
  assert.equal(diagramName(1, { heading: 'Diagrama', accTitle: 'Con quién se comunica', page: { path: 'arquitectura/contexto', title: 'Con quién se comunica' } }), '01-contexto-c4')
  assert.equal(diagramName(1, { heading: 'Diagrama', page: { path: 'arquitectura/contenedores', title: 'Piezas' } }), '01-contenedores-c4')
  assert.equal(diagramName(1, { page: { path: 'arquitectura/componentes', title: 'Organización' } }), '01-componentes-c4')
  // Nunca "diagrama", aunque no haya nada más.
  assert.equal(diagramName(1, { heading: 'Diagrama', accTitle: 'Diagrama', page: { path: 'x', title: 'Diagrama' } }), '01-figura')
})

test('la numeración es continua: no cuentan las secciones ni las páginas sin diagramas', () => {
  const project = publish({
    'index.md': '# Inicio',
    'primeros-pasos/correr.md': '---\norder: 1\n---\n# Correr en local',
    'arquitectura/index.md': '---\norder: 2\n---\n# Visión general',
    'arquitectura/contexto.md': '---\norder: 3\n---\n# Con quién se comunica',
    'arquitectura/datos.md': '---\norder: 4\n---\n# Datos',
    'arquitectura/componentes.md': '---\norder: 5\n---\n# Organización del código',
    'api/index.md': '---\norder: 6\n---\n# Introducción',
    'api/sucursales/index.md': '---\norder: 7\n---\n# Sucursales',
    'api/sucursales/registrar.md': '---\norder: 8\n---\n# Registrar sucursal',
    'api/sucursales/consultar.md': '---\norder: 9\n---\n# Consultar sucursal',
    'api/sucursales/listar.md': '---\norder: 10\n---\n# Listar sucursales',
    'api/inscripcion/validar.md': '---\norder: 11\n---\n# Validar llaves',
  }, { sections: { api: { title: 'API' }, 'api/inscripcion': { title: 'Inscripción QR' } } })
  assert.deepEqual(folders(project, ['arquitectura/contexto', 'arquitectura/componentes', 'api/sucursales/registrar', 'api/sucursales/listar', 'api/inscripcion/validar']), [
    // Primeros pasos no tiene diagramas: Arquitectura es la 01. Visión general y Datos no cuentan.
    '01-arquitectura/01.01-con-quien-se-comunica',
    '01-arquitectura/01.02-organizacion-del-codigo',
    // La Introducción no cuenta; Sucursales es el 02.01 y Consultar no deja hueco entre 01 y 02.
    '02-api/02.01-sucursales/02.01.01-registrar-sucursal',
    '02-api/02.01-sucursales/02.01.02-listar-sucursales',
    // Un grupo sin index.md toma el rótulo de su sección.
    '02-api/02.02-inscripcion-qr/02.02.01-validar-llaves',
  ])
  // El index.md de un grupo deja sus diagramas en la carpeta del grupo.
  assert.deepEqual(folders(project, ['api/sucursales']), ['01-api/01.01-sucursales'])
})

test('dos cifras por nivel: 01.02 va antes que 01.10 al ordenar por nombre', () => {
  const files = { 'index.md': '# Inicio' }
  for (let index = 1; index <= 11; index++) files[`guias/pagina-${index}.md`] = `---\norder: ${index}\n---\n# Página ${index}`
  const project = publish(files)
  const result = folders(project, Object.keys(files).map((file) => file.replace(/\.md$/, '')).filter((file) => file !== 'index'))
  assert.equal(result.length, 11)
  assert.equal(result[1], '01-guias/01.02-pagina-2')
  assert.equal(result[9], '01-guias/01.10-pagina-10')
  // El orden alfabético (el del explorador de archivos) es el mismo que el del menú.
  assert.deepEqual([...result].sort(), result)
  for (const folder of result) for (const part of folder.split('/')) assert.match(part, ALLOWED)
})

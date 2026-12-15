import assert from 'node:assert/strict'
import { test } from 'node:test'
import { backAriaLabel, backOriginOf, backState, backText, sectionOf } from '../src/navigation/backLink.ts'

test('el enlace guarda la página de origen y, al hacer clic, su sección', () => {
  const state = backState('/qr-management/arquitectura/datos', 'Diccionario de datos')
  state.volver.section = 'Tabla de devoluciones'
  // El historial guarda una copia del estado.
  assert.deepEqual(backOriginOf(structuredClone(state)), { path: '/qr-management/arquitectura/datos', page: 'Diccionario de datos', section: 'Tabla de devoluciones' })
})

test('el texto lleva la sección solo si la hay', () => {
  const origen = { path: '/p/datos', page: 'Diccionario de datos', section: 'Tabla de devoluciones' }
  assert.equal(backText(origen), '← Volver a Diccionario de datos · Tabla de devoluciones')
  assert.equal(backAriaLabel(origen), 'Volver a Diccionario de datos, sección Tabla de devoluciones')
  assert.equal(backText({ path: '/p/datos', page: 'Diccionario de datos' }), '← Volver a Diccionario de datos')
  assert.equal(backAriaLabel({ path: '/p/datos', page: 'Diccionario de datos' }), 'Volver a Diccionario de datos')
})

test('sin estado de origen no hay botón: menú, buscador, otros enlaces o vuelta atrás', () => {
  assert.equal(backOriginOf(null), null)
  assert.equal(backOriginOf(undefined), null)
  assert.equal(backOriginOf({}), null)
  assert.equal(backOriginOf({ volver: { path: 'https://otro.sitio', page: 'X' } }), null)
  assert.equal(backOriginOf({ volver: { path: '/p/x' } }), null)
})

test('una sección vacía cuenta como sin sección', () => {
  assert.deepEqual(backOriginOf({ volver: { path: '/p/x', page: 'X', section: '  ' } }), { path: '/p/x', page: 'X', section: undefined })
})

const h = (level, title, before = true) => ({ level, title, before })

test('la sección es el encabezado más cercano antes del enlace', () => {
  assert.equal(sectionOf([h(2, 'Entrada'), h(3, 'Cabeceras'), h(2, 'Salida', false)]), 'Cabeceras')
  assert.equal(sectionOf([h(2, 'Entrada'), h(3, 'Cabeceras'), h(2, 'Salida')]), 'Salida')
  assert.equal(sectionOf([h(2, 'Entrada', false)]), undefined)
  assert.equal(sectionOf([]), undefined)
})

test('salta los títulos repetidos: "Atributos" de cada tabla vuelve a su tabla', () => {
  const datos = [h(2, 'Diccionario de datos'), h(3, 'Tabla de sucursales'), h(4, 'Atributos'), h(3, 'Tabla de inscripciones', false), h(4, 'Atributos', false)]
  assert.equal(sectionOf(datos), 'Tabla de sucursales')
})

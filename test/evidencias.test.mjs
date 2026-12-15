import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'
import { analyzeMarkdown, rehypePlugins, remarkPlugins } from '../src/domain/markdownTree.mjs'
import { EVIDENCE_STORAGE_KEY, evidenceAttribute, readShowEvidence, saveShowEvidence } from '../src/navigation/evidencePreference.ts'

const blob = (archivo) => `https://github.com/org/repo/blob/abc123/src/${archivo}#L1-L9`
const html = (markdown) => renderToStaticMarkup(createElement(ReactMarkdown, { remarkPlugins, rehypePlugins }, markdown))

test('marca el enlace de evidencia y deja los demás enlaces', () => {
  const salida = html(`Texto con [A.java · 1-9](${blob('A.java')}) y [la guía](https://github.com/org/repo).`)
  assert.match(salida, /<a href="https:\/\/github\.com\/org\/repo\/blob\/[^"]+" data-evidence="true">A\.java · 1-9<\/a>/)
  assert.match(salida, /<a href="https:\/\/github\.com\/org\/repo">la guía<\/a>/)
  assert.doesNotMatch(salida, /<p data-evidence/)
})

test('agrupa evidencias seguidas con sus comas para que no queden sueltas', () => {
  const salida = html(`El handler responde. [A.java · 1](${blob('A.java')}), [B.java · 2](${blob('B.java')})`)
  assert.match(salida, /<span data-evidence="true"><a [^>]+>A\.java · 1<\/a>, <a [^>]+>B\.java · 2<\/a><\/span>/)
})

test('un párrafo que solo tiene evidencias se marca entero', () => {
  assert.match(html(`[A.java · 1](${blob('A.java')}), [B.java · 2](${blob('B.java')})`), /^<p data-evidence="true">/)
})

test('marca la columna "Evidencia" completa: encabezado y celdas', () => {
  const salida = html(`| Elemento | Qué es | Evidencia |\n|---|---|---|\n| Uno | El primero | [A.java · 1](${blob('A.java')}) |\n| Dos | Sin evidencia | No tiene |`)
  assert.equal((salida.match(/<t[hd] data-evidence="true">/g) ?? []).length, 3)
  assert.match(salida, /<th data-evidence="true">Evidencia<\/th>/)
  assert.match(salida, /<td data-evidence="true">No tiene<\/td>/)
  assert.match(salida, /<td>El primero<\/td>/)
})

test('el buscador no indexa el texto de las evidencias', () => {
  const [seccion] = analyzeMarkdown(`El handler responde. [QrHandler.java · 1-9](${blob('QrHandler.java')})\n\n| Elemento | Evidencia |\n|---|---|\n| Cola | [Listener.java · 3](${blob('Listener.java')}) |`).sections
  assert.match(seccion.text, /El handler responde/)
  assert.match(seccion.text, /Cola/)
  assert.doesNotMatch(seccion.text, /QrHandler|Listener|Evidencia/)
})

test('los enlaces de evidencia se siguen validando', () => {
  assert.deepEqual(analyzeMarkdown(`[A.java · 1](${blob('A.java')})`).links, [blob('A.java')])
})

test('solo se ocultan en pantalla y fuera del documento del PDF', () => {
  const css = readFileSync(new URL('../src/components/MarkdownPage/MarkdownPage.module.css', import.meta.url), 'utf8')
  assert.match(css, /@media screen \{\s*:global\(html\[data-evidencias='ocultas'\]\) \.content:not\(\.printView\) \[data-evidence\] \{\s*display: none;/)
  assert.equal(evidenceAttribute(false), 'ocultas')
  assert.equal(evidenceAttribute(true), 'visibles')
})

function almacen(inicial) {
  const datos = new Map(inicial)
  return { datos, getItem: (clave) => datos.get(clave) ?? null, setItem: (clave, valor) => datos.set(clave, valor) }
}

test('el interruptor empieza apagado y recuerda la elección', () => {
  const store = almacen()
  assert.equal(readShowEvidence(store), false)
  saveShowEvidence(true, store)
  assert.equal(store.datos.get(EVIDENCE_STORAGE_KEY), 'ver')
  assert.equal(readShowEvidence(store), true)
  saveShowEvidence(false, store)
  assert.equal(readShowEvidence(store), false)
})

test('si el almacenamiento falla, queda apagado y no rompe', () => {
  const roto = { getItem() { throw new Error('bloqueado') }, setItem() { throw new Error('bloqueado') } }
  assert.equal(readShowEvidence(roto), false)
  assert.doesNotThrow(() => saveShowEvidence(true, roto))
  assert.equal(readShowEvidence(undefined), false)
})

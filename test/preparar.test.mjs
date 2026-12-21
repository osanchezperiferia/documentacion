import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { decidir } from '../scripts/preparar.mjs'

const AHORA = Date.now() / 1000

/** Crea `archivo` dentro de `root` con fecha de modificación `segundos` desde ahora. */
function escribir(root, archivo, segundos = 0) {
  const ruta = path.join(root, archivo)
  fs.mkdirSync(path.dirname(ruta), { recursive: true })
  fs.writeFileSync(ruta, '')
  fs.utimesSync(ruta, AHORA + segundos, AHORA + segundos)
}

/** Visor de prueba en una carpeta temporal, borrada al terminar el test. */
function visor(t, archivos) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'preparar-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  for (const [archivo, segundos] of Object.entries(archivos)) escribir(root, archivo, segundos)
  return root
}

const LISTO = {
  'node_modules/react-markdown/package.json': -100,
  'content/qr/index.md': -100,
  'src/main.tsx': -100,
  'dist/index.html': 0,
}

test('si todo está al día no instala ni construye', (t) => {
  assert.deepEqual(decidir(visor(t, LISTO)), { instalar: false, construir: false })
})

test('instala si falta node_modules o falta react-markdown', (t) => {
  const { 'node_modules/react-markdown/package.json': _, ...sinModulos } = LISTO
  assert.deepEqual(decidir(visor(t, sinModulos)), { instalar: true, construir: false })
  assert.deepEqual(decidir(visor(t, { ...sinModulos, 'node_modules/vite/package.json': -100 })), { instalar: true, construir: false })
})

test('construye si falta dist/index.html', (t) => {
  const { 'dist/index.html': _, ...sinDist } = LISTO
  assert.deepEqual(decidir(visor(t, sinDist)), { instalar: false, construir: true })
  assert.deepEqual(decidir(visor(t, { ...sinDist, 'dist/assets/app.js': 0 })), { instalar: false, construir: true })
})

test('construye si algún archivo de content/ o src/ es más nuevo que dist/index.html, aunque esté anidado', (t) => {
  assert.equal(decidir(visor(t, { ...LISTO, 'content/qr/api/grupo/endpoint.md': 50 })).construir, true)
  assert.equal(decidir(visor(t, { ...LISTO, 'src/components/Header/Header.tsx': 50 })).construir, true)
})

test('lo más nuevo fuera de content/ y src/ no obliga a construir', (t) => {
  assert.equal(decidir(visor(t, { ...LISTO, 'README.md': 50, 'exportes/paquetes/qr/diagramas/01.svg': 50 })).construir, false)
})

test('sin content/ ni src/, basta con que exista dist/index.html', (t) => {
  assert.deepEqual(decidir(visor(t, { 'node_modules/react-markdown/package.json': 0, 'dist/index.html': 0 })), { instalar: false, construir: false })
})

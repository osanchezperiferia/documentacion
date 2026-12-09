import assert from 'node:assert/strict'
import { test } from 'node:test'
import { jsonTokens } from '../src/domain/jsonTokens.ts'

const kinds = (source) => jsonTokens(source).filter((token) => token.kind !== 'text').map((token) => `${token.kind}:${token.text}`)

test('distingue claves, cadenas, números y literales', () => {
  assert.deepEqual(kinds('{"a": "b", "n": -1.5e3, "ok": true, "x": null}'), [
    'punctuation:{', 'key:"a"', 'punctuation::', 'string:"b"', 'punctuation:,',
    'key:"n"', 'punctuation::', 'number:-1.5e3', 'punctuation:,',
    'key:"ok"', 'punctuation::', 'literal:true', 'punctuation:,',
    'key:"x"', 'punctuation::', 'literal:null', 'punctuation:}',
  ])
})

test('las comillas escapadas no cortan la cadena', () => {
  assert.deepEqual(kinds('["a \\"b\\" c"]'), ['punctuation:[', 'string:"a \\"b\\" c"', 'punctuation:]'])
})

test('unir las piezas devuelve el texto original, aunque no sea JSON válido', () => {
  const source = '{\n  "a": [1, 2],\n  sin comillas\n}'
  assert.equal(jsonTokens(source).map((token) => token.text).join(''), source)
})

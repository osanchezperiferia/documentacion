export type JsonTokenKind = 'key' | 'string' | 'number' | 'literal' | 'punctuation' | 'text'

export interface JsonToken {
  kind: JsonTokenKind
  text: string
}

// Cadena, número, true/false/null o signo de puntuación; lo demás (espacios, comentarios) queda como texto.
const TOKEN = /("(?:\\.|[^"\\\n])*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false|null)\b|([{}[\],:])/g

/**
 * Parte un texto JSON en piezas para colorearlo. No valida: si el texto no es JSON válido,
 * lo que no reconoce queda como texto y unir las piezas siempre devuelve el original.
 */
export function jsonTokens(source: string): JsonToken[] {
  const tokens: JsonToken[] = []
  let last = 0
  for (const match of source.matchAll(TOKEN)) {
    const index = match.index
    if (index > last) tokens.push({ kind: 'text', text: source.slice(last, index) })
    const [text, string, number, literal] = match
    let kind: JsonTokenKind = 'punctuation'
    if (string) kind = /^\s*:/.test(source.slice(index + text.length)) ? 'key' : 'string'
    else if (number) kind = 'number'
    else if (literal) kind = 'literal'
    tokens.push({ kind, text })
    last = index + text.length
  }
  if (last < source.length) tokens.push({ kind: 'text', text: source.slice(last) })
  return tokens
}

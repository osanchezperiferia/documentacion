import type { Theme } from '../../theme/ThemeContext'

export class LoadError extends Error {}

let sequence = 0
let queue: Promise<unknown> = Promise.resolve()

/**
 * La configuración de mermaid es global: cada dibujo se configura y se genera antes de empezar el
 * siguiente, para que un cambio de tema no se cuele en uno que está a medias.
 */
export function renderMermaid(code: string, theme: Theme) {
  const result = queue.then(async () => {
    const { default: mermaid } = await import('mermaid').catch(() => { throw new LoadError() })
    // Las etiquetas se miden al dibujar: la fuente tiene que haber llegado.
    await document.fonts.ready
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: theme === 'dark' ? 'dark' : 'default',
      look: 'classic',
      fontFamily: getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim(),
      suppressErrorRendering: true,
    })
    const id = `diagrama-${++sequence}`
    const { svg } = await mermaid.render(id, code)
    return { id, svg }
  })
  queue = result.catch(() => undefined)
  return result
}

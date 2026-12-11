import type { Theme } from '../../theme/ThemeContext'

export class LoadError extends Error {}

/** Valor de un token de src/styles/global.css con el tema que esté activo. */
function token(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

/** Colores de mermaid sacados de los tokens --diagram-* del visor; cambian con el tema claro u oscuro. */
function themeVariables() {
  const surface = token('--diagram-surface')
  const sunken = token('--diagram-sunken')
  const border = token('--diagram-border')
  const text = token('--diagram-text')
  const muted = token('--diagram-muted')
  const accent = token('--diagram-accent')
  const soft = token('--diagram-soft')
  return {
    fontSize: '14px',
    background: surface,
    // Diagramas de flujo
    primaryColor: soft,
    primaryBorderColor: accent,
    primaryTextColor: text,
    secondaryColor: sunken,
    tertiaryColor: surface,
    lineColor: muted,
    textColor: text,
    clusterBkg: sunken,
    clusterBorder: border,
    titleColor: text,
    edgeLabelBackground: surface,
    // Diagramas de secuencia
    actorBkg: soft,
    actorBorder: accent,
    actorTextColor: text,
    actorLineColor: border,
    signalColor: muted,
    signalTextColor: text,
    labelBoxBkgColor: soft,
    labelBoxBorderColor: accent,
    labelTextColor: text,
    loopTextColor: text,
    noteBkgColor: sunken,
    noteBorderColor: border,
    noteTextColor: text,
    activationBkgColor: sunken,
    activationBorderColor: border,
  }
}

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
    // Los colores salen de los tokens: hay que esperar a que el tema pedido esté aplicado en la página.
    if (document.documentElement.dataset.theme !== theme) await new Promise((resolve) => requestAnimationFrame(resolve))
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      // Tema "base" con los colores del visor: nodos con relleno suave y borde del acento, líneas grises.
      theme: 'base',
      themeVariables: themeVariables(),
      look: 'classic',
      fontFamily: token('--diagram-font'),
      suppressErrorRendering: true,
    })
    const id = `diagrama-${++sequence}`
    const { svg } = await mermaid.render(id, code)
    return { id, svg }
  })
  queue = result.catch(() => undefined)
  return result
}

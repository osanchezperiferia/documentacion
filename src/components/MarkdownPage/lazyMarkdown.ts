import { lazy } from 'react'

// El motor de Markdown se descarga al abrir la primera página, no en la carga inicial.
// React.lazy recuerda un fallo para siempre: si la descarga falla, se crean componentes nuevos
// para que "Reintentar" vuelva a pedirla.
function createMarkdownComponents() {
  let request: Promise<typeof import('./MarkdownPage')> | undefined
  const load = () => {
    request ??= import('./MarkdownPage').catch((error: unknown) => {
      markdown = createMarkdownComponents()
      throw error
    })
    return request
  }
  return {
    MarkdownPage: lazy(() => load().then((module) => ({ default: module.MarkdownPage }))),
    MarkdownView: lazy(() => load().then((module) => ({ default: module.MarkdownView }))),
  }
}

let markdown = createMarkdownComponents()

/** MarkdownPage y MarkdownView diferidos; tras un fallo de descarga devuelve otros nuevos. */
export function lazyMarkdown() {
  return markdown
}

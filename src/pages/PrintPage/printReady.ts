// Antes de imprimir, la página tiene que estar completa: el texto descargado y los diagramas dibujados.
// MarkdownPage marca lo que falta con data-loading (PageLoading) y data-diagram-pending (MermaidBlock y MermaidDiagram).
const PENDING = '[data-loading], [data-diagram-pending]'

function isPending(root: HTMLElement) {
  return root.querySelector(PENDING) !== null
}

/** Se resuelve cuando no queda nada por descargar ni por dibujar dentro de `root`. Sin plazo: `npm run pdf` pone el suyo. */
function settled(root: HTMLElement) {
  return new Promise<void>((resolve) => {
    if (!isPending(root)) {
      resolve()
      return
    }
    const observer = new MutationObserver(() => {
      if (isPending(root)) return
      finish()
    })
    function finish() {
      observer.disconnect()
      resolve()
    }
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-loading', 'data-diagram-pending'] })
  })
}

/** Las imágenes diferidas que aún no se ven no saldrían en el papel: se piden todas y se espera a que lleguen. */
async function loadImages(root: HTMLElement) {
  const images = [...root.querySelectorAll<HTMLImageElement>('img')]
  for (const image of images) image.loading = 'eager'
  await Promise.all(images.map((image) => image.complete ? undefined : image.decode().catch(() => undefined)))
}

/** Espera a que la página esté lista para imprimirse; el diagrama se ajusta al ancho un cuadro después de dibujarse. */
export async function whenPrintReady(root: HTMLElement) {
  await settled(root)
  await Promise.all([document.fonts.ready, loadImages(root)])
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

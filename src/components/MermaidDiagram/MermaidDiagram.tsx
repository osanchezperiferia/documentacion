import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTheme } from '../../theme/ThemeContext'
import { Icon } from '../Icon/Icon'
import { CodeBlock } from '../MarkdownPage/CodeBlock'
import { DiagramCanvas } from './DiagramCanvas'
import { DiagramDialog } from './DiagramDialog'
import { DiagramToolbar, FullscreenButton } from './DiagramToolbar'
import { isWideDiagram } from './diagramShape'
import { downloadDiagram, fileName } from './downloadDiagram'
import styles from './MermaidDiagram.module.css'
import { LoadError, renderMermaid } from './renderMermaid'
import { usePanZoom } from './usePanZoom'
import { fitZoom } from './zoom'

interface Props {
  code: string
  /** El elemento <code> original: solo se muestra si el diagrama no se puede dibujar. */
  children: ReactNode
}

type Result = { id: string; svg: string } | { error: string; load: boolean }

export default function MermaidDiagram({ code, children }: Props) {
  const { theme } = useTheme()
  const [result, setResult] = useState<Result>()
  const [expanded, setExpanded] = useState(false)
  const expandButton = useRef<HTMLButtonElement>(null)
  const { viewportRef, zoom, setZoom, zoomIn, zoomOut, dragProps } = usePanZoom<HTMLDivElement>()
  const fitted = useRef(false)

  useEffect(() => {
    let current = true
    // Al cambiar de tema se mantiene el dibujo anterior hasta tener el nuevo.
    renderMermaid(code, theme).then(
      (drawn) => { if (current) setResult(drawn) },
      (error: unknown) => {
        if (current) setResult({ error: error instanceof Error ? error.message : String(error), load: error instanceof LoadError })
      },
    )
    return () => { current = false }
  }, [code, theme])

  const svgElement = () => viewportRef.current?.querySelector('svg') ?? undefined
  // En la página el diagrama se ajusta al ancho disponible, sin agrandar los pequeños.
  const fit = () => {
    const viewport = viewportRef.current
    const element = svgElement()
    if (viewport && element) setZoom(fitZoom(element, viewport.clientWidth - 32))
  }

  useEffect(() => {
    if (!result || 'error' in result || fitted.current) return
    fitted.current = true
    // En el documento del PDF (html[data-print]) se queda a su tamaño propio: el CSS de impresión solo lo
    // encoge si no cabe en su columna, sin agrandar los pequeños.
    if (document.documentElement.dataset.print === undefined) fit()
  })

  if (result && 'error' in result) {
    return (
      <>
        <div className={styles.error} role="alert">
          <Icon name="alert" size={20} />
          <div>
            <strong>{result.load ? 'No se pudo cargar el diagrama' : 'Diagrama no válido'}</strong>
            <p>{result.load ? 'Recarga la página para volver a intentarlo.' : result.error}</p>
          </div>
        </div>
        <CodeBlock>{children}</CodeBlock>
      </>
    )
  }

  // Más ancho que alto: en el PDF ocupa toda la hoja y su paso a paso va debajo (MarkdownPage.module.css).
  const wide = result ? isWideDiagram(result.svg) : false

  return (
    <div className={styles.diagram} data-diagram data-wide={wide || undefined} data-diagram-pending={result ? undefined : true}>
      <DiagramToolbar
        zoom={zoom}
        disabled={!result}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onFit={fit}
        onActualSize={() => setZoom(1)}
        onDownload={() => {
          const element = svgElement()
          if (element) void downloadDiagram(element, fileName(element))
        }}
      >
        <FullscreenButton buttonRef={expandButton} disabled={!result} onClick={() => setExpanded(true)} />
      </DiagramToolbar>
      {result ? (
        <div
          ref={viewportRef}
          className={styles.viewport}
          role="region"
          aria-label="Diagrama: arrastra o usa las flechas para moverlo; Ctrl y rueda para el zoom"
          tabIndex={0}
          {...dragProps}
        >
          <DiagramCanvas svg={result.svg} zoom={zoom} />
        </div>
      ) : <p className={styles.loading} role="status">Cargando diagrama…</p>}
      {result && <p className={styles.hint}>Arrastra para recorrer el diagrama · Ctrl + rueda para el zoom</p>}
      {expanded && result && (
        <DiagramDialog
          // La copia lleva sus propios identificadores: no pueden repetirse en el documento.
          svg={result.svg.split(result.id).join(`${result.id}-ampliado`)}
          onClose={() => {
            setExpanded(false)
            expandButton.current?.focus()
          }}
        />
      )}
    </div>
  )
}

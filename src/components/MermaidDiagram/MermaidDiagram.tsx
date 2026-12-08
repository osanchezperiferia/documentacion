import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTheme } from '../../theme/ThemeContext'
import { Icon } from '../Icon/Icon'
import { CodeBlock } from '../MarkdownPage/CodeBlock'
import { useScrollRegion } from '../MarkdownPage/useScrollRegion'
import { DiagramCanvas } from './DiagramCanvas'
import { DiagramDialog } from './DiagramDialog'
import styles from './MermaidDiagram.module.css'
import { LoadError, renderMermaid } from './renderMermaid'
import { clampZoom, ZOOM_STEP } from './zoom'
import { ZoomButtons } from './ZoomButtons'

interface Props {
  code: string
  /** El elemento <code> original, para mostrar el fuente. */
  children: ReactNode
}

type Result = { id: string; svg: string } | { error: string; load: boolean }

function Viewport({ svg, zoom }: { svg: string; zoom: number }) {
  const region = useScrollRegion<HTMLDivElement>('diagram', (position) => `Diagrama ${position}`)
  return <div className={styles.viewport} {...region}><DiagramCanvas svg={svg} zoom={zoom} /></div>
}

export default function MermaidDiagram({ code, children }: Props) {
  const { theme } = useTheme()
  const [result, setResult] = useState<Result>()
  const [zoom, setZoom] = useState(1)
  const [showCode, setShowCode] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const expandButton = useRef<HTMLButtonElement>(null)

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

  const unavailable = !result || showCode

  return (
    <div className={styles.diagram} data-diagram-pending={result ? undefined : true}>
      <div className={styles.bar}>
        <span className={styles.title}>Diagrama</span>
        <div className={styles.actions}>
          <button type="button" className={styles.textButton} onClick={() => setShowCode((shown) => !shown)}>
            <Icon name={showCode ? 'monitor' : 'code'} size={16} />
            {showCode ? 'Ver diagrama' : 'Ver código'}
          </button>
          <ZoomButtons
            zoom={zoom}
            disabled={unavailable}
            onZoomIn={() => setZoom((value) => clampZoom(value * ZOOM_STEP))}
            onZoomOut={() => setZoom((value) => clampZoom(value / ZOOM_STEP))}
            onReset={() => setZoom(1)}
          />
          <button ref={expandButton} type="button" className={styles.iconButton} aria-label="Ampliar" title="Ampliar" aria-haspopup="dialog" disabled={unavailable} onClick={() => setExpanded(true)}><Icon name="expand" size={16} /></button>
        </div>
      </div>
      {showCode ? <div className={styles.source}><CodeBlock>{children}</CodeBlock></div>
        : result ? <Viewport svg={result.svg} zoom={zoom} />
        : <p className={styles.loading} role="status">Cargando diagrama…</p>}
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

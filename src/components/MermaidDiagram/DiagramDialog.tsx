import { useEffect, useRef } from 'react'
import { useScrollLock } from '../../navigation/useScrollLock'
import { DiagramCanvas } from './DiagramCanvas'
import { DiagramToolbar } from './DiagramToolbar'
import { downloadDiagram, fileName } from './downloadDiagram'
import styles from './MermaidDiagram.module.css'
import { usePanZoom } from './usePanZoom'
import { fitZoom } from './zoom'

const MAX_FIT = 2

interface Props {
  svg: string
  onClose: () => void
}

export function DiagramDialog({ svg, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { viewportRef, zoom, setZoom, zoomIn, zoomOut, dragProps } = usePanZoom<HTMLDivElement>()
  useScrollLock(true)

  const svgElement = () => viewportRef.current?.querySelector('svg') ?? undefined
  // A pantalla completa se ve el diagrama entero, sin ampliar en exceso los pequeños.
  const fit = () => {
    const viewport = viewportRef.current
    const element = svgElement()
    if (viewport && element) setZoom(fitZoom(element, viewport.clientWidth - 32, viewport.clientHeight - 32, MAX_FIT))
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    fit()
    // Solo al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label="Diagrama a pantalla completa"
      onClose={onClose}
      onKeyDown={(event) => {
        // La búsqueda quedaría debajo de este diálogo: su atajo no debe llegar a la aplicación.
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault()
          event.stopPropagation()
        }
      }}
    >
      <DiagramToolbar
        zoom={zoom}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onFit={fit}
        onActualSize={() => setZoom(1)}
        onDownload={() => {
          const element = svgElement()
          if (element) void downloadDiagram(element, fileName(element))
        }}
      >
        <button type="button" className={styles.linkButton} onClick={() => dialogRef.current?.close()}>Cerrar</button>
      </DiagramToolbar>
      <div
        ref={viewportRef}
        className={styles.dialogViewport}
        role="region"
        aria-label="Diagrama: arrastra o usa las flechas para moverlo; Ctrl y rueda para el zoom"
        tabIndex={0}
        {...dragProps}
      >
        <DiagramCanvas svg={svg} zoom={zoom} />
      </div>
    </dialog>
  )
}

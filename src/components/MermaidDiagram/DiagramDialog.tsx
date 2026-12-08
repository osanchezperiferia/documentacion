import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useScrollLock } from '../../navigation/useScrollLock'
import { Icon } from '../Icon/Icon'
import { DiagramCanvas } from './DiagramCanvas'
import styles from './MermaidDiagram.module.css'
import { clampZoom, naturalSize, ZOOM_STEP } from './zoom'
import { ZoomButtons } from './ZoomButtons'

const WHEEL_STEP = 1.1
const MAX_FIT = 2

interface Props {
  svg: string
  onClose: () => void
}

export function DiagramDialog({ svg, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  const fit = useRef(1)
  const applied = useRef(1)
  /** Punto del área visible que debe quedarse quieto al cambiar el zoom; sin definir, el centro. */
  const anchor = useRef<{ x: number; y: number }>()
  const drag = useRef<{ x: number; y: number }>()
  useScrollLock(true)

  useEffect(() => {
    const dialog = dialogRef.current
    const viewport = viewportRef.current
    if (!dialog || !viewport) return
    if (!dialog.open) dialog.showModal()
    const element = viewport.querySelector('svg')
    const size = element && naturalSize(element)
    if (!size) return
    // Al abrir se ve el diagrama entero, sin ampliar en exceso los pequeños.
    fit.current = clampZoom(Math.min((viewport.clientWidth - 32) / size.width, (viewport.clientHeight - 32) / size.height, MAX_FIT))
    setZoom(fit.current)
  }, [])

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const ratio = zoom / applied.current
    const { x, y } = anchor.current ?? { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 }
    viewport.scrollLeft = (viewport.scrollLeft + x) * ratio - x
    viewport.scrollTop = (viewport.scrollTop + y) * ratio - y
    applied.current = zoom
    anchor.current = undefined
  }, [zoom])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    function onWheel(event: WheelEvent) {
      if (!viewport || !(event.ctrlKey || event.metaKey)) return
      // Sin esto el navegador ampliaría la página entera. React registra la rueda como pasiva.
      event.preventDefault()
      if (!event.deltaY) return
      const box = viewport.getBoundingClientRect()
      anchor.current = { x: event.clientX - box.left, y: event.clientY - box.top }
      setZoom((current) => clampZoom(event.deltaY < 0 ? current * WHEEL_STEP : current / WHEEL_STEP))
    }
    viewport.addEventListener('wheel', onWheel, { passive: false })
    return () => viewport.removeEventListener('wheel', onWheel)
  }, [])

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    // Con el dedo ya se desplaza de forma nativa.
    if (event.pointerType === 'touch' || event.button !== 0) return
    event.preventDefault()
    event.currentTarget.focus()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!drag.current) return
    event.currentTarget.scrollLeft -= event.clientX - drag.current.x
    event.currentTarget.scrollTop -= event.clientY - drag.current.y
    drag.current = { x: event.clientX, y: event.clientY }
  }

  function endDrag() {
    drag.current = undefined
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label="Diagrama ampliado"
      onClose={onClose}
      onKeyDown={(event) => {
        // La búsqueda quedaría debajo de este diálogo: su atajo no debe llegar a la aplicación.
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault()
          event.stopPropagation()
        }
      }}
    >
      <div className={styles.bar}>
        <span className={styles.title}>Diagrama</span>
        <div className={styles.actions}>
          <ZoomButtons
            zoom={zoom}
            onZoomIn={() => setZoom((current) => clampZoom(current * ZOOM_STEP))}
            onZoomOut={() => setZoom((current) => clampZoom(current / ZOOM_STEP))}
            onReset={() => setZoom(fit.current)}
          />
          <button type="button" className={styles.iconButton} aria-label="Cerrar" title="Cerrar" onClick={() => dialogRef.current?.close()}><Icon name="close" size={16} /></button>
        </div>
      </div>
      <div
        ref={viewportRef}
        className={styles.dialogViewport}
        role="region"
        aria-label="Diagrama: arrastra o usa las flechas para moverlo; Ctrl y rueda para el zoom"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        <DiagramCanvas svg={svg} zoom={zoom} />
      </div>
    </dialog>
  )
}

import type { ReactNode, Ref } from 'react'
import styles from './MermaidDiagram.module.css'
import { MAX_ZOOM, MIN_ZOOM } from './zoom'

interface Props {
  zoom: number
  disabled?: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onFit: () => void
  onActualSize: () => void
  onDownload: () => void
  /** Botón final: "Pantalla completa" en la página o "Cerrar" en el diálogo. */
  children?: ReactNode
}

/** Barra del diagrama, en una fila a la derecha: − 70 % + · Ajustar · 100 % · Descargar JPG · Pantalla completa. */
export function DiagramToolbar({ zoom, disabled, onZoomIn, onZoomOut, onFit, onActualSize, onDownload, children }: Props) {
  const percent = Math.round(zoom * 100)
  return (
    <div className={styles.bar}>
      <button type="button" className={styles.button} aria-label="Alejar" title="Alejar (Ctrl + rueda)" disabled={disabled || zoom <= MIN_ZOOM} onClick={onZoomOut}>−</button>
      <span className={styles.percent} aria-live="polite" aria-label={`Zoom ${percent} por ciento`}>{percent} %</span>
      <button type="button" className={styles.button} aria-label="Acercar" title="Acercar (Ctrl + rueda)" disabled={disabled || zoom >= MAX_ZOOM} onClick={onZoomIn}>+</button>
      <button type="button" className={styles.button} disabled={disabled} onClick={onFit}>Ajustar</button>
      <button type="button" className={styles.button} disabled={disabled} onClick={onActualSize}>100 %</button>
      <button type="button" className={styles.linkButton} disabled={disabled} onClick={onDownload}>Descargar JPG</button>
      {children}
    </div>
  )
}

export function FullscreenButton({ buttonRef, disabled, onClick }: { buttonRef: Ref<HTMLButtonElement>; disabled?: boolean; onClick: () => void }) {
  return <button ref={buttonRef} type="button" className={styles.linkButton} aria-haspopup="dialog" disabled={disabled} onClick={onClick}>Pantalla completa</button>
}

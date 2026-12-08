import { Icon } from '../Icon/Icon'
import styles from './MermaidDiagram.module.css'
import { MAX_ZOOM, MIN_ZOOM } from './zoom'

interface Props {
  zoom: number
  disabled?: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}

export function ZoomButtons({ zoom, disabled, onZoomIn, onZoomOut, onReset }: Props) {
  return (
    <>
      <button type="button" className={styles.iconButton} aria-label="Acercar" title="Acercar" disabled={disabled || zoom >= MAX_ZOOM} onClick={onZoomIn}><Icon name="plus" size={16} /></button>
      <button type="button" className={styles.iconButton} aria-label="Alejar" title="Alejar" disabled={disabled || zoom <= MIN_ZOOM} onClick={onZoomOut}><Icon name="minus" size={16} /></button>
      <button type="button" className={styles.iconButton} aria-label="Restablecer zoom" title="Restablecer zoom" disabled={disabled} onClick={onReset}><Icon name="reset" size={16} /></button>
    </>
  )
}

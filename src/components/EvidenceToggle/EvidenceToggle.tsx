import { useLayoutEffect, useState } from 'react'
import { evidenceAttribute, readShowEvidence, saveShowEvidence } from '../../navigation/evidencePreference'
import styles from './EvidenceToggle.module.css'

/**
 * "Ver evidencias", junto al cambio de tema. Pone <html data-evidencias> y MarkdownPage.module.css oculta en pantalla
 * lo que rehypeEvidence marcó. El documento del PDF no tiene cabecera ni este atributo: siempre las muestra.
 */
export function EvidenceToggle() {
  const [show, setShow] = useState(readShowEvidence)

  // Antes de pintar, para que las evidencias no aparezcan un instante al cargar.
  useLayoutEffect(() => {
    document.documentElement.dataset.evidencias = evidenceAttribute(show)
    return () => {
      delete document.documentElement.dataset.evidencias
    }
  }, [show])

  function toggle() {
    setShow((previous) => {
      saveShowEvidence(!previous)
      return !previous
    })
  }

  return (
    <button type="button" role="switch" aria-checked={show} className={styles.toggle} onClick={toggle} title={show ? 'Ocultar las evidencias' : 'Mostrar las evidencias'}>
      <span className={styles.track} aria-hidden="true"><span className={styles.thumb} /></span>
      <span className={styles.label}>Ver evidencias</span>
    </button>
  )
}

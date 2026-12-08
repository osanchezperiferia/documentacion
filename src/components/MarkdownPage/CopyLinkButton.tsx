import { useEffect, useRef, useState } from 'react'
import { Icon } from '../Icon/Icon'
import styles from './MarkdownPage.module.css'

/** Copia la dirección de la página, sin el ancla de la sección en la que se esté leyendo. */
export function CopyLinkButton() {
  const [status, setStatus] = useState('Copiar enlace')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  async function copy() {
    if (timer.current) clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}`)
      setStatus('Enlace copiado')
    } catch {
      setStatus('No se pudo copiar')
    }
    timer.current = setTimeout(() => setStatus('Copiar enlace'), 2000)
  }

  return (
    <>
      <button type="button" className={styles.copyLink} onClick={copy}>
        <Icon name={status === 'Enlace copiado' ? 'check' : 'copy'} size={16} />
        {status}
      </button>
      <span className={styles.visuallyHidden} aria-live="polite" aria-atomic="true">{status === 'Copiar enlace' ? '' : status}</span>
    </>
  )
}

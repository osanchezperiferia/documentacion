import { useEffect, useRef, useState } from 'react'
import { Icon } from '../Icon/Icon'
import { whenPrintReady } from './printReady'
import styles from './PrintButton.module.css'

interface Props {
  /** Texto visible del botón. */
  label: string
  /** Nombre accesible: qué se va a imprimir. */
  ariaLabel: string
}

/** Abre el diálogo de impresión (y con él "Guardar como PDF") cuando la página y sus diagramas están listos. */
export function PrintButton({ label, ariaLabel }: Props) {
  const [waiting, setWaiting] = useState(false)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  async function print() {
    if (waiting) return
    setWaiting(true)
    await whenPrintReady(document.getElementById('main'))
    if (!mounted.current) return
    setWaiting(false)
    window.print()
  }

  return (
    <>
      <button type="button" className={styles.button} aria-label={ariaLabel} aria-busy={waiting || undefined} onClick={() => void print()}>
        <Icon name="download" size={16} />
        {waiting ? 'Preparando…' : label}
      </button>
      <span className={styles.visuallyHidden} role="status">{waiting ? 'Preparando la impresión: esperando a que se dibujen los diagramas.' : ''}</span>
    </>
  )
}

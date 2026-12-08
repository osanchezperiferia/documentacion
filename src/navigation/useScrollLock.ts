import { useEffect } from 'react'

/** Impide desplazar el fondo mientras hay una capa abierta (estilos en global.css). */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    const root = document.documentElement
    root.dataset.scrollLock = window.innerWidth > root.clientWidth ? 'gutter' : ''
    return () => {
      delete root.dataset.scrollLock
    }
  }, [locked])
}

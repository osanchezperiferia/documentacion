import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'

// Único gestor de scroll y foco al cambiar de ruta.
const STORAGE_KEY = 'docviewer:scroll'
const IMAGE_WAIT = 2000
// La primera vez hay que descargar mermaid antes de poder dibujar.
const DIAGRAM_WAIT = 8000

function readPositions() {
  try {
    return new Map<string, number>(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]'))
  } catch {
    return new Map<string, number>()
  }
}

function anchorTarget(hash: string) {
  if (!hash) return null
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)))
  } catch {
    return null
  }
}

/** La página aún se está descargando: su altura y sus anclas no son las definitivas. */
function isLoading() {
  return document.querySelector('#main [data-loading]') !== null
}

/** Imágenes sin medidas declaradas: al llegar cambian la posición de lo que tienen debajo. */
function hasUnsizedImages() {
  return [...document.querySelectorAll<HTMLImageElement>('#main img:not([width])')].some((image) => !image.complete)
}

/** Diagramas sin dibujar: como esas imágenes, desplazan lo que tienen debajo. */
function hasPendingDiagrams() {
  return document.querySelector('#main [data-diagram-pending]') !== null
}

/** Al escribir una dirección o seguir un enlace externo se empieza de cero, aunque ya se hubiera visitado. */
function isFreshVisit() {
  return (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'navigate'
}

function focusElement(element: HTMLElement | null) {
  if (!element) return
  if (!element.hasAttribute('tabindex') && !element.matches('a[href], button, input, select, textarea')) element.setAttribute('tabindex', '-1')
  element.focus({ preventScroll: true })
}

export function useRouteScroll() {
  const { key, pathname, hash } = useLocation()
  const navigationType = useNavigationType()
  const positions = useRef<Map<string, number>>()
  positions.current ??= readPositions()
  const entry = `${key} ${pathname}${hash}`
  const current = useRef(entry)
  const initial = useRef(entry)
  const navigated = useRef(false)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const remember = () => {
      if (!isLoading()) positions.current?.set(current.current, window.scrollY)
    }
    const persist = () => {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...(positions.current ?? [])].slice(-50)))
      } catch {
        // Sin almacenamiento solo se pierde la posición al recargar.
      }
    }
    window.addEventListener('scroll', remember, { passive: true })
    window.addEventListener('pagehide', persist)
    return () => {
      window.removeEventListener('scroll', remember)
      window.removeEventListener('pagehide', persist)
    }
  }, [])

  useLayoutEffect(() => {
    if (entry !== initial.current) navigated.current = true
    const firstLoad = !navigated.current
    // Se lee antes de que el cambio de altura de la página genere un scroll que la sobrescriba.
    const saved = navigationType === 'POP' && !(firstLoad && isFreshVisit()) ? positions.current?.get(entry) : undefined
    current.current = entry
    // Un fotograma de espera: el menú móvil y la búsqueda ya se habrán cerrado.
    const start = performance.now()
    let frame = requestAnimationFrame(function apply() {
      // Para llegar a un ancla o a una posición guardada se espera, con límite, a imágenes y diagramas.
      const waited = performance.now() - start
      const unstable = (saved !== undefined || hash !== '') && ((waited < IMAGE_WAIT && hasUnsizedImages()) || (waited < DIAGRAM_WAIT && hasPendingDiagrams()))
      if (isLoading() || unstable) {
        frame = requestAnimationFrame(apply)
        return
      }
      const target = anchorTarget(hash)
      const heading = document.querySelector<HTMLElement>('#main h1') ?? document.getElementById('main')
      if (saved !== undefined) {
        window.scrollTo(0, saved)
      } else if (target) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        target.scrollIntoView({ behavior: reduced || firstLoad ? 'auto' : 'smooth' })
      } else if (!firstLoad) {
        window.scrollTo(0, 0)
      }
      // En la carga inicial el foco se queda al principio: el primer Tab llega al enlace de salto.
      if (!firstLoad) focusElement(saved === undefined && target ? target : heading)
    })
    return () => cancelAnimationFrame(frame)
  }, [entry, hash, navigationType])
}

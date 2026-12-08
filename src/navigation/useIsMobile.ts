import { useSyncExternalStore } from 'react'

// El mismo corte que usan los estilos para convertir el menú lateral en cajón.
const QUERY = '(max-width: 859px)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export function useIsMobile() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches)
}

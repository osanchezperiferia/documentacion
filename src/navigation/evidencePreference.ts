// Interruptor "Ver evidencias": apagado por defecto. Se recuerda en localStorage; si no se puede leer, apagado.
export const EVIDENCE_STORAGE_KEY = 'docviewer-evidencias'

type Store = Pick<Storage, 'getItem' | 'setItem'>

function defaultStore(): Store | undefined {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

export function readShowEvidence(store: Store | undefined = defaultStore()): boolean {
  try {
    return store?.getItem(EVIDENCE_STORAGE_KEY) === 'ver'
  } catch {
    return false
  }
}

export function saveShowEvidence(show: boolean, store: Store | undefined = defaultStore()) {
  try {
    store?.setItem(EVIDENCE_STORAGE_KEY, show ? 'ver' : 'ocultar')
  } catch {
    // Sin almacenamiento solo se pierde la elección al recargar.
  }
}

/** Valor de <html data-evidencias>: MarkdownPage.module.css oculta las evidencias con "ocultas". */
export function evidenceAttribute(show: boolean) {
  return show ? 'visibles' : 'ocultas'
}

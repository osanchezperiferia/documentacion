// Botón "← Volver": al seguir un enlace del Markdown a otra página del visor, la entrada nueva del historial lleva en su
// estado la página y la sección de origen. Volver es ir atrás en el historial, donde useRouteScroll restaura la altura.
// Navegar desde el menú, el buscador o cualquier otro enlace crea una entrada sin ese estado: el botón desaparece.

export interface BackOrigin {
  /** Ruta de la página de origen, por si no hay historial al que volver. */
  path: string
  /** Título de la página de origen. */
  page: string
  /** Título del encabezado bajo el que estaba el enlace; sin definir si estaba antes del primero. */
  section?: string
}

/** Estado del historial con el que llega una página abierta desde un enlace del Markdown. */
export interface BackState {
  volver: BackOrigin
}

export function backState(path: string, page: string): BackState {
  return { volver: { path, page } }
}

/** El origen guardado en el estado de la entrada actual, si es válido. */
export function backOriginOf(state: unknown): BackOrigin | null {
  const origin = (state as Partial<BackState> | null | undefined)?.volver
  if (!origin || typeof origin.path !== 'string' || typeof origin.page !== 'string' || !origin.path.startsWith('/')) return null
  const section = typeof origin.section === 'string' && origin.section.trim() ? origin.section.trim() : undefined
  return { path: origin.path, page: origin.page, section }
}

/** Texto del botón: "← Volver a <página> · <sección>" o, sin sección, "← Volver a <página>". */
export function backText(origin: BackOrigin) {
  return `← Volver a ${origin.page}${origin.section ? ` · ${origin.section}` : ''}`
}

export function backAriaLabel(origin: BackOrigin) {
  return `Volver a ${origin.page}${origin.section ? `, sección ${origin.section}` : ''}`
}

/**
 * Sección del enlace: el encabezado (h2 a h4) más cercano que está antes y cuyo título no se repite en la página.
 * Así, en el diccionario de datos, un enlace bajo "Atributos" (uno por tabla) vuelve a "Tabla de sucursales".
 */
export function sectionOf(headings: { level: number; title: string; before: boolean }[]): string | undefined {
  const count = new Map<string, number>()
  for (const { title } of headings) count.set(title, (count.get(title) ?? 0) + 1)
  const open: { level: number; title: string }[] = []
  for (const heading of headings) {
    if (!heading.before) break
    while (open.length && open[open.length - 1].level >= heading.level) open.pop()
    open.push(heading)
  }
  return open.reverse().find(({ title }) => title && count.get(title) === 1)?.title
}

/** sectionOf con los encabezados del documento, a partir del enlace pulsado. */
export function sectionBefore(link: Element, root: ParentNode): string | undefined {
  return sectionOf([...root.querySelectorAll('h2, h3, h4')].map((heading) => ({
    level: Number(heading.tagName[1]),
    title: heading.textContent?.trim() ?? '',
    before: Boolean(heading.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING),
  })))
}

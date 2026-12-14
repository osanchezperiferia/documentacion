import type { IconName } from '../components/Icon/Icon'

export interface Heading {
  title: string
  anchor: string
  level: number
}

export interface Asset {
  url: string
  width?: number
  height?: number
}

/** Lo que se descarga al visitar una página. */
export interface PageContent {
  markdown: string
  headings: Heading[]
  /** Imágenes y adjuntos usados, por su ruta dentro del proyecto. */
  assets: Record<string, Asset>
}

/** Datos disponibles desde la carga inicial, sin el texto de la página. */
export interface Page {
  path: string
  source: string
  title: string
  summary?: string
  tags: string[]
  order?: number
  /** Carpeta del archivo .md; vacía en la raíz. */
  folder: string
  /** Muestra el botón de la colección de Postman bajo el título (manifest: "postman": true). */
  postman: boolean
  load: () => Promise<{ default: PageContent }>
}

/** Secciones de cada página, por `<proyecto>/<ruta>`. */
export type SearchData = Record<string, (Heading & { text: string })[]>

export type PendingKind = 'validar' | 'desarrollo'

export interface PendingItem {
  kind: PendingKind
  text: string
  /** Id del encabezado de la sección; vacío si el aviso va antes del primero. */
  anchor: string
  section: string
}

/** Avisos pendientes de cada página, por `<proyecto>/<ruta>`; las páginas sin avisos no aparecen. */
export type PendingData = Record<string, PendingItem[]>

export interface Section {
  folder: string
  label: string
}

export interface Project {
  id: string
  name: string
  description: string
  group: string
  order: number
  repo?: string
  version?: string
  icon: IconName
  /** Letras del distintivo (manifest.badge o las iniciales del nombre). */
  badge: string
  tags: string[]
  /** Proyecto por el que se recomienda empezar; como mucho uno. */
  start: boolean
  /** Ficha del proyecto: todos opcionales. updated es una fecha AAAA-MM-DD. */
  branch?: string
  commit?: string
  updated?: string
  status?: string
  /** Tiene su PDF publicado en public/pdf/<id>.pdf (npm run pdf). */
  pdf: boolean
  /** URL de la colección de Postman (content/<id>/api/<id>.postman_collection.json), si el proyecto la tiene. */
  postman?: string
  /** Cuántos avisos pendientes tiene, por tipo. */
  pending: Record<PendingKind, number>
  /** En orden de lectura; no incluye secciones vacías. */
  sections: Section[]
  pages: Page[]
}

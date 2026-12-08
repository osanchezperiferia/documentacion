import { pageUrl } from './registry'
import type { Page, PendingData, PendingItem, PendingKind, Project } from './types'

export interface PendingEntry {
  key: string
  page: Page
  item: PendingItem
  /** Página y sección del aviso. */
  url: string
}

export interface PendingGroup {
  kind: PendingKind
  total: number
  projects: { project: Project, entries: PendingEntry[] }[]
}

/** Agrupa los avisos por tipo y proyecto, en el orden del catálogo y de lectura. Con filter, solo ese proyecto. */
export function groupPending(projects: Project[], data: PendingData, filter: string | null): PendingGroup[] {
  return (['desarrollo', 'validar'] as const).map((kind) => {
    const groups = projects.filter((project) => !filter || project.id === filter).map((project) => ({
      project,
      entries: project.pages.flatMap((page) => (data[`${project.id}/${page.path}`] ?? [])
        .map((item, position) => ({ item, position }))
        .filter(({ item }) => item.kind === kind)
        .map(({ item, position }) => ({ key: `${page.path}#${position}`, page, item, url: `${pageUrl(project, page)}${item.anchor ? `#${item.anchor}` : ''}` }))),
    })).filter((group) => group.entries.length > 0)
    return { kind, total: groups.reduce((total, group) => total + group.entries.length, 0), projects: groups }
  })
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../../components/Icon/Icon'
import { ProjectBadge } from '../../components/ProjectBadge/ProjectBadge'
import { APP_NAME } from '../../data/constants'
import { groupPending } from '../../domain/pending'
import { loadPendingData } from '../../domain/pendingData'
import { pendingTotals, projects } from '../../domain/registry'
import type { PendingData, PendingKind } from '../../domain/types'
import styles from './PendingPage.module.css'

const KINDS: { kind: PendingKind, title: string, description: string }[] = [
  { kind: 'desarrollo', title: 'En desarrollo', description: 'Partes que el equipo aún no ha terminado. La página describe el código tal como está hoy y cambiará cuando el desarrollo se complete.' },
  { kind: 'validar', title: 'Por validar', description: 'Datos que hay que confirmar antes de darlos por buenos.' },
]

const totals = pendingTotals()
const withPending = projects.filter((project) => project.pending.validar + project.pending.desarrollo > 0)

export function PendingPage() {
  const [data, setData] = useState<PendingData>()
  const [failed, setFailed] = useState(false)
  const [filter, setFilter] = useState<string | null>(null)

  useEffect(() => {
    document.title = `Pendientes — ${APP_NAME}`
    let active = true
    loadPendingData().then((result) => {
      if (active) setData(result)
    }).catch(() => {
      if (active) setFailed(true)
    })
    return () => {
      active = false
    }
  }, [])

  const groups = data && groupPending(projects, data, filter)

  return (
    <div className={styles.panel}>
      <nav aria-label="Migas de pan" className={styles.breadcrumbs}>
        <Link to="/">Catálogo</Link><span aria-hidden="true">›</span><span aria-current="page">Pendientes</span>
      </nav>
      <header className={styles.hero}>
        <span className={styles.kicker}>Seguimiento</span>
        <h1 tabIndex={-1}>Pendientes de la documentación</h1>
        <p>
          Los avisos <strong>Por validar.</strong> y <strong>En desarrollo.</strong> de todos los proyectos, en una sola lista. Cada uno lleva a la sección exacta de su página.
          La lista se arma sola: al añadir o quitar un aviso en un <code>.md</code>, cambia aquí.
        </p>
      </header>
      {withPending.length > 1 && (
        <div className={styles.filters} role="group" aria-label="Filtrar por proyecto">
          <button type="button" className={styles.filter} aria-pressed={filter === null} onClick={() => setFilter(null)}>
            {filter === null && <Icon name="check" size={14} />}Todos · {totals.validar + totals.desarrollo}
          </button>
          {withPending.map((project) => (
            <button key={project.id} type="button" className={styles.filter} aria-pressed={filter === project.id} onClick={() => setFilter(project.id)}>
              {filter === project.id && <Icon name="check" size={14} />}{project.name} · {project.pending.validar + project.pending.desarrollo}
            </button>
          ))}
        </div>
      )}
      {failed ? (
        <p className={styles.empty} role="alert">No se pudo cargar la lista. Recarga la página para intentarlo de nuevo.</p>
      ) : !groups ? (
        // data-loading indica al gestor de scroll y foco que espere al contenido.
        <p className={styles.empty} role="status" data-loading>Cargando…</p>
      ) : groups.every((group) => group.projects.length === 0) ? (
        <p className={styles.empty}>No hay pendientes. Cuando una página tenga un aviso <strong>Por validar.</strong> o <strong>En desarrollo.</strong>, aparecerá aquí.</p>
      ) : KINDS.map(({ kind, title, description }) => {
        const group = groups.find((item) => item.kind === kind)
        if (!group?.projects.length) return null
        return (
          <section key={kind} className={styles.section} aria-labelledby={`pendientes-${kind}`}>
            <h2 id={`pendientes-${kind}`}>{title} <span className={styles.count}>· {group.total}</span></h2>
            <p className={styles.description}>{description}</p>
            {group.projects.map(({ project, entries }) => (
              <div key={project.id} className={styles.project}>
                <h3><ProjectBadge project={project} size="small" />{project.name} <span className={styles.count}>· {entries.length}</span></h3>
                <ul className={styles.list}>
                  {entries.map((entry) => (
                    <li key={entry.key} className={kind === 'validar' ? `${styles.item} ${styles.itemWarning}` : styles.item}>
                      <Link to={entry.url} className={styles.where}>
                        {entry.page.title}{entry.item.section && <> <span aria-hidden="true">›</span> {entry.item.section}</>}
                      </Link>
                      <p>{entry.item.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )
      })}
    </div>
  )
}

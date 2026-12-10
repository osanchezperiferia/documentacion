import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../../components/Icon/Icon'
import { ProjectBadge } from '../../components/ProjectBadge/ProjectBadge'
import { APP_NAME, GROUP_SUBTITLES } from '../../data/constants'
import { formatDate, projects } from '../../domain/registry'
import styles from './CatalogPage.module.css'

const plural = (count: number, singular: string, many: string) => `${count} ${count === 1 ? singular : many}`

export function CatalogPage() {
  const [group, setGroup] = useState<string | null>(null)
  const groups = [...new Set(projects.map((project) => project.group))]
  const visibleGroups = group ? groups.filter((item) => item === group) : groups
  const start = projects.find((project) => project.start)

  useEffect(() => {
    document.title = `Catálogo — ${APP_NAME}`
  }, [])

  return (
    <div className={styles.panel}>
      <header className={styles.welcome}>
        <span className={styles.kicker}>Documentación técnica</span>
        <h1>Toda la documentación, en <span className={styles.highlight}>un solo lugar</span>.</h1>
        <span className={styles.dots} aria-hidden="true"><span /><span /><span /><span /></span>
        <p className={styles.lead}>
          Elige un proyecto en el menú o en las tarjetas para ver su arquitectura, guías y referencias. Cada microservicio tiene su propia documentación, con el mismo orden.
          {start && <> Si es tu primera vez, empieza por <Link to={`/${start.id}`}>{start.name}</Link>.</>}
        </p>
        {/* Ayuda para quien mantiene el visor: solo con npm run dev, no en la versión publicada. */}
        {import.meta.env.DEV && (
          <p className={styles.devNote}>
            Para agregar un proyecto, copia <code>content/_plantilla/</code> como <code>content/&lt;id&gt;/</code> y cambia su <code>manifest.json</code>. Con <code>npm run dev</code>, el visor se actualiza solo al guardar un <code>.md</code>.
          </p>
        )}
      </header>
      {groups.length > 1 && (
        <div className={styles.filters} role="group" aria-label="Filtrar por grupo">
          <button type="button" className={styles.filter} aria-pressed={group === null} onClick={() => setGroup(null)}>{group === null && <Icon name="check" size={14} />}Todos</button>
          {groups.map((item) => (
            <button key={item} type="button" className={styles.filter} aria-pressed={group === item} onClick={() => setGroup(item)}>{group === item && <Icon name="check" size={14} />}{item}</button>
          ))}
        </div>
      )}
      {visibleGroups.length ? visibleGroups.map((item) => (
        <section className={styles.section} key={item}>
          <div className={styles.sectionHeading}>
            <h2>{item}</h2>
            {GROUP_SUBTITLES.has(item) && <p>{GROUP_SUBTITLES.get(item)}</p>}
          </div>
          <div className={styles.cards}>
            {projects.filter((project) => project.group === item).map((project) => (
              <Link key={project.id} to={`/${project.id}`} className={styles.card}>
                <span className={styles.cardHead}>
                  <ProjectBadge project={project} size="large" />
                  <span className={styles.cardTitle}>
                    <span className={styles.name}>{project.name}</span>
                    <span className={styles.meta}>
                      {plural(project.pages.length, 'página', 'páginas')}
                      {project.updated && <> · actualizado el {formatDate(project.updated)}</>}
                    </span>
                  </span>
                </span>
                <span className={styles.description}>{project.description}</span>
                {(project.tags.length > 0 || project.version) && (
                  <span className={styles.chips}>
                    {project.tags.map((tag, position) => <span key={position} className={styles.chip}>{tag}</span>)}
                    {project.version && <span className={styles.neutralChip}>{project.version}</span>}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )) : <p className={styles.empty}>{projects.length ? 'No hay proyectos en este grupo. Elige otro filtro o muestra todos.' : 'Todavía no hay proyectos. Crea una carpeta content/<id>/ con su manifest.json para empezar.'}</p>}
    </div>
  )
}

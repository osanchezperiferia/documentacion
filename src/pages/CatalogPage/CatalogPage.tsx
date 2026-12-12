import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../../components/Icon/Icon'
import { ProjectBadge } from '../../components/ProjectBadge/ProjectBadge'
import { APP_NAME, GROUP_SUBTITLES } from '../../data/constants'
import { projects } from '../../domain/registry'
import type { Project } from '../../domain/types'
import styles from './CatalogPage.module.css'

const plural = (count: number, singular: string, many: string) => `${count} ${count === 1 ? singular : many}`

/** "41 páginas · develop 902170f8 (2026-12-10)": lo que la ficha no defina se omite. */
function projectMeta({ pages, branch, commit, updated }: Project) {
  const code = [branch, commit?.slice(0, 8), updated && `(${updated})`].filter(Boolean).join(' ')
  return [plural(pages.length, 'página', 'páginas'), code].filter(Boolean).join(' · ')
}

export function CatalogPage() {
  const [group, setGroup] = useState<string | null>(null)
  const groups = [...new Set(projects.map((project) => project.group))]
  const visibleGroups = group ? groups.filter((item) => item === group) : groups

  useEffect(() => {
    document.title = APP_NAME
  }, [])

  return (
    <div className={styles.panel}>
      <header className={styles.welcome}>
        <span className={styles.kicker}>Documentación técnica</span>
        <h1>Backend del portal de <span className={styles.highlight}>comercios</span></h1>
        <span className={styles.dots} aria-hidden="true"><span /><span /><span /><span /></span>
        <p className={styles.lead}>
          Documentación del código de la rama <code>develop</code> de cada microservicio: cómo levantarlo en local, su arquitectura, su API, sus procesos y su configuración.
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
                    <span className={styles.meta}>{projectMeta(project)}</span>
                  </span>
                </span>
                <span className={styles.description}>{project.description}</span>
              </Link>
            ))}
          </div>
        </section>
      )) : <p className={styles.empty}>{projects.length ? 'No hay proyectos en este grupo. Elige otro filtro o muestra todos.' : 'Todavía no hay proyectos. Crea una carpeta content/<id>/ con su manifest.json para empezar.'}</p>}
    </div>
  )
}

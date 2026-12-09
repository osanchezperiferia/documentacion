import { lazy, Suspense, useEffect } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Icon } from '../../components/Icon/Icon'
import { PageLoading } from '../../components/MarkdownPage/PageLoading'
import { APP_NAME } from '../../data/constants'
import { usePageContent } from '../../domain/pageContent'
import { formatDate, pageNumber, pageUrl, projects, sectionGroups, sectionPages } from '../../domain/registry'
import type { Project, Section } from '../../domain/types'
import { NotFoundPage } from '../NotFoundPage/NotFoundPage'
import styles from './ProjectPage.module.css'

// El motor de Markdown se descarga al abrir la primera página, no en la carga inicial.
// React.lazy recuerda un fallo para siempre: si la descarga falla, se crean componentes nuevos
// para que "Reintentar" vuelva a pedirla.
function createMarkdownComponents() {
  let request: Promise<typeof import('../../components/MarkdownPage/MarkdownPage')> | undefined
  const load = () => {
    request ??= import('../../components/MarkdownPage/MarkdownPage').catch((error: unknown) => {
      markdown = createMarkdownComponents()
      throw error
    })
    return request
  }
  return {
    MarkdownPage: lazy(() => load().then((module) => ({ default: module.MarkdownPage }))),
    MarkdownView: lazy(() => load().then((module) => ({ default: module.MarkdownView }))),
  }
}

let markdown = createMarkdownComponents()

/** id del título de una sección de la portada, para nombrar su región. */
const sectionId = (folder: string) => `seccion-${folder.replace(/\//g, '-') || 'raiz'}`

export function ProjectPage() {
  const { proyecto, '*': splat } = useParams()
  const path = splat?.replace(/\/+$/, '')
  const project = projects.find((item) => item.id === proyecto)
  const page = project?.pages.find((item) => item.path === (path ?? ''))
  const title = page && page.path ? `${page.title} — ${project?.name} — ${APP_NAME}` : `${project?.name} — ${APP_NAME}`

  const { content, error } = usePageContent(page)
  const { MarkdownPage, MarkdownView } = markdown

  useEffect(() => {
    if (project && (page || !path)) document.title = title
  }, [project, page, path, title])

  if (!project || (path && !page)) return <NotFoundPage />
  // Lo recoge el ErrorBoundary de la ruta.
  if (error) throw error
  if (page?.path) return <Suspense fallback={<PageLoading />}><MarkdownPage project={project} page={page} content={content} /></Suspense>

  const index = project.pages.find((item) => !item.path)
  // Ficha: solo los datos que el manifest define, en este orden.
  const facts: [string, ReactNode][] = ([
    ['Repositorio', project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer">{project.repo.replace(/^https?:\/\//, '')} <Icon name="external" size={14} /><span className={styles.visuallyHidden}> (se abre en otra pestaña)</span></a>],
    ['Rama', project.branch && <code>{project.branch}</code>],
    ['Commit', project.commit && <code>{project.commit}</code>],
    ['Actualizado', project.updated && <time dateTime={project.updated}>{formatDate(project.updated)}</time>],
    ['Estado', project.status],
  ] satisfies [string, ReactNode][]).filter(([, value]) => Boolean(value))

  return (
    <div className={styles.panel}>
      <nav aria-label="Migas de pan" className={styles.breadcrumbs}>
        <Link to="/">Catálogo</Link><span aria-hidden="true">›</span><span aria-current="page">{project.name}</span>
      </nav>
      <header className={styles.hero}>
        <span className={styles.kicker}>{project.group}</span>
        <h1>{project.name}</h1>
        <p>{project.description}</p>
        {(project.tags.length > 0 || project.version) && (
          <div className={styles.chips}>
            {project.tags.map((tag) => <span key={tag} className={styles.chip}>{tag}</span>)}
            {project.version && <span className={styles.neutralChip}>{project.version}</span>}
          </div>
        )}
        {facts.length > 0 && (
          <dl className={styles.facts} aria-label="Ficha del proyecto">
            {facts.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
          </dl>
        )}
      </header>
      {index && <div className={styles.intro}><Suspense fallback={<PageLoading />}><MarkdownView project={project} page={index} content={content} /></Suspense></div>}
      {project.sections.length ? (
        <div className={styles.sections}>
          {/* Cada sección de primer nivel es un título; las que están dentro (api/sucursales) van como subtítulo bajo ella. */}
          {sectionGroups(project).map(({ section, children }) => (
            <section key={section.folder} className={styles.section} aria-labelledby={sectionId(section.folder)}>
              <h2 id={sectionId(section.folder)}>{section.label}</h2>
              <PageCards project={project} section={section} />
              {children.map((child) => (
                <section key={child.folder} className={styles.subsection} aria-labelledby={sectionId(child.folder)}>
                  <h3 id={sectionId(child.folder)}>{child.label}</h3>
                  <PageCards project={project} section={child} />
                </section>
              ))}
            </section>
          ))}
        </div>
      ) : !index && <p className={styles.empty}>Este proyecto aún no tiene páginas visibles.</p>}
    </div>
  )
}

/** Una tarjeta por página de la sección: número, título y resumen. */
function PageCards({ project, section }: { project: Project; section: Section }) {
  const pages = sectionPages(project, section.folder)
  if (!pages.length) return null
  return (
    <ul className={styles.cards}>
      {pages.map((item) => (
        <li key={item.path}>
          <Link to={pageUrl(project, item)} className={styles.card}>
            <span className={styles.cardTitle}>
              <span className={styles.number} aria-hidden="true">{pageNumber(project, item)}</span>
              {item.title}
            </span>
            {item.summary && <span className={styles.cardSummary}>{item.summary}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}

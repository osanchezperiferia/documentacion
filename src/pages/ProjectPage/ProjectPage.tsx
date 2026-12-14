import { Suspense, useEffect } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Icon } from '../../components/Icon/Icon'
import { lazyMarkdown } from '../../components/MarkdownPage/lazyMarkdown'
import { PageLoading } from '../../components/MarkdownPage/PageLoading'
import { APP_NAME } from '../../data/constants'
import { usePageContent } from '../../domain/pageContent'
import { formatDate, pageUrl, projects, sectionEntry, sectionGroups, sectionPageCount } from '../../domain/registry'
import { NotFoundPage } from '../NotFoundPage/NotFoundPage'
import styles from './ProjectPage.module.css'

export function ProjectPage() {
  const { proyecto, '*': splat } = useParams()
  const path = splat?.replace(/\/+$/, '')
  const project = projects.find((item) => item.id === proyecto)
  const page = project?.pages.find((item) => item.path === (path ?? ''))
  const title = page && page.path ? `${page.title} — ${project?.name} — ${APP_NAME}` : `${project?.name} — ${APP_NAME}`

  const { content, error } = usePageContent(page)
  const { MarkdownPage, MarkdownView } = lazyMarkdown()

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
        {project.postman && (
          <div className={styles.postman}>
            <a
              className={styles.downloadButton}
              href={project.postman}
              download={`${project.id}.postman_collection.json`}
              aria-label={`Descargar colección de Postman de ${project.name}`}
            >
              <Icon name="download" size={18} />
              <span>Descargar colección de Postman</span>
            </a>
            <p>Para probar la API en Postman. Antes de enviar, cambia la variable baseUrl.</p>
          </div>
        )}
      </header>
      {index && <div className={styles.intro}><Suspense fallback={<PageLoading />}><MarkdownView project={project} page={index} content={content} /></Suspense></div>}
      {project.sections.length ? (
        <section className={styles.section} aria-labelledby="contenido">
          <h2 id="contenido">Contenido</h2>
          {/* Una tarjeta por sección de primer nivel; lleva a su primera página (la Visión general de la API). */}
          <ul className={styles.cards}>
            {sectionGroups(project).map(({ section }, position) => {
              const entry = sectionEntry(project, section)
              if (!entry) return null
              const count = sectionPageCount(project, section)
              return (
                <li key={section.folder}>
                  <Link to={pageUrl(project, entry)} className={styles.card}>
                    <span className={styles.cardTitle}>
                      <span className={styles.cardNumber} aria-hidden="true">{position + 1}</span>
                      {section.label}
                    </span>
                    {entry.summary && <span className={styles.cardSummary}>{entry.summary}</span>}
                    <span className={styles.cardMeta}>
                      {count} {count === 1 ? 'página' : 'páginas'}
                      <span className={styles.cardGo} aria-hidden="true">Ver <Icon name="arrow-right" size={14} /></span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ) : !index && <p className={styles.empty}>Este proyecto aún no tiene páginas visibles.</p>}
    </div>
  )
}

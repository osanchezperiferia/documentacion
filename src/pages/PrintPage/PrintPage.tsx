import { Fragment, Suspense, useEffect } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Icon } from '../../components/Icon/Icon'
import { lazyMarkdown } from '../../components/MarkdownPage/lazyMarkdown'
import { PageLoading } from '../../components/MarkdownPage/PageLoading'
import { PrintButton } from '../../components/PrintButton/PrintButton'
import { APP_NAME } from '../../data/constants'
import { usePageContent } from '../../domain/pageContent'
import { formatDate, menuPages, pageNumber, projects, sectionGroups, sectionIndex, sectionPages, sectionTrail } from '../../domain/registry'
import type { Page, Project, Section } from '../../domain/types'
import { NotFoundPage } from '../NotFoundPage/NotFoundPage'
import styles from './PrintPage.module.css'

/**
 * "Imprimir todo": portada, índice y todas las páginas del proyecto en el orden del menú, cada una
 * desde una hoja nueva. Las páginas ocultas no se publican, así que tampoco aparecen aquí.
 */
export function PrintPage() {
  const { proyecto } = useParams()
  const project = projects.find((item) => item.id === proyecto)

  useEffect(() => {
    if (project) document.title = `${project.name} — Documentación completa — ${APP_NAME}`
  }, [project])

  if (!project) return <NotFoundPage />

  const pages = menuPages(project)
  const anchor = (page: Page) => `pagina-${pages.indexOf(page) + 1}`
  // Portada: los datos del manifest que estén definidos, en este orden.
  const facts = ([
    ['Versión', project.version],
    ['Rama', project.branch && <code>{project.branch}</code>],
    ['Commit', project.commit && <code>{project.commit}</code>],
    ['Actualizado', project.updated && <time dateTime={project.updated}>{formatDate(project.updated)}</time>],
  ] satisfies [string, ReactNode][]).filter(([, value]) => Boolean(value))

  return (
    <div className={styles.document}>
      <div className={styles.toolbar}>
        <Link to={`/${project.id}`} className={styles.back}><Icon name="arrow-left" size={16} />Volver a {project.name}</Link>
        <p>Toda la documentación en una sola página. Usa el botón y elige <strong>Guardar como PDF</strong> como destino.</p>
        <PrintButton label="Imprimir o guardar PDF" ariaLabel={`Imprimir o guardar PDF de toda la documentación de ${project.name}`} />
      </div>

      <header className={styles.cover}>
        <span className={styles.kicker}>{project.group}</span>
        <h1>{project.name}</h1>
        <p className={styles.description}>{project.description}</p>
        {facts.length > 0 && (
          <dl className={styles.facts} aria-label="Ficha del proyecto">
            {facts.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
          </dl>
        )}
      </header>

      <nav className={styles.toc} aria-labelledby="indice">
        <h2 id="indice">Índice</h2>
        <ol className={styles.tocList}>
          {pages.filter((page) => !page.path).map((page) => <TocItem key={page.source} project={project} page={page} href={anchor(page)} />)}
          {sectionGroups(project).map(({ section, children }) => (
            <li key={section.folder} className={styles.tocSection}>
              <span className={styles.tocLabel}>{section.label}</span>
              <ol className={styles.tocList}>
                {sectionPages(project, section.folder).map((page) => <TocItem key={page.source} project={project} page={page} href={anchor(page)} />)}
                {children.map((child) => <TocChild key={child.folder} project={project} section={child} anchor={anchor} />)}
              </ol>
            </li>
          ))}
        </ol>
      </nav>

      {pages.map((page) => <PrintedPage key={page.source} project={project} page={page} id={anchor(page)} />)}
    </div>
  )
}

function TocItem({ project, page, href }: { project: Project; page: Page; href: string }) {
  const number = pageNumber(project, page)
  return (
    <li>
      <a href={`#${href}`}>
        {number && <span className={styles.number}>{number}</span>}
        {page.path ? page.title : 'Inicio'}
      </a>
    </li>
  )
}

/** Sección interna (api/sucursales): su index.md da el título y las demás páginas van debajo. */
function TocChild({ project, section, anchor }: { project: Project; section: Section; anchor: (page: Page) => string }) {
  const home = sectionIndex(project, section)
  const rest = sectionPages(project, section.folder).filter((page) => page !== home)
  return (
    <Fragment>
      {home ? <TocItem project={project} page={home} href={anchor(home)} /> : <li className={styles.tocLabel}>{section.label}</li>}
      {rest.length > 0 && (
        <li className={styles.tocNested}>
          <ol className={styles.tocList}>
            {rest.map((page) => <TocItem key={page.source} project={project} page={page} href={anchor(page)} />)}
          </ol>
        </li>
      )}
    </Fragment>
  )
}

/** Una página del proyecto, empezando en hoja nueva; el Markdown y los diagramas son los de la página normal. */
function PrintedPage({ project, page, id }: { project: Project; page: Page; id: string }) {
  const { content, error } = usePageContent(page)
  const { MarkdownView } = lazyMarkdown()
  const number = pageNumber(project, page)
  const trail = page.path ? sectionTrail(project, page.folder) : []
  const section = trail[trail.length - 1]?.label

  return (
    <section className={styles.page} aria-labelledby={id}>
      <header className={styles.pageHeading}>
        <span className={styles.kicker}>{section ?? project.name}</span>
        <h2 id={id}>{number && <span className={styles.number}>{number}</span>}{page.path ? page.title : 'Inicio'}</h2>
        {page.summary && <p className={styles.summary}>{page.summary}</p>}
      </header>
      {error
        ? <p className={styles.error} role="alert">No se pudo cargar esta página. Recarga para volver a intentarlo.</p>
        : <Suspense fallback={<PageLoading />}><MarkdownView project={project} page={page} content={content} /></Suspense>}
    </section>
  )
}

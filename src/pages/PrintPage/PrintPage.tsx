import { Fragment, Suspense, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Icon } from '../../components/Icon/Icon'
import { lazyMarkdown } from '../../components/MarkdownPage/lazyMarkdown'
import { PageLoading } from '../../components/MarkdownPage/PageLoading'
import { usePageContent } from '../../domain/pageContent'
import { formatDate, menuPages, pageNumber, pdfTitle, printFooter, projects, sectionGroups, sectionIndex, sectionPages, sectionTrail } from '../../domain/registry'
import type { Page, Project, Section } from '../../domain/types'
import { useTheme } from '../../theme/ThemeContext'
import { NotFoundPage } from '../NotFoundPage/NotFoundPage'
import { whenPrintReady } from './printReady'
import styles from './PrintPage.module.css'

interface Props {
  /** Abre el diálogo de impresión al terminar. Sin él (/imprimir/sin-dialogo) solo marca <html data-listo="1"> para `npm run pdf`. */
  dialog: boolean
}

/**
 * Vista de impresión del proyecto: portada, índice y todas las páginas en el orden del menú, cada una
 * desde una hoja nueva, en A4 horizontal y con el tema claro. Las páginas ocultas no se publican, así
 * que tampoco aparecen aquí.
 */
export function PrintPage({ dialog }: Props) {
  const { proyecto } = useParams()
  const project = projects.find((item) => item.id === proyecto)
  return project ? <PrintDocument key={project.id} project={project} dialog={dialog} /> : <NotFoundPage />
}

/** Para el CSS de @page: sin comillas ni barras que cierren la cadena. */
function cssString(text: string) {
  return `"${text.replace(/["\\\n]/g, ' ')}"`
}

function PrintDocument({ project, dialog }: { project: Project; dialog: boolean }) {
  const { theme, forceTheme } = useTheme()
  const root = useRef<HTMLDivElement>(null)
  const printed = useRef(false)
  const [ready, setReady] = useState(false)
  // Las páginas se dibujan cuando ya rige el tema claro: así los diagramas no se dibujan dos veces.
  const light = theme === 'light'

  // Tema claro, título (Chrome lo usa como nombre del PDF) y hoja con su pie; al salir, todo vuelve a como estaba.
  useEffect(() => {
    forceTheme('light')
    const previousTitle = document.title
    document.title = pdfTitle(project)
    const style = document.createElement('style')
    style.dataset.print = project.id
    style.textContent = `
      @page {
        @bottom-left { content: ${cssString(printFooter(project))}; font: 8pt var(--font-sans); color: var(--color-text-muted); }
        @bottom-right { content: "Página " counter(page) " de " counter(pages); font: 8pt var(--font-sans); color: var(--color-text-muted); }
      }
      @page :first {
        @bottom-left { content: none; }
        @bottom-right { content: none; }
      }`
    document.head.appendChild(style)
    return () => {
      forceTheme(null)
      document.title = previousTitle
      style.remove()
      delete document.documentElement.dataset.listo
    }
  }, [project, forceTheme])

  // Listo: todo descargado, todos los diagramas dibujados y las fuentes cargadas.
  useEffect(() => {
    const element = root.current
    if (!light || !element) return
    let current = true
    void whenPrintReady(element).then(() => {
      if (!current) return
      setReady(true)
      document.documentElement.dataset.listo = '1'
      if (dialog && !printed.current) {
        printed.current = true
        window.print()
      }
    })
    return () => { current = false }
  }, [light, dialog])

  const pages = menuPages(project)
  const anchor = (page: Page) => `pagina-${pages.indexOf(page) + 1}`
  // Portada: los datos del manifest que estén definidos, en este orden.
  const facts = ([
    ['Grupo', project.group],
    ['Versión', project.version],
    ['Rama', project.branch && <code>{project.branch}</code>],
    ['Commit', project.commit && <code>{project.commit}</code>],
    ['Actualizado', project.updated && <time dateTime={project.updated}>{formatDate(project.updated)}</time>],
    ['Estado', project.status],
  ] satisfies [string, ReactNode][]).filter(([, value]) => Boolean(value))

  return (
    <div className={styles.document} ref={root}>
      <div className={styles.toolbar}>
        <Link to={`/${project.id}`} className={styles.back}><Icon name="arrow-left" size={16} />Volver a {project.name}</Link>
        <p role="status">
          {ready
            ? <>Listo. En el diálogo elige <strong>Guardar como PDF</strong>; la hoja ya va en A4 horizontal.</>
            : 'Preparando el documento: descargando las páginas y dibujando los diagramas…'}
        </p>
        <button type="button" className={styles.printButton} disabled={!ready} onClick={() => window.print()}>
          <Icon name="download" size={16} />
          Descargar PDF
        </button>
      </div>

      <header className={styles.cover}>
        <span className={styles.kicker}>Documentación técnica</span>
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

      {light && pages.map((page) => <PrintedPage key={page.source} project={project} page={page} id={anchor(page)} />)}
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

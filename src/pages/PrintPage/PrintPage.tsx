import { Fragment, Suspense, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { lazyMarkdown } from '../../components/MarkdownPage/lazyMarkdown'
import { PageLoading } from '../../components/MarkdownPage/PageLoading'
import { usePageContent } from '../../domain/pageContent'
import { formatDate, menuPages, pdfTitle, printFooter, printNumbers, sectionGroups, sectionIndex, sectionPages, sectionTrail, startsSheet } from '../../domain/registry'
import type { Page, Project, Section } from '../../domain/types'
import { useTheme } from '../../theme/ThemeContext'
import { NotFoundPage } from '../NotFoundPage/NotFoundPage'
import { whenPrintReady } from './printReady'
import './printFonts.css'
import styles from './PrintPage.module.css'

/** Ruta de impresión de un proyecto que no existe: App solo la deja llegar aquí en ese caso. */
export function PrintPage() {
  return <NotFoundPage />
}

/** Para el CSS de @page: sin comillas ni barras que cierren la cadena. */
function cssString(text: string) {
  return `"${text.replace(/["\\\n]/g, ' ')}"`
}

/**
 * Documento del PDF del proyecto, solo en /:proyecto/imprimir/sin-dialogo (npm run pdf): portada, índice y
 * todas las páginas en el orden del menú, en A4 horizontal, con el tema claro y el diseño de impresión del
 * visor del frontend (html[data-print]). Cuando está completo marca <html data-listo="1"> para el script.
 */
export function PrintDocument({ project }: { project: Project }) {
  const { theme, forceTheme } = useTheme()
  const root = useRef<HTMLDivElement>(null)
  // Las páginas se dibujan cuando ya rige el tema claro: así los diagramas no se dibujan dos veces.
  const light = theme === 'light'

  // Tema claro, paleta del PDF, título y pie de las hojas. Los demás espacios del borde van vacíos en global.css
  // para que el navegador no ponga los suyos; la portada se repite aquí, después del pie, porque Chrome deja que
  // el último @page gane aunque :first sea más específico.
  useEffect(() => {
    forceTheme('light')
    const html = document.documentElement
    html.dataset.print = ''
    const previousTitle = document.title
    document.title = pdfTitle(project)
    const style = document.createElement('style')
    style.dataset.print = project.id
    style.textContent = `
      @page {
        @bottom-left { content: ${cssString(printFooter(project))}; font: 8pt var(--pdf-font-text); color: var(--pdf-slate-500); }
        @bottom-right { content: "Página " counter(page) " de " counter(pages); font: 8pt var(--pdf-font-text); color: var(--pdf-slate-500); }
      }
      @page :first {
        @top-left { content: ""; }
        @top-center { content: ""; }
        @top-right { content: ""; }
        @bottom-left { content: ""; }
        @bottom-center { content: ""; }
        @bottom-right { content: ""; }
      }`
    document.head.appendChild(style)
    return () => {
      forceTheme(null)
      delete html.dataset.print
      document.title = previousTitle
      style.remove()
      delete html.dataset.listo
    }
  }, [project, forceTheme])

  // Listo: todo descargado, todos los diagramas dibujados y las fuentes cargadas.
  useEffect(() => {
    const element = root.current
    if (!light || !element) return
    let current = true
    void whenPrintReady(element).then(() => {
      if (current) document.documentElement.dataset.listo = '1'
    })
    return () => {
      current = false
    }
  }, [light])

  const pages = menuPages(project)
  const numbers = printNumbers(project)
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
  // Sección de primer nivel de cada página, para su número y su rótulo.
  const groups = sectionGroups(project)
  const groupOf = (page: Page) => groups.find(({ section, children }) => page.path && (page.folder === section.folder || children.some((child) => child.folder === page.folder)))?.section

  return (
    <div className={styles.document} ref={root}>
      <header className={styles.cover}>
        <span className={styles.coverKicker}>Documentación técnica</span>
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
          {pages.filter((page) => !page.path).map((page) => <TocItem key={page.source} page={page} number="" href={anchor(page)} />)}
          {groups.filter(({ section }) => numbers.sections.has(section)).map(({ section, children }) => (
            <li key={section.folder} className={styles.tocSection}>
              <span className={styles.tocLabel}><span className={styles.number}>{numbers.sections.get(section)}</span>{section.label}</span>
              <ol className={styles.tocList}>
                {sectionPages(project, section.folder).map((page) => <TocItem key={page.source} page={page} number={numbers.pages.get(page) ?? ''} href={anchor(page)} />)}
                {children.map((child) => <TocChild key={child.folder} project={project} section={child} numbers={numbers.pages} anchor={anchor} />)}
              </ol>
            </li>
          ))}
        </ol>
      </nav>

      {light && pages.map((page, index) => {
        const group = groupOf(page)
        const previousGroup = index > 0 ? groupOf(pages[index - 1]) : undefined
        return (
          <PrintedPage
            key={page.source}
            project={project}
            page={page}
            id={anchor(page)}
            number={numbers.pages.get(page) ?? ''}
            section={group && { number: numbers.sections.get(group) ?? '', label: group.label, first: group !== previousGroup }}
            sheet={startsSheet(page, pages[index - 1])}
          />
        )
      })}
    </div>
  )
}

function TocItem({ page, number, href }: { page: Page; number: string; href: string }) {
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
function TocChild({ project, section, numbers, anchor }: { project: Project; section: Section; numbers: Map<Page, string>; anchor: (page: Page) => string }) {
  const home = sectionIndex(project, section)
  const rest = sectionPages(project, section.folder).filter((page) => page !== home)
  return (
    <Fragment>
      {home ? <TocItem page={home} number={numbers.get(home) ?? ''} href={anchor(home)} /> : <li className={styles.tocLabel}>{section.label}</li>}
      {rest.length > 0 && (
        <li className={styles.tocNested}>
          <ol className={styles.tocList}>
            {rest.map((page) => <TocItem key={page.source} page={page} number={numbers.get(page) ?? ''} href={anchor(page)} />)}
          </ol>
        </li>
      )}
    </Fragment>
  )
}

interface PrintedPageProps {
  project: Project
  page: Page
  id: string
  /** Número de la página en el PDF ("3.2"); vacío en el inicio. */
  number: string
  /** Sección de primer nivel; first en su primera página, que lleva el rótulo grande de la sección. */
  section?: { number: string; label: string; first: boolean }
  sheet: boolean
}

/** Una página del proyecto, en hoja nueva o a continuación (startsSheet); el Markdown y los diagramas son los de la página normal. */
function PrintedPage({ project, page, id, number, section, sheet }: PrintedPageProps) {
  const { content, error } = usePageContent(page)
  const { MarkdownView } = lazyMarkdown()
  const trail = page.path ? sectionTrail(project, page.folder) : []
  const kicker = trail[trail.length - 1]?.label ?? project.name

  return (
    <section className={sheet ? `${styles.page} ${styles.sheet}` : styles.page} aria-labelledby={id}>
      {section?.first && (
        <p className={styles.sectionTitle}>
          <span className={styles.sectionNumber}>{section.number}</span>
          {section.label}
        </p>
      )}
      <header className={styles.pageHeading}>
        {/* En la primera página de la sección el rótulo grande ya dice cuál es. */}
        {!section?.first && <span className={styles.kicker}>{kicker}</span>}
        <h2 id={id}>{number && <span className={styles.number}>{number}</span>}{page.path ? page.title : 'Inicio'}</h2>
        {page.summary && <p className={styles.summary}>{page.summary}</p>}
      </header>
      {error
        ? <p className={styles.error} role="alert">No se pudo cargar esta página. Recarga para volver a intentarlo.</p>
        : <Suspense fallback={<PageLoading />}><MarkdownView project={project} page={page} content={content} print={{ number }} /></Suspense>}
    </section>
  )
}

import { Children, Fragment, isValidElement, useMemo } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/Icon'
import { CodeBlock } from './CodeBlock'
import { codeContent, codeLanguage } from './codeChildren'
import { MermaidBlock } from './MermaidBlock'
import { PageLoading } from './PageLoading'
import { ScrollTable } from './ScrollTable'
import { rehypePrintBlocks, rehypePrintDesign } from './printBlocks'
import type { CodeRole } from './printBlocks'
import { rehypeTaskLabels } from './taskLabels'
import { EVIDENCE } from '../../domain/evidence.mjs'
import { backState, sectionBefore } from '../../navigation/backLink'
import { resolveImage } from '../../domain/paths.mjs'
import { rehypePlugins, remarkPlugins } from '../../domain/markdownTree.mjs'
import { pageUrl, resolveMarkdownLink, sectionIndex, sectionTrail } from '../../domain/registry'
import type { Page, PageContent, Project } from '../../domain/types'
import { PostmanButton } from '../PostmanButton/PostmanButton'
import styles from './MarkdownPage.module.css'

interface Props {
  project: Project
  page: Page
  /** Sin definir mientras se descarga. */
  content?: PageContent
}

interface ViewProps extends Props {
  /** En el documento del PDF: su diseño de impresión. */
  print?: boolean
}

const printBlockClasses = { label: styles.blockLabel, pair: styles.diagramPair, steps: styles.diagramSteps, stacked: styles.diagramStacked }

/** En pantalla y en el PDF: las etiquetas de rol pasan a la barra del código y el paso a paso va en su recuadro. */
const renderPlugins: NonNullable<typeof rehypePlugins> = [
  ...(rehypePlugins ?? []),
  rehypeTaskLabels,
  rehypePrintDesign,
  [rehypePrintBlocks, printBlockClasses],
]

// "Por validar" y "En desarrollo" también se reúnen en la página de pendientes (markdownTree.mjs).
const notices: Record<string, IconName> = { Nota: 'info', Importante: 'flag', Advertencia: 'alert', 'Por validar': 'alert', 'En desarrollo': 'code' }

/** Color de cada aviso; Nota va con el de .notice. En el PDF, Importante y Advertencia se ven como la nota. */
const noticeTones: Record<string, string | undefined> = {
  Importante: styles.noticeImportant,
  Advertencia: styles.noticeCaution,
  'Por validar': styles.noticeWarning,
  'En desarrollo': styles.noticeDevelopment,
}

/** react-markdown pasa el nodo del árbol a cada componente; no debe llegar al DOM. */
function domProps<T extends { node?: unknown }>(props: T): Omit<T, 'node'> {
  const copy = { ...props }
  delete copy.node
  return copy
}

function noticeOf(children: ReactNode) {
  const first = Children.toArray(children).find((child) => isValidElement(child))
  if (!isValidElement<{ children?: ReactNode }>(first) || first.type !== 'p') return null
  const leading = Children.toArray(first.props.children)[0]
  if (!isValidElement<{ children?: ReactNode }>(leading) || leading.type !== 'strong') return null
  const match = typeof leading.props.children === 'string' ? leading.props.children.match(/^(Nota|Importante|Advertencia|Por validar|En desarrollo)\.$/) : null
  return match?.[1] ?? null
}

function Pre({ children, role, label }: { children?: ReactNode; role?: CodeRole; label?: string }) {
  return codeLanguage(children) === 'mermaid'
    ? <MermaidBlock code={codeContent(children)}>{children}</MermaidBlock>
    : <CodeBlock role={role} label={label}>{children}</CodeBlock>
}

function localAsset(page: Page, content: PageContent, href: string) {
  const asset = resolveImage(page.source, href)
  return asset.type === 'local' ? { path: asset.path, ...content.assets[asset.path] } : null
}

export function MarkdownView({ project, page, content, print }: ViewProps) {
  // Los componentes de abajo se definen en cada dibujo: sin memorizar el resultado, un cambio de
  // ancla los volvería a montar y los diagramas se dibujarían de nuevo desde cero.
  const body = useMemo(() => content && (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      rehypePlugins={renderPlugins}
      urlTransform={defaultUrlTransform}
      components={{
        a: (all) => {
          const { href, children, ...props } = domProps(all)
          if (!href) return <span>{children}</span>
          if (href.startsWith('#')) return <Link to={`${pageUrl(project, page)}${href}`} {...props}>{children}</Link>
          if (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith('//')) {
            if (print && EVIDENCE.test(href)) return <a href={href} className={styles.evidence} {...props}>{children}</a>
            return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
          }
          if (href.startsWith('/')) return <a href={href} {...props}>{children}</a>
          const resolved = resolveMarkdownLink(page.source, href)
          if (resolved) {
            const destination = project.pages.find((item) => item.source === resolved.source)
            if (!destination) return <span className={styles.brokenLink} title="Enlace roto">{children} (enlace roto)</span>
            const to = `${pageUrl(project, destination)}${resolved.suffix}`
            if (print || destination.path === page.path) return <Link to={to} {...props}>{children}</Link>
            // A otra página: la entrada nueva recuerda el origen para el botón "← Volver" (BackLink). La sección
            // se lee al hacer clic, antes de que Link guarde el estado en el historial.
            const state = backState(pageUrl(project, page), page.title)
            return <Link to={to} state={state} onClick={(event) => {
              state.volver.section = sectionBefore(event.currentTarget, event.currentTarget.closest('article') ?? document)
            }} {...props}>{children}</Link>
          }
          const attachment = localAsset(page, content, href)
          return attachment?.url
            ? <a href={attachment.url} download={attachment.path.split('/').pop()} {...props}>{children}</a>
            : <a href={href} {...props}>{children}</a>
        },
        img: (all) => {
          const { src, alt, ...props } = domProps(all)
          const external = src && resolveImage(page.source, src).type === 'external'
          const local = src && !external ? localAsset(page, content, src) : null
          // Diferida solo con medidas conocidas: así no desplaza el texto al llegar.
          // loading va antes que src para que el navegador no empiece la descarga de inmediato.
          return <img loading={local?.width ? 'lazy' : undefined} width={local?.width} height={local?.height} src={external ? src : local?.url} alt={alt ?? ''} {...props} />
        },
         pre: (all) => {
           const props = all as typeof all & { 'data-role'?: CodeRole; 'data-label'?: string }
           return <Pre role={props['data-role']} label={props['data-label']}>{all.children}</Pre>
         },
         blockquote: (all) => {
           const { children, ...props } = domProps(all)
           const variant = noticeOf(children)
           if (!variant) return <blockquote {...props}>{children}</blockquote>
           const tone = noticeTones[variant]
           return <div className={tone ? `${styles.notice} ${tone}` : styles.notice} role="note" aria-label={variant}>
             <Icon name={notices[variant]} size={20} />
             <div className={styles.noticeBody}>{children}</div>
           </div>
         },
         table: (all) => <ScrollTable {...domProps(all)} />,
      }}
    >{content.markdown}</ReactMarkdown>
  ), [project, page, content, print])

  if (!content) return <PageLoading />

  return <div className={print ? `${styles.content} ${styles.printView}` : styles.content}>{body}</div>
}

export function MarkdownPage({ project, page, content }: Props) {
  const index = project.pages.findIndex((item) => item.path === page.path)
  const previous = project.pages[index - 1]
  const next = project.pages[index + 1]
  // Las migas llevan las secciones desde la de primer nivel (API › Sucursales); la raíz no aparece.
  // Una sección enlaza a su index.md, salvo en la propia página de inicio de la sección.
  // En el index.md de una sección con el mismo nombre (Sucursales), la sección no se repite antes del título.
  const trail = sectionTrail(project, page.folder).filter((item) => !(item.folder === page.path && item.label === page.title))
  const section = trail[trail.length - 1]?.label

  return (
    <article className={styles.page}>
      <nav aria-label="Migas de pan" className={styles.breadcrumbs}>
        <Link to="/">Catálogo</Link><span aria-hidden="true">›</span>
        <Link to={`/${project.id}`}>{project.name}</Link><span aria-hidden="true">›</span>
        {trail.map((item) => {
          const home = sectionIndex(project, item)
          return (
            <Fragment key={item.folder}>
              {home && home.path !== page.path ? <Link to={pageUrl(project, home)}>{item.label}</Link> : <span>{item.label}</span>}
              <span aria-hidden="true">›</span>
            </Fragment>
          )
        })}
        <span aria-current="page">{page.title}</span>
      </nav>
      <header className={styles.heading}>
        <span className={styles.kicker}>{section ?? project.group}</span>
        <h1 tabIndex={-1}>{page.title}</h1>
        {/* Solo en la página que el manifest marca con "postman": true (la Introducción de la API). */}
        {page.postman && project.postman && <PostmanButton className={styles.postman} href={project.postman} projectId={project.id} projectName={project.name} />}
        {page.summary && <p className={styles.summary}>{page.summary}</p>}
        {page.tags.length > 0 && (
          <div className={styles.chips}>
            {page.tags.map((tag) => <span key={tag} className={styles.chip}>{tag}</span>)}
          </div>
        )}
      </header>
      <MarkdownView project={project} page={page} content={content} />
      {(previous || next) && (
        <nav aria-label="Páginas anterior y siguiente" className={styles.pagination}>
          {previous && <Link to={pageUrl(project, previous)}><span>Anterior</span><strong>{previous.title}</strong></Link>}
          {next && <Link className={styles.next} to={pageUrl(project, next)}><span>Siguiente</span><strong>{next.title}</strong></Link>}
        </nav>
      )}
    </article>
  )
}

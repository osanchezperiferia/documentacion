import { useEffect, useId, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { Link, useLocation } from 'react-router'
import { useIsMobile } from '../../navigation/useIsMobile'
import { normalizePath, pageNumber, pageUrl, pendingTotals, projects, sectionGroups, sectionIndex, sectionPages } from '../../domain/registry'
import type { Page, Project, Section } from '../../domain/types'
import { Icon } from '../Icon/Icon'
import { ProjectBadge } from '../ProjectBadge/ProjectBadge'
import styles from './Sidebar.module.css'

interface SidebarProps {
  /** Proyecto abierto; sin definir en el catálogo y en las páginas generales. */
  project?: Project
  open: boolean
  onClose: () => void
}

const pending = pendingTotals()

export function Sidebar({ project, open, onClose }: SidebarProps) {
  const current = normalizePath(useLocation().pathname)
  // Coincidencia exacta: un index.md anidado no queda activo junto con las páginas de su carpeta.
  const itemProps = (url: string, active = current === url) => ({
    to: url,
    className: `${styles.item} ${active ? styles.itemActive : ''}`,
    'aria-current': current === url ? 'page' as const : undefined,
    onClick: onClose,
  })
  const sidebarRef = useRef<HTMLElement>(null)
  const mobile = useIsMobile()

  useEffect(() => {
    if (sidebarRef.current) sidebarRef.current.inert = mobile && !open
  }, [mobile, open])

  return (
    <aside
      id="sidebar"
      ref={sidebarRef}
      className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''}`}
      aria-label="Navegación principal"
    >
      <nav aria-label="Proyectos">
        <div className={styles.sectionTitle}>Proyectos</div>
        <ul className={styles.list}>
          {projects.map((item) => (
            <li key={item.id}>
              <Link {...itemProps(`/${item.id}`, item.id === project?.id)}>
                <ProjectBadge project={item} size="small" />
                <span className={styles.label}>{item.name}</span>
                <span className={styles.count}>{item.pages.length}<span className={styles.visuallyHidden}> páginas</span></span>
              </Link>
            </li>
          ))}
        </ul>
        {pending.validar + pending.desarrollo > 0 && (
          <Link {...itemProps('/pendientes')}>
            <span className={styles.pendingIcon} aria-hidden="true"><Icon name="flag" size={14} /></span>
            <span className={styles.label}>Pendientes</span>
            <span className={styles.count}>
              {pending.validar}<span aria-hidden="true"> · </span><span className={styles.visuallyHidden}> por validar y </span>{pending.desarrollo}<span className={styles.visuallyHidden}> en desarrollo</span>
            </span>
          </Link>
        )}
      </nav>
      {project && (
        <nav className={styles.nav} aria-label={`Documentación de ${project.name}`}>
          <div className={styles.projectTitle}>{project.name}</div>
          <Link {...itemProps(`/${project.id}`)}>
            Inicio
          </Link>
          {/* Las secciones que están dentro de otra (api/sucursales) van con sangría bajo su sección madre. */}
          {sectionGroups(project).map(({ section, children }) => (
            <div key={section.folder}>
              <div className={styles.sectionTitle}>{section.label}</div>
              <PageList project={project} section={section} itemProps={itemProps} />
              {children.map((child) => (
                <SubsectionGroup key={child.folder} project={project} section={child} current={current} itemProps={itemProps} />
              ))}
            </div>
          ))}
        </nav>
      )}
    </aside>
  )
}

type ItemProps = (url: string) => ComponentProps<typeof Link>

/**
 * Sección dentro de otra (api/sucursales) como acordeón: su página de inicio da el título y el número,
 * y las demás páginas se muestran al abrirla. Se abre sola al entrar a una de sus páginas.
 */
function SubsectionGroup({ project, section, current, itemProps }: { project: Project; section: Section; current: string; itemProps: ItemProps }) {
  const index = sectionIndex(project, section)
  const prefix = `/${project.id}/${section.folder}`
  const inside = current === prefix || current.startsWith(`${prefix}/`)
  const [open, setOpen] = useState(inside)
  const listId = useId()

  useEffect(() => {
    if (inside) setOpen(true)
  }, [inside])

  return (
    <div className={styles.subsection}>
      <div className={styles.subsectionHead}>
        {index ? (
          <Link {...itemProps(pageUrl(project, index))}>
            <span className={styles.number} aria-hidden="true">{pageNumber(project, index)}</span>
            {section.label}
          </Link>
        ) : <span className={styles.subsectionTitle}>{section.label}</span>}
        <button
          type="button"
          className={`${styles.toggle} ${open ? styles.toggleOpen : ''}`}
          aria-expanded={open}
          aria-controls={listId}
          aria-label={`${open ? 'Ocultar' : 'Mostrar'} las páginas de ${section.label}`}
          onClick={() => setOpen((value) => !value)}
        >
          <Icon name="chevron-right" size={16} />
        </button>
      </div>
      <div id={listId} hidden={!open}>
        <PageList project={project} section={section} itemProps={itemProps} skip={index} />
      </div>
    </div>
  )
}

/** Páginas de una sección, con su número en el orden de lectura. */
function PageList({ project, section, itemProps, skip }: { project: Project; section: Section; itemProps: ItemProps; skip?: Page }) {
  const pages = sectionPages(project, section.folder).filter((page) => page !== skip)
  if (!pages.length) return null
  return (
    <ul className={styles.list}>
      {pages.map((page) => (
        <li key={page.path}>
          <Link {...itemProps(pageUrl(project, page))}>
            <span className={styles.number} aria-hidden="true">{pageNumber(project, page)}</span>
            {page.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}

import { useEffect, useRef } from 'react'
import type { ComponentProps } from 'react'
import { Link, useLocation } from 'react-router'
import { useIsMobile } from '../../navigation/useIsMobile'
import { normalizePath, pageNumber, pageUrl, pendingTotals, projects, sectionGroups, sectionPages } from '../../domain/registry'
import type { Project, Section } from '../../domain/types'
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
                <div key={child.folder} className={styles.subsection}>
                  <div className={styles.subsectionTitle}>{child.label}</div>
                  <PageList project={project} section={child} itemProps={itemProps} />
                </div>
              ))}
            </div>
          ))}
        </nav>
      )}
    </aside>
  )
}

/** Páginas de una sección, con su número en el orden de lectura. */
function PageList({ project, section, itemProps }: { project: Project; section: Section; itemProps: (url: string) => ComponentProps<typeof Link> }) {
  const pages = sectionPages(project, section.folder)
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

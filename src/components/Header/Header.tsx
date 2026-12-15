import type { RefObject } from 'react'
import { Link } from 'react-router'
import styles from './Header.module.css'
import { APP_NAME, APP_SCOPE } from '../../data/constants'
import { microservices, pdfTitle } from '../../domain/registry'
import type { Project } from '../../domain/types'
import { EvidenceToggle } from '../EvidenceToggle/EvidenceToggle'
import { Icon } from '../Icon/Icon'
import { SearchBar } from '../SearchBar/SearchBar'
import { ThemeToggle } from '../ThemeToggle/ThemeToggle'

interface HeaderProps {
  onToggleSidebar: () => void
  sidebarOpen: boolean
  menuButtonRef: RefObject<HTMLButtonElement>
  onProjectChange: () => void
  onOpenSearch: () => void
  menuOpen: boolean
  /** En el inicio y en las páginas de un proyecto con PDF publicado: "Descargar PDF" descarga public/pdf/<id>.pdf. */
  printProject?: Project
}

export function Header({ onToggleSidebar, sidebarOpen, menuButtonRef, onProjectChange, onOpenSearch, menuOpen, printProject }: HeaderProps) {

  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.menuButton}
        ref={menuButtonRef}
        onClick={onToggleSidebar}
        aria-label="Abrir o cerrar el menú"
        aria-expanded={sidebarOpen}
        aria-controls="sidebar"
      >
        <Icon name={sidebarOpen ? 'close' : 'menu'} />
      </button>

      <div className={styles.headerActions} ref={(element) => { if (element) element.inert = menuOpen }}>
        <Link to="/" className={styles.brand} onClick={onProjectChange}>
          <span className={styles.logo} aria-hidden="true">
            <Icon name="book" size={18} />
          </span>
          <span className={styles.name}>{APP_NAME}</span>
        </Link>

        <span className={styles.count}>{microservices.length} {microservices.length === 1 ? 'microservicio' : 'microservicios'}</span>
        <span className={styles.scope}><strong>{APP_SCOPE.highlight}</strong><span aria-hidden="true">·</span>{APP_SCOPE.detail}</span>

        <div className={styles.search}>
          <SearchBar onOpen={onOpenSearch} />
        </div>
        <button type="button" className={styles.mobileSearch} onClick={onOpenSearch} aria-label="Buscar documentación">
          <Icon name="search" size={18} />
        </button>

        {printProject?.pdf && (
          // Descarga directa del PDF generado con npm run pdf: sin diálogo y sin cambiar de página.
          <a
            className={styles.printButton}
            href={`/pdf/${encodeURIComponent(printProject.id)}.pdf`}
            download={`${pdfTitle(printProject)}.pdf`}
            aria-label={`Descargar PDF de toda la documentación de ${printProject.name}`}
          >
            <Icon name="download" size={18} />
            <span className={styles.printText}>Descargar PDF</span>
          </a>
        )}

        <EvidenceToggle />
        <ThemeToggle />
      </div>
    </header>
  )
}

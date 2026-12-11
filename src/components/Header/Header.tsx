import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { Link } from 'react-router'
import styles from './Header.module.css'
import { APP_NAME } from '../../data/constants'
import type { Project } from '../../domain/types'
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
  /** En el inicio y en las páginas de un proyecto: "Descargar PDF" prepara su documento e imprime sin salir de la página. */
  printProject?: Project
  /** Mientras se prepara el PDF el botón dice "Preparando PDF…" y no responde. */
  preparingPdf: boolean
  onDownloadPdf: () => void
}

export function Header({ onToggleSidebar, sidebarOpen, menuButtonRef, onProjectChange, onOpenSearch, menuOpen, printProject, preparingPdf, onDownloadPdf }: HeaderProps) {
  const printButton = useRef<HTMLButtonElement>(null)
  const wasPreparing = useRef(false)

  // Al deshabilitarse, el botón pierde el foco: al terminar vuelve a él si no se movió a otra parte.
  useEffect(() => {
    if (wasPreparing.current && !preparingPdf && document.activeElement === document.body) printButton.current?.focus()
    wasPreparing.current = preparingPdf
  }, [preparingPdf])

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

        <div className={styles.search}>
          <SearchBar onOpen={onOpenSearch} />
        </div>
        <button type="button" className={styles.mobileSearch} onClick={onOpenSearch} aria-label="Buscar documentación">
          <Icon name="search" size={18} />
        </button>

        {printProject && (
          <button
            type="button"
            ref={printButton}
            className={styles.printButton}
            onClick={onDownloadPdf}
            disabled={preparingPdf}
            aria-label={preparingPdf ? 'Preparando PDF…' : `Descargar PDF de toda la documentación de ${printProject.name}`}
          >
            <Icon name="download" size={18} />
            <span className={styles.printText}>{preparingPdf ? 'Preparando PDF…' : 'Descargar PDF'}</span>
          </button>
        )}
        <span className={styles.visuallyHidden} aria-live="polite">{preparingPdf ? 'Preparando PDF…' : ''}</span>

        <ThemeToggle />
      </div>
    </header>
  )
}

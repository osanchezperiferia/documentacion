import type { RefObject } from 'react'
import { Link } from 'react-router'
import styles from './Header.module.css'
import { APP_NAME } from '../../data/constants'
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
}

export function Header({ onToggleSidebar, sidebarOpen, menuButtonRef, onProjectChange, onOpenSearch, menuOpen }: HeaderProps) {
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

        <ThemeToggle />
      </div>
    </header>
  )
}

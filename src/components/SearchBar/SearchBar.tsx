import { Icon } from '../Icon/Icon'
import styles from './SearchBar.module.css'

interface SearchBarProps {
  onOpen: () => void
}

export function SearchBar({ onOpen }: SearchBarProps) {
  const shortcut = /Mac|iPhone|iPad|iPod/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'

  return (
    <button type="button" className={styles.wrapper} onClick={onOpen} aria-label="Buscar en la documentación">
      <Icon name="search" size={16} />
      <span className={styles.label}>Buscar en la documentación</span>
      <kbd className={styles.shortcut} aria-hidden="true">{shortcut}</kbd>
    </button>
  )
}

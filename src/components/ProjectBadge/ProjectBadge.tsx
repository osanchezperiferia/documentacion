import type { Project } from '../../domain/types'
import { Icon } from '../Icon/Icon'
import styles from './ProjectBadge.module.css'

const TONES = [styles.tone1, styles.tone2, styles.tone3, styles.tone4, styles.tone5]

/** El tono sale del id: no cambia al agregar o reordenar proyectos. */
function toneOf(id: string) {
  let hash = 0
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  return TONES[hash % TONES.length]
}

interface Props {
  project: Project
  size: 'small' | 'large'
}

/** Icono del proyecto sobre su color. Es decorativo: el nombre siempre va al lado. */
export function ProjectBadge({ project, size }: Props) {
  return (
    <span className={`${styles.badge} ${styles[size]} ${toneOf(project.id)}`} aria-hidden="true">
      <Icon name={project.icon} size={size === 'small' ? 14 : 22} />
    </span>
  )
}

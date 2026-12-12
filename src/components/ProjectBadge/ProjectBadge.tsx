import type { Project } from '../../domain/types'
import styles from './ProjectBadge.module.css'

const TONES = [
  styles.tone1, styles.tone2, styles.tone3, styles.tone4, styles.tone5,
  styles.tone6, styles.tone7, styles.tone8, styles.tone9,
]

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

/** Letras del proyecto sobre su color. Es decorativo: el nombre siempre va al lado. */
export function ProjectBadge({ project, size }: Props) {
  return (
    <span className={`${styles.badge} ${styles[size]} ${toneOf(project.id)}`} aria-hidden="true">
      {project.badge}
    </span>
  )
}

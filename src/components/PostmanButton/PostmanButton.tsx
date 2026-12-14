import { Icon } from '../Icon/Icon'
import styles from './PostmanButton.module.css'

interface PostmanButtonProps {
  /** URL de la colección: el campo postman del proyecto. */
  href: string
  projectId: string
  projectName: string
  className?: string
}

/** Descarga de la colección de Postman del proyecto (content/<id>/api/<id>.postman_collection.json), con su ayuda de una línea. */
export function PostmanButton({ href, projectId, projectName, className }: PostmanButtonProps) {
  return (
    <div className={className ? `${styles.postman} ${className}` : styles.postman}>
      <a
        className={styles.downloadButton}
        href={href}
        download={`${projectId}.postman_collection.json`}
        aria-label={`Descargar colección de Postman de ${projectName}`}
      >
        <Icon name="download" size={18} />
        <span>Descargar colección de Postman</span>
      </a>
      <p className={styles.help}>En Postman elige Import y selecciona el archivo. Antes de enviar, cambia la variable baseUrl.</p>
    </div>
  )
}

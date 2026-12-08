import { useEffect } from 'react'
import { Link } from 'react-router'
import { APP_NAME } from '../../data/constants'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  useEffect(() => {
    document.title = `Página no encontrada — ${APP_NAME}`
  }, [])

  return (
    <div className={styles.panel}>
      <span className={styles.kicker}>Error 404</span>
      <h1 tabIndex={-1}>Página no encontrada</h1>
      <p>La dirección no existe o la página cambió de lugar.</p>
      <Link className={styles.home} to="/">Volver al inicio</Link>
    </div>
  )
}

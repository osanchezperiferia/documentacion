import styles from './MarkdownPage.module.css'

/** Mientras llega una página. data-loading indica al gestor de scroll y foco que espere al contenido. */
export function PageLoading() {
  return <p className={styles.loading} role="status" data-loading>Cargando…</p>
}

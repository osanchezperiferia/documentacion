import { Link, useLocation, useNavigate } from 'react-router'
import { backAriaLabel, backOriginOf, backText } from '../../navigation/backLink'
import styles from './BackLink.module.css'

/** "← Volver a …", abajo a la izquierda, en la página a la que se llegó desde un enlace del Markdown. */
export function BackLink() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const origin = backOriginOf(state)
  if (!origin) return null
  // Con historial, se vuelve a la entrada anterior: la misma página y la misma altura.
  const canGoBack = typeof window.history.state?.idx === 'number' && window.history.state.idx > 0

  return (
    <Link
      to={origin.path}
      className={styles.back}
      aria-label={backAriaLabel(origin)}
      onClick={(event) => {
        if (!canGoBack || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        navigate(-1)
      }}
    >
      {backText(origin)}
    </Link>
  )
}

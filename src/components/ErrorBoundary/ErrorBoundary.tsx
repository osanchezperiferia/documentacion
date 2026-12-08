import { Component } from 'react'
import type { ReactNode } from 'react'
import styles from './ErrorBoundary.module.css'

interface Props {
  children: ReactNode
  /** Al cambiar (por ejemplo, la ruta) se descarta el error y se vuelve a intentar. */
  resetKey?: string
  /** Se llama justo antes de volver a montar el contenido (por ejemplo, para olvidar descargas fallidas). */
  onReset?: () => void
  /** Para el límite raíz, donde no existe otro landmark principal. */
  standalone?: boolean
}

interface State {
  failed: boolean
  /** El usuario ya pulsó "Reintentar" y volvió a fallar. */
  retried: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, retried: false }

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true }
  }

  componentDidUpdate(previous: Props) {
    if (previous.resetKey !== this.props.resetKey) {
      if (this.state.failed) this.props.onReset?.()
      if (this.state.failed || this.state.retried) this.setState({ failed: false, retried: false })
    }
  }

  retry = () => {
    this.props.onReset?.()
    this.setState({ failed: false, retried: true })
  }

  render() {
    if (!this.state.failed) return this.props.children
    const Container = this.props.standalone ? 'main' : 'div'
    return (
      <Container className={styles.panel}>
        <div role="alert">
          <h1>Algo salió mal</h1>
          <p>
            {this.state.retried
              ? 'Tampoco se pudo esta vez. Recarga el navegador para descargar la versión más reciente del sitio.'
              : 'No se pudo mostrar esta página. Vuelve a intentarlo o vuelve al catálogo.'}
          </p>
        </div>
        <div className={styles.actions}>
          <button className={styles.retry} type="button" onClick={this.retry}>Reintentar</button>
          <a className={styles.link} href="/">Volver al catálogo</a>
        </div>
      </Container>
    )
  }
}

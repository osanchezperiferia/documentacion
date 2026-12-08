import { Component } from 'react'
import type { ReactNode } from 'react'
import styles from './ErrorBoundary.module.css'

interface Props {
  children: ReactNode
  /** Al cambiar (por ejemplo, la ruta) se descarta el error y se vuelve a intentar. */
  resetKey?: string
  /** Para el límite raíz, donde no existe otro landmark principal. */
  standalone?: boolean
}

interface State {
  failed: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    const Container = this.props.standalone ? 'main' : 'div'
    return (
      <Container className={styles.panel}>
        <div role="alert">
          <h1>Algo salió mal</h1>
          <p>No se pudo mostrar esta página. Vuelve al catálogo o inténtalo de nuevo más tarde.</p>
        </div>
        <a className={styles.link} href="/">Volver al catálogo</a>
      </Container>
    )
  }
}

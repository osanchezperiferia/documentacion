import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { CodeBlock } from './CodeBlock'
import styles from './MarkdownPage.module.css'

interface Props {
  code: string
  children: ReactNode
}

// El visor de diagramas, y con él mermaid, solo se descarga en las páginas que tienen alguno.
const MermaidDiagram = lazy(() => import('../MermaidDiagram/MermaidDiagram').catch(() => ({
  default: ({ children }: Props) => (
    <>
      <p role="alert">No se pudo cargar el diagrama. Recarga la página.</p>
      <CodeBlock>{children}</CodeBlock>
    </>
  ),
})))

export function MermaidBlock(props: Props) {
  return (
    <Suspense fallback={<p className={styles.loading} role="status" data-diagram-pending>Cargando diagrama…</p>}>
      <MermaidDiagram {...props} />
    </Suspense>
  )
}

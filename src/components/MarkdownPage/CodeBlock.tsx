import { useEffect, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { Icon } from '../Icon/Icon'
import { codeContent, codeElement, codeLanguage } from './codeChildren'
import { useScrollRegion } from './useScrollRegion'
import styles from './MarkdownPage.module.css'

type Props = ComponentProps<'pre'>

export function CodeBlock({ children, ...props }: Props) {
  const code = codeElement(children)
  const language = codeLanguage(children) ?? 'texto'
  const [status, setStatus] = useState('Copiar')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const region = useScrollRegion<HTMLPreElement>('code', (position) => `Código ${position}: ${language}`)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  async function copy() {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    try {
      await navigator.clipboard.writeText(codeContent(code?.props.children ?? children))
      setStatus('Copiado')
      timer.current = setTimeout(() => setStatus('Copiar'), 2000)
    } catch {
      setStatus('No se pudo copiar')
    }
  }

  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeBar}>
        <span>{language}</span>
        <button type="button" className={styles.copyButton} onClick={copy}>
          <Icon name={status === 'Copiado' ? 'check' : 'copy'} size={16} />
          {status}
        </button>
        <span className={styles.visuallyHidden} aria-live="polite" aria-atomic="true">{status === 'Copiar' ? '' : status}</span>
      </div>
      <pre {...props} {...region}>{children}</pre>
    </div>
  )
}

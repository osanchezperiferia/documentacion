import { useEffect, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { jsonTokens } from '../../domain/jsonTokens'
import { Icon } from '../Icon/Icon'
import { codeContent, codeElement, codeLanguage } from './codeChildren'
import type { CodeRole } from './printBlocks'
import { useScrollRegion } from './useScrollRegion'
import styles from './MarkdownPage.module.css'

type Props = ComponentProps<'pre'> & {
  /** Solo en el PDF: el rol que daba la etiqueta "Entrada · …" (ver rehypePrintDesign) y el resto de su texto. */
  role?: CodeRole
  label?: string
}

const ROLE_NAMES: Record<CodeRole, string> = { entrada: 'Entrada', salida: 'Salida', estructura: 'Estructura' }

/** Líneas por debajo de las cuales un bloque de código no se parte en el PDF. */
const SHORT_LINES = 25

export function CodeBlock({ children, role, label, ...props }: Props) {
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

  // En papel, solo los bloques cortos evitan partirse entre hojas.
  const short = codeContent(code?.props.children ?? children).trimEnd().split('\n').length < SHORT_LINES
  const roleClass = role ? styles[`role_${role}`] : ''
  return (
    <div className={[styles.codeBlock, short && styles.codeBlockShort, role && styles.codeBlockRole, roleClass].filter(Boolean).join(' ')}>
      <div className={styles.codeBar}>
        {role
          ? <span className={styles.codeTitle}>
              <span className={styles.codeLanguage}>{language}</span>
              <span className={styles.roleChip}>{ROLE_NAMES[role]}</span>
              {label && <span>{label}</span>}
            </span>
          : <span className={styles.codeTitle}><span className={styles.codeLanguage}>{language}</span></span>}
        <button type="button" className={styles.copyButton} onClick={copy}>
          <Icon name={status === 'Copiado' ? 'check' : 'copy'} size={16} />
          {status}
        </button>
        <span className={styles.visuallyHidden} aria-live="polite" aria-atomic="true">{status === 'Copiar' ? '' : status}</span>
      </div>
      <pre {...props} {...region}>{language === 'json' && code ? <JsonCode className={code.props.className} source={codeContent(code.props.children)} /> : children}</pre>
    </div>
  )
}

const JSON_CLASS = {
  key: styles.jsonKey,
  string: styles.jsonString,
  number: styles.jsonNumber,
  literal: styles.jsonLiteral,
  punctuation: styles.jsonPunctuation,
  text: undefined,
}

/** Bloque `json` con colores por tipo de valor; el texto copiado es el mismo. */
function JsonCode({ className, source }: { className?: string; source: string }) {
  return (
    <code className={className}>
      {jsonTokens(source).map((token, index) => (
        JSON_CLASS[token.kind] ? <span key={index} className={JSON_CLASS[token.kind]}>{token.text}</span> : token.text
      ))}
    </code>
  )
}

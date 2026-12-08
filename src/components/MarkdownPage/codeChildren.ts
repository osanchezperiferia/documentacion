import { isValidElement } from 'react'
import type { ReactNode } from 'react'

export function codeContent(children: ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map(codeContent).join('')
  if (isValidElement<{ children?: ReactNode }>(children)) return codeContent(children.props.children)
  return ''
}

export function codeElement(children: ReactNode) {
  return isValidElement<{ className?: string; children?: ReactNode }>(children) ? children : null
}

export function codeLanguage(children: ReactNode) {
  return codeElement(children)?.props.className?.match(/(?:^|\s)language-([^\s]+)/)?.[1]
}

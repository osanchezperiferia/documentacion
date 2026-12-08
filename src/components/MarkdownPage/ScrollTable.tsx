import type { ComponentProps } from 'react'
import { useScrollRegion } from './useScrollRegion'
import styles from './MarkdownPage.module.css'

function tableName(position: number, element: HTMLElement) {
  const columns = [...element.querySelectorAll('thead th')].map((cell) => cell.textContent?.trim()).filter(Boolean)
  return columns.length ? `Tabla ${position}: ${columns.join(', ')}` : `Tabla ${position}`
}

export function ScrollTable({ children, ...props }: ComponentProps<'table'>) {
  const region = useScrollRegion<HTMLDivElement>('table', tableName)
  return <div className={styles.tableScroll} {...region}><table {...props}>{children}</table></div>
}

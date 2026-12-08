import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import type { Heading } from '../../domain/types'
import styles from './TableOfContents.module.css'

interface Props {
  headings: Heading[]
}

export function TableOfContents({ headings }: Props) {
  const [active, setActive] = useState(headings[0]?.anchor)
  const { hash } = useLocation()

  useEffect(() => {
    const content = document.querySelector('main article')
    const elements = headings.map(({ anchor }) => content?.querySelector<HTMLElement>(`[id="${CSS.escape(anchor)}"]`)).filter((element): element is HTMLElement => Boolean(element))
    if (!elements.length) return

    function update() {
      const visible = elements.filter((element) => element.getBoundingClientRect().top <= 160)
      const current = visible[visible.length - 1] ?? elements[0]
      setActive(current.id)
    }

    const observer = new IntersectionObserver(update, { rootMargin: '-160px 0px 0px 0px', threshold: 0 })
    elements.forEach((element) => observer.observe(element))
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [headings])

  useEffect(() => {
    if (!hash) return
    try {
      const anchor = decodeURIComponent(hash.slice(1))
      if (headings.some((heading) => heading.anchor === anchor)) setActive(anchor)
    } catch {
      return
    }
  }, [hash, headings])

  return (
    <nav className={styles.toc} aria-label="En esta página">
      <div className={styles.label}>En esta página</div>
      {headings.map((heading) => (
        <Link
          key={heading.anchor}
          to={`#${heading.anchor}`}
          className={`${styles.link} ${heading.level === 3 ? styles.nested : ''}`}
          aria-current={active === heading.anchor ? 'location' : undefined}
        >{heading.title}</Link>
      ))}
    </nav>
  )
}

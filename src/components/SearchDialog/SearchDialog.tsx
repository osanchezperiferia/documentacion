import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { searchIndex, type SearchEntry, type SearchMatch } from '../../domain/search'
import { loadSearchIndex } from '../../domain/searchData'
import type { Project } from '../../domain/types'
import { Icon } from '../Icon/Icon'
import styles from './SearchDialog.module.css'

// Espera tras la última tecla antes de buscar.
const TYPING_DELAY = 120

function highlighted(match: SearchMatch) {
  const nodes: React.ReactNode[] = []
  let cursor = 0
  match.highlights.forEach(({ start, length }, position) => {
    nodes.push(match.excerpt.slice(cursor, start))
    nodes.push(<mark key={position}>{match.excerpt.slice(start, start + length)}</mark>)
    cursor = start + length
  })
  nodes.push(match.excerpt.slice(cursor))
  return nodes
}

interface Props {
  project?: Project
  onClose: () => void
}

export function SearchDialog({ project, onClose }: Props) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState<'all' | 'project'>(project ? 'project' : 'all')
  const [active, setActive] = useState(0)
  const dialogRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const previousFocus = useRef(document.activeElement as HTMLElement | null)
  const [index, setIndex] = useState<SearchEntry[]>()
  const [failed, setFailed] = useState(false)
  const [settled, setSettled] = useState('')
  const searched = query.trim().length < 2 ? '' : settled
  const within = scope === 'project' ? project?.id : undefined
  const results = useMemo(() => (index ? searchIndex(index, searched, within) : []), [index, searched, within])
  const links = results.flatMap((result) => [result.best, ...result.headings])
  const selected = links[active] ?? links[0]
  const ready = Boolean(index) && searched.trim().length >= 2
  const message = failed ? 'No se pudo cargar la búsqueda. Recarga la página.'
    : query.trim().length < 2 ? 'Escribe al menos 2 letras para buscar.'
    : !index ? 'Preparando la búsqueda…'
    : !ready ? 'Buscando…'
    : `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`

  useEffect(() => {
    let open = true
    loadSearchIndex().then((loaded) => { if (open) setIndex(loaded) }, () => { if (open) setFailed(true) })
    return () => { open = false }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettled(query)
      setActive(0)
    }, TYPING_DELAY)
    return () => window.clearTimeout(timer)
  }, [query])

  function restart() {
    setActive(0)
    resultsRef.current?.scrollTo(0, 0)
  }

  useEffect(() => {
    inputRef.current?.focus()
    const previous = previousFocus.current
    return () => previous?.focus()
  }, [])

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'Tab') {
      const elements = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('a[href]:not([tabindex="-1"]), button:not([disabled]), input, select') ?? [])
      const first = elements[0]
      const last = elements[elements.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!links.length) return
      event.preventDefault()
      const next = (active + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length
      setActive(next)
      // El foco sigue en el campo: hay que traer a la vista la opción activa.
      if (next === 0) resultsRef.current?.scrollTo(0, 0)
      else document.getElementById(`search-result-${next}`)?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter' && (document.activeElement === inputRef.current || document.activeElement === dialogRef.current)) {
      // Si aún no ha pasado la espera, se busca ya para no abrir un resultado de lo escrito antes.
      const target = query === settled ? selected : index && searchIndex(index, query, within)[0]?.best
      if (!target) return
      event.preventDefault()
      onClose()
      navigate(`${target.entry.ruta}${target.entry.ancla ? `#${target.entry.ancla}` : ''}`)
    }
  }

  return (
    <div className={styles.backdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div ref={dialogRef} className={styles.dialog} role="dialog" aria-modal="true" aria-label="Buscar documentación" onKeyDown={onKeyDown}>
        <div className={styles.top}>
          <Icon name="search" size={20} />
          <input ref={inputRef} type="search" role="combobox" aria-label="Término de búsqueda" aria-autocomplete="list" aria-expanded={links.length > 0} aria-controls="search-listbox" aria-activedescendant={selected ? `search-result-${active}` : undefined} placeholder="Buscar documentación…" value={query} onChange={(event) => { setQuery(event.target.value); restart() }} />
          <button type="button" onClick={onClose} aria-label="Cerrar búsqueda"><Icon name="close" size={18} /></button>
        </div>
        <div className={styles.scope} role="group" aria-label="Alcance de búsqueda">
          <button type="button" aria-pressed={scope === 'all'} onClick={() => { setScope('all'); restart() }}>Todos</button>
          {project && <button type="button" aria-pressed={scope === 'project'} onClick={() => { setScope('project'); restart() }}>Este proyecto</button>}
        </div>
        <div ref={resultsRef} className={styles.results}>
          <p role="status" aria-live="polite">{message}</p>
          {ready && !results.length && (
            <div className={styles.empty}>
              <Icon name="search" size={36} />
              <strong>Sin resultados</strong>
              <span>Prueba con otro término o cambia el alcance.</span>
            </div>
          )}
          <ul id="search-listbox" role="listbox" aria-label="Resultados">
            {results.map((result) => (
              <li key={result.ruta} role="group" aria-label={`${result.proyecto} · ${result.página}`}>
                {[result.best, ...result.headings].map((match) => {
                  const position = links.indexOf(match)
                  return (
                    <Link
                      key={`${match.entry.ruta}#${match.entry.ancla}`}
                      id={`search-result-${position}`}
                      role="option"
                      aria-selected={position === active}
                      tabIndex={-1}
                      to={`${match.entry.ruta}${match.entry.ancla ? `#${match.entry.ancla}` : ''}`}
                      className={position === active ? styles.active : styles.result}
                      // Con el puntero quieto, el desplazamiento por teclado no debe cambiar la selección.
                      onMouseMove={() => setActive(position)}
                      onClick={onClose}
                    >
                      <strong>{match.entry.ancla ? match.entry.título : result.página}</strong>
                      <span className={styles.route}>{result.proyecto}{match.entry.ancla && ` · ${result.página}`}</span>
                      {match.excerpt && <span className={styles.excerpt}>{highlighted(match)}</span>}
                    </Link>
                  )
                })}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.footer}>↑↓ navegar · Enter abrir · Esc cerrar</div>
      </div>
    </div>
  )
}

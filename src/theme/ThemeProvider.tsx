import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ThemeContext, type Theme } from './ThemeContext'

const STORAGE_KEY = 'docviewer-theme'

function getInitialTheme(): Theme {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(STORAGE_KEY)
  } catch {
    stored = null
  }
  if (stored === 'light' || stored === 'dark') {
    return stored
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [chosen, setTheme] = useState<Theme>(getInitialTheme)
  const [forced, forceTheme] = useState<Theme | null>(null)
  const theme = forced ?? chosen

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    // El color de la barra del navegador es el de la cabecera, tomado de los tokens ya aplicados.
    const surface = getComputedStyle(document.documentElement).getPropertyValue('--color-surface').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', surface)
  }, [theme])

  // Solo se guarda el tema elegido, nunca el forzado.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, chosen)
    } catch {
      return
    }
  }, [chosen])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  const value = useMemo(() => ({ theme, toggleTheme, forceTheme }), [theme, toggleTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

import { createContext, useContext } from 'react'

export type Theme = 'light' | 'dark'

export interface ThemeContextValue {
  /** El tema que se ve: el forzado, si lo hay, o el elegido por el usuario. */
  theme: Theme
  toggleTheme: () => void
  /** Impone un tema sin cambiar ni guardar el del usuario; null lo devuelve. Lo usa la vista de impresión. */
  forceTheme: (theme: Theme | null) => void
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined,
)

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme debe usarse dentro de ThemeProvider')
  }
  return ctx
}

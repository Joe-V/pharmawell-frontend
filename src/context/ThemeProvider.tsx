import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { ThemeContext, type Theme } from './themecontext'

const STORAGE_KEY = 'pharmawell-theme'

function getInitialTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  const applyThemeSmoothly = useCallback((nextTheme: Theme) => {
    const root = document.documentElement
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (reducedMotion) {
      setThemeState(nextTheme)
      return
    }

    if (typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => {
        flushSync(() => {
          setThemeState(nextTheme)
        })
        root.classList.toggle('dark', nextTheme === 'dark')
      })
      return
    }

    // Fallback for browsers without View Transitions
    root.classList.add('theme-transition')
    setThemeState(nextTheme)
    window.setTimeout(() => {
      root.classList.remove('theme-transition')
    }, 350)
  }, [])

  const toggleTheme = useCallback(() => {
    applyThemeSmoothly(theme === 'light' ? 'dark' : 'light')
  }, [applyThemeSmoothly, theme])

  return (
    <ThemeContext.Provider
      value={{ theme, toggleTheme, setTheme: applyThemeSmoothly }}
    >
      {children}
    </ThemeContext.Provider>
  )
}
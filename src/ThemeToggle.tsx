import { useLayoutEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import type { InterfaceCopy } from './i18n'

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'taskflow:theme'

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Theme switching is still available for the current page.
  }

  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeToggle({ copy }: { copy: InterfaceCopy['theme'] }) {
  const [theme, setTheme] = useState(readTheme)

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (themeColor) themeColor.content = getComputedStyle(root).backgroundColor
  }, [theme])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // The selection still applies to the current page.
    }
  }

  return (
    <button
      className="theme-toggle icon-button"
      type="button"
      aria-label={copy.label}
      aria-pressed={theme === 'dark'}
      title={theme === 'dark' ? copy.enableLight : copy.enableDark}
      onClick={toggleTheme}
    >
      {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  )
}

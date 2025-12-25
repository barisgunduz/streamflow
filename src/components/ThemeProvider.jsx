import React from 'react'

const ThemeContext = React.createContext({ theme: 'light', setTheme: () => {}, toggle: () => {} })

function applyTheme(theme) {
  const root = document.documentElement
  root.setAttribute('data-theme', theme)
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = React.useState(() => {
    const saved = localStorage.getItem('sf_theme')
    return saved === 'dark' || saved === 'light' ? saved : 'light'
  })

  const setTheme = React.useCallback((next) => {
    setThemeState(next)
    localStorage.setItem('sf_theme', next)
    applyTheme(next)
  }, [])

  const toggle = React.useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setTheme])

  React.useEffect(() => {
    applyTheme(theme)
  }, [theme])

  return <ThemeContext.Provider value={{ theme, setTheme, toggle }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return React.useContext(ThemeContext)
}

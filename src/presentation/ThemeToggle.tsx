import { useEffect, useState } from 'react'
import { Icon } from './Icon'

export function ThemeToggle() {
  const [dark, setDark] = useState(() => window.localStorage.getItem('kuya-bahay-theme') === 'dark')
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    window.localStorage.setItem('kuya-bahay-theme', dark ? 'dark' : 'light')
  }, [dark])
  useEffect(() => {
    const sync = () => setDark(document.documentElement.dataset.theme === 'dark')
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])
  const label = `Switch to ${dark ? 'light' : 'dark'} mode`
  return <button className="theme-toggle" type="button" aria-label={label} title={label} onClick={() => setDark((current) => !current)}><Icon name={dark ? 'sun' : 'moon'} size={16} /></button>
}

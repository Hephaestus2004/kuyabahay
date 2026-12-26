import { lazy, Suspense, useEffect } from 'react'
import { LandingPage } from './LandingPage'
import { SecondaryPage } from './pages'
import { SkylineFooter } from './SkylineFooter'
import './styles.css'

const Admin = lazy(() => import('./Admin'))
const titles: Record<string, string> = {
  '/properties': 'Properties', '/blog': 'Journal', '/about': 'About',
  '/calculator': 'Mortgage calculator', '/contact': 'Contact', '/map': 'Property map',
  '/properties/compare': 'Compare properties', '/admin': 'Admin', '/login': 'Admin login',
  '/privacy-policy': 'Privacy policy', '/terms-of-service': 'Terms of service', '/cookie-policy': 'Cookie policy',
}

export default function App() {
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  const home = path === '/' || path === '/home' || path === '/property-intro.html'
  const admin = path === '/admin' || path === '/login'
  useEffect(() => {
    const title = titles[path] ?? (path.startsWith('/properties/') ? 'Property details' : 'Kuya Bahay')
    document.title = home ? 'Kuya Bahay | Find a place to call yours' : `${title} | Kuya Bahay`
    if (home && window.location.hash === '#properties') window.location.replace('/properties')
  }, [home, path])

  if (admin) return <Suspense fallback={<p role="status">Loading admin...</p>}><Admin /></Suspense>
  return <div className="public-site">
    <a className="skip-link" href="#content" onClick={event => {
      const main = document.querySelector('main')
      if (main) {
        event.preventDefault()
        main.tabIndex = -1
        main.focus()
        main.scrollIntoView()
      }
    }}>Skip to content</a>
    <Suspense fallback={<main role="status">Loading page...</main>}>
      {home ? <LandingPage /> : <SecondaryPage path={path} />}
    </Suspense>
    <SkylineFooter />
  </div>
}

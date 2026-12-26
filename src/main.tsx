import { createRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import './components/case-heading.css'
import App from './App.tsx'
import { LangProvider } from './i18n'
import { loadEnglish } from './i18n-hooks'
import { routeFromLocation } from './lib/routes'
import AppErrorBoundary, { reloadOnceForNewBuild } from './components/AppErrorBoundary'

// The static case opening is readable with its own small stylesheet. Start
// the app only after the full view's styles are applied. No inline handlers.
function render() {
  const preload = document.querySelector<HTMLLinkElement>('link[data-case-styles]')
  if (!preload) return mount()
  // Reuse the warmed response, but listen only for stylesheet events.
  const sheet = document.createElement('link')
  sheet.rel = 'stylesheet'
  sheet.href = preload.href
  sheet.crossOrigin = preload.crossOrigin
  sheet.addEventListener('load', () => {
    preload.remove()
    document.getElementById('case-opening-styles')?.remove()
    mount()
  }, { once: true })
  sheet.addEventListener('error', () => {
    if (!reloadOnceForNewBuild()) console.warn('Keeping the static case: stylesheet unavailable')
  }, { once: true })
  document.head.append(sheet)
}

function mount() {
  createRoot(document.getElementById('root')!).render(
    <AppErrorBoundary>
      <LangProvider>
        <App />
      </LangProvider>
    </AppErrorBoundary>
  )
}

/* An English route renders once its copy has arrived (the prerendered page
   preloads that chunk), so the first frame is never in the wrong language.
   If the chunk cannot load, render anyway rather than leave the page empty. */
if (routeFromLocation().locale === 'en') loadEnglish().then(render, render)
else render()

/* Vite reports a failed preload of a lazy chunk's dependencies here before
   the import itself rejects; reload once to pick up the current build. */
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnceForNewBuild()) event.preventDefault()
})

function loadCjkFonts() {
  void import('./fonts-cjk.css')
}
function onFirstInput() {
  loadCjkFonts()
  window.removeEventListener('scroll', onFirstInput)
  window.removeEventListener('pointerdown', onFirstInput)
  window.removeEventListener('keydown', onFirstInput)
}
window.addEventListener('scroll', onFirstInput, { passive: true })
window.addEventListener('pointerdown', onFirstInput)
window.addEventListener('keydown', onFirstInput)


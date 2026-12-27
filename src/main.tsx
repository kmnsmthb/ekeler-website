import "@fontsource-variable/inter/wght.css";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ReactLenis } from 'lenis/react'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.tsx'
import { LanguageProvider } from './context/LanguageContext.tsx'
import { PREFIX, splitLangPath } from './seo/site'

// The first HTML (from the edge worker, or index.html) carries this page's tags for crawlers that
// don't run JavaScript, e.g. Telegram link previews. Remove them so the app's own tags are the only ones.
document.querySelectorAll('[data-static]').forEach((m) => m.remove())

// Russian pages live under /ru and English under /en; the app's routes don't include that part.
const { lang } = splitLangPath(window.location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter basename={PREFIX[lang] || undefined}>
        <LanguageProvider initial={lang}>
          <ReactLenis root options={{ lerp: 0.08, duration: 1.2, smoothWheel: true }}>
            <App />
          </ReactLenis>
        </LanguageProvider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>,
)

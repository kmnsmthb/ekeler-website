import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ReactLenis } from 'lenis/react'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.tsx'
import { LanguageProvider } from './context/LanguageContext.tsx'

// index.html carries default share tags for crawlers that don't run JavaScript (e.g. Telegram link previews).
// Remove them here so the per-page tags set by react-helmet are the only ones.
document.querySelectorAll('[data-static]').forEach((m) => m.remove())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <LanguageProvider>
          <ReactLenis root options={{ lerp: 0.08, duration: 1.2, smoothWheel: true }}>
            <App />
          </ReactLenis>
        </LanguageProvider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>,
)
 
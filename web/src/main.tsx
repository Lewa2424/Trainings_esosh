import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { setAssetBaseUrl } from './assets/characterKit'
import './index.css'
import App from './App.tsx'

/** Respect Vite `base` so /assets/* resolve under a nested ESOSH path. */
const viteBase = import.meta.env.BASE_URL || '/'
setAssetBaseUrl(viteBase === '/' ? '' : viteBase.replace(/\/$/, ''))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

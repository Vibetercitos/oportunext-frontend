import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { enableDevMocks } from './dev-mocks'
import { initSession } from './init-session'
import '@fontsource/figtree/400.css'
import '@fontsource/figtree/500.css'
import '@fontsource/figtree/600.css'
import '@fontsource/figtree/700.css'
import '@fontsource/gabarito/700.css'
import '@fontsource/gabarito/800.css'
import './styles/index.css'

async function prepare() {
  if (import.meta.env.DEV) {
    await enableDevMocks()
  }
  initSession()
}

prepare().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})

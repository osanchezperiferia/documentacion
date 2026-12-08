import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary standalone>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)

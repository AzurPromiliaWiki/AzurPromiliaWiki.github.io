import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'material/styles/base'
import './styles/layout.css'
import { initAnalytics } from './analytics'
import App from './App'

initAnalytics()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

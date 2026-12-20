import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'material/styles/base'
import './styles/layout.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

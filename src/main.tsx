import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './themes/global.css'
import './themes/app.css'
import './themes/Variables.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App/>
  </StrictMode>,
)

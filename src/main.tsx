import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './themes/Global.css'
import './themes/App.css'
import './themes/Variables.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App/>
  </StrictMode>,
)

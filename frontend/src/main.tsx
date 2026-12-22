import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Retire credentials written by the old browser-only demo. Keep saved scenarios.
try {
  localStorage.removeItem("invoice-mix-auth-users");
  localStorage.removeItem("invoice-mix-auth-session");
} catch {
  // Browser storage may be disabled.
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

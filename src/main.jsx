// ===== POLYFILL: Ensure global object is available =====
// Vite's define config handles this at build time, this is a runtime fallback
if (typeof global === 'undefined' && typeof globalThis !== 'undefined') {
  window.global = globalThis;
}

import React from 'react'
import ReactDOM from 'react-dom/client'
import PGIASApp from './App'
import 'bootstrap/dist/css/bootstrap.min.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PGIASApp />
  </React.StrictMode>,
)

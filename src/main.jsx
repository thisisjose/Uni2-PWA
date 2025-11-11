import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import React from 'react'
import ReactDOM from 'react-dom/client'

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App/>
    </React.StrictMode>
  );
} else {
  console.error("No se encontróel elemento con ID 'root' en el HTML");
}

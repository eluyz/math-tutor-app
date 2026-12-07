import { LocaleProvider } from "./locales/LocaleProvider";
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'
import './redesign.css'
import './studio/studio.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LocaleProvider><App /></LocaleProvider>
  </React.StrictMode>,
)

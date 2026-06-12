import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AthleteProvider } from './context/AthleteContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AthleteProvider>
        <App />
      </AthleteProvider>
    </BrowserRouter>
  </React.StrictMode>
)

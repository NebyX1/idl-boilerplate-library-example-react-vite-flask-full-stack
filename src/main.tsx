import { createRoot } from 'react-dom/client'
import './styles/global.css'
import './styles/darkMode.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <App />,
)

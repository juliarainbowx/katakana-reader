import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { lessonFromPath } from './data/lessons'

const root = document.getElementById('app')!
const app = (
  <StrictMode>
    <App lesson={lessonFromPath(location.pathname)} />
  </StrictMode>
)

if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)

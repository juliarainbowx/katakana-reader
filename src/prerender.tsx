import { readFileSync, writeFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import App from './App'

// Only the menu has a public URL. Keep the quiz and personal stats client-side.
const file = 'dist/index.html'
const html = readFileSync(file, 'utf8')
const root = '<div id="app"></div>'
if (!html.includes(root)) throw new Error('Missing app root in built HTML')

const markup = renderToString(<App />)
writeFileSync(file, html.replace(root, () => `<div id="app">${markup}</div>`))

import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { norm, pages } from './routes'
import '@fontsource-variable/manrope'
import './config/palette.css'
import './style.css'
import './pages.css'
import './adaptive.css'
const root = document.getElementById('root')!
const path = norm(location.pathname)
const app = <App initial={path} />
if (root.childElementCount && pages[path] && root.dataset.path === path) hydrateRoot(root, app)
else createRoot(root).render(app)

import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { finishLogin } from './cloud'
import './site.css'
import licenses from '../THIRD-PARTY-NOTICES.txt?raw'
const credits = document.createElement('pre')
credits.hidden = true
credits.id = 'third-party-notices'
credits.textContent = licenses
document.body.append(credits)
function mount() {
  createRoot(document.getElementById('root')!).render(
    <HashRouter>
      <App />
    </HashRouter>,
  )
}
void finishLogin().then(mount, mount)

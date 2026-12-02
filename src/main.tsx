/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/09-zadatak4-izvrsilac.md,
 *     ai-log/46-zadatak12-izvrsilac.md, ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI
 *     pregledač. Izmenjeno u Zadatku 4 (AI izvršilac). Zadatak 12: JezikProvider iznad
 *     StanjeProvider-a. Drugi završni pregled (R39): BrowserRouter dobija basename iz Vite base-a.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles.css'
import App from './App.tsx'
import { JezikProvider } from './stanje/Jezik.tsx'
import { StanjeProvider } from './stanje/Stanje.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <JezikProvider>
        <StanjeProvider>
          <App />
        </StanjeProvider>
      </JezikProvider>
    </BrowserRouter>
  </StrictMode>,
)
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je ulazna tačka React aplikacije: renderuje App u div#root unutar StrictMode-a i omotava ga
 * provajderima. AI ga je napisao u prvom zadatku, u Zadatku 12 dodao JezikProvider iznad
 * StanjeProvider-a, a posle drugog pregleda BrowserRouter dobija basename iz
 * import.meta.env.BASE_URL. Treba da razumem redosled omotača: unutrašnji provajder može da koristi
 * kontekst spoljašnjeg, pa Stanje može da čita jezik. Pre odbrane želim da proverim zašto je
 * basename potreban pod /rootkit/ i kako se razlikuje u razvoju.
 */

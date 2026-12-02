/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/09-zadatak4-izvrsilac.md, ai-log/15-zadatak6-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI pregledač. Izmenjeno u Zadatku 4 (AI izvršilac) i Zadatku 6 (<Zasticeno> oko korpe i profila).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import Zaglavlje from './components/Zaglavlje.tsx'
import Podnozje from './components/Podnozje.tsx'
import Pocetna from './views/Pocetna.tsx'
import Katalog from './views/Katalog.tsx'
import BiljkaStrana from './views/BiljkaStrana.tsx'
import Korpa from './views/Korpa.tsx'
import Prijava from './views/Prijava.tsx'
import Registracija from './views/Registracija.tsx'
import Profil from './views/Profil.tsx'
import Zasticeno from './components/Zasticeno.tsx'
import Obavestenja from './components/Obavestenja.tsx'

function Raspored() {
  return (
    <div className="aplikacija">
      <Zaglavlje />
      <main className="sadrzaj">
        <Outlet />
      </main>
      <Podnozje />
      <Obavestenja />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Raspored />}>
        <Route path="/" element={<Pocetna />} />
        <Route path="/katalog" element={<Katalog />} />
        <Route path="/biljka/:id" element={<BiljkaStrana />} />
        <Route path="/korpa" element={
            <Zasticeno razlog="korpa">
              <Korpa />
            </Zasticeno>
          } />
        <Route path="/prijava" element={<Prijava />} />
        <Route path="/registracija" element={<Registracija />} />
        <Route path="/profil" element={
            <Zasticeno razlog="profil">
              <Profil />
            </Zasticeno>
          } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

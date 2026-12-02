/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/09-zadatak4-izvrsilac.md,
 *     ai-log/15-zadatak6-izvrsilac.md, ai-log/31-zadatak9-izvrsilac.md,
 *     ai-log/40-zavrsni-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI
 *     pregledač. Izmenjeno u Zadatku 4 (AI izvršilac) i Zadatku 6 (<Zasticeno> oko korpe i
 *     profila). Zadatak 9: AgentProvider iznad ruta, Panel u rasporedu. Završne ispravke:
 *     napuštanje prijave i registracije bez prijave briše zapamćenu nameru.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useEffect, useRef } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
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
import Panel from './components/agent/Panel.tsx'
import { obrisi as obrisiNameru } from './services/namera.ts'
import { AgentProvider, useAgent } from './stanje/Agent.tsx'
import { useStanje } from './stanje/Stanje.tsx'

const jeStranicaPrijave = (putanja: string) => putanja === '/prijava' || putanja === '/registracija'

function Raspored() {
  const { otvoren } = useAgent()
  const { aktivni } = useStanje()
  const lokacija = useLocation()

  // Gost koji napusti prijavu i registraciju bez prijave odustao je: zapamćena namera se briše.
  const prethodna = useRef(lokacija.pathname)
  useEffect(() => {
    const bila = jeStranicaPrijave(prethodna.current)
    prethodna.current = lokacija.pathname
    if (bila && !jeStranicaPrijave(lokacija.pathname) && aktivni === null) obrisiNameru()
  }, [lokacija.pathname, aktivni])

  return (
    // Kad je panel agenta otvoren, na širokom ekranu se sadržaj pomera ulevo (klasa agent-otvoren), da ostane upotrebljiv.
    <div className={otvoren ? 'aplikacija agent-otvoren' : 'aplikacija'}>
      <Zaglavlje />
      <main className="sadrzaj">
        <Outlet />
      </main>
      <Podnozje />
      <Obavestenja />
      <Panel />
    </div>
  )
}

export default function App() {
  return (
    // Provajder agenta je iznad ruta, pa razgovor preživljava prelazak između stranica i prijavu.
    <AgentProvider>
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
    </AgentProvider>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj fajl povezuje aplikaciju: definiše rute, raspored sa zaglavljem, podnožjem i panelom sudo, i
 * zaštićene stranice za korpu i profil. AI ga je napisao u prvom zadatku, a kasnije dodao
 * Zasticeno, AgentProvider iznad ruta i brisanje zapamćene namere kad gost napusti prijavu. Treba
 * da razumem zašto je provajder agenta iznad ruta: razgovor tako preživljava promenu stranice.
 * Treba da objasnim i Outlet, u kome Raspored prikazuje izabranu stranicu. Pre odbrane želim da
 * proverim kako useRef pamti prethodnu putanju u efektu za brisanje namere.
 */

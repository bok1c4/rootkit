/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/09-zadatak4-izvrsilac.md,
 *     ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/31-zadatak9-izvrsilac.md, ai-log/42-zadatak11-izvrsilac.md,
 *     ai-log/44-zadatak11-ispravka1.md, ai-log/46-zadatak12-izvrsilac.md,
 *     ai-log/52-zadatak14-ispravka1.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI
 *     pregledač. Izmenjeno u Zadatku 4 (AI izvršilac). U Zadatku 5 brza pretraga vodi na katalog.
 *     Zadatak 7: krajevi redova vraćeni na LF. Zadatak 9: dugme sudo otvara i zatvara panel agenta.
 *     Zadatak 11: indikator agenta uz dugme sudo, title sa prečicom Ctrl+K. Ispravka 1: indikator
 *     je izdvojen ispred dugmeta. Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz
 *     na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: Zadatak 11 (provera u pregledaču): indikator je pomeren pored
 *     dugmeta sudo (R36).
 */

import { useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'
import { filterUAdresu } from '../services/filterUrl.ts'
import { SUDO_DUGME_ID, PANEL_ID, useAgent } from '../stanje/Agent.tsx'
import Indikator from './agent/Indikator.tsx'
import { stanjeIndikatora, tekstStanja } from './agent/indikatorStanje.ts'

const SUDO_PRECICA = 'Ctrl+K'

export default function Zaglavlje() {
  const { aktivni, rezervacije } = useStanje()
  const { jezik, t, promeni } = useJezik()
  const { otvoren, nova, ceka, podesavanja, otvori, zatvori } = useAgent()
  const navigate = useNavigate()
  const [pretraga, postaviPretragu] = useState('')

  // Brza pretraga: Enter vodi na katalog sa nazivom u adresi.
  function pretrazi(e: FormEvent) {
    e.preventDefault()
    const upit = filterUAdresu({ naziv: pretraga.trim() })
    navigate(upit ? `/katalog?${upit}` : '/katalog')
  }
  const stanje = stanjeIndikatora(ceka, nova)
  const opisStanja = tekstStanja(stanje, podesavanja.ukljuceno, jezik)
  const naslov = `${t.zaglavlje.sudoNaslov} — ${opisStanja} (${SUDO_PRECICA})`
  // broj „rezervisanih” stavki prijavljenog korisnika
  const uKorpi = aktivni
    ? rezervacije.filter((r) => r.korisnickoIme === aktivni.korisnickoIme && r.status === 'rezervisano').length
    : 0

  return (
    <header className="zaglavlje">
      <Link to="/" className="logo">
        <b>&gt;_</b> rootkit
      </Link>
      <form
        className="brza-pretraga"
        role="search"
        onSubmit={pretrazi}
      >
        <label htmlFor="brza-pretraga">{t.zaglavlje.brzaOznaka}</label>
        <input
          id="brza-pretraga"
          type="search"
          placeholder={t.zaglavlje.brzaMesto}
          value={pretraga}
          onChange={(e) => postaviPretragu(e.target.value)}
        />
      </form>
      <nav aria-label={t.zaglavlje.navigacija}>
        <NavLink to="/katalog">{t.zaglavlje.katalog}</NavLink>
        <NavLink to="/korpa">
          {t.zaglavlje.korpa}
          {aktivni && (
            <span className="znacka">
              <span aria-hidden="true">{uKorpi}</span>
              <span className="samo-citac"> {t.zaglavlje.stavki(uKorpi)}</span>
            </span>
          )}
        </NavLink>
        {aktivni ? (
          <NavLink to="/profil">
            {t.zaglavlje.profil} <span className="mute">({aktivni.ime})</span>
          </NavLink>
        ) : (
          <NavLink to="/prijava">{t.zaglavlje.prijava}</NavLink>
        )}
      </nav>
      <div className="jezik-prekidac" role="group" aria-label={t.prekidac.grupa}>
        <button type="button" lang="sr" className="sporedno" aria-pressed={jezik === 'sr'} aria-label={t.prekidac.srNaziv} onClick={() => promeni('sr')}>
          SR
        </button>
        <button type="button" lang="en" className="sporedno" aria-pressed={jezik === 'en'} aria-label={t.prekidac.enNaziv} onClick={() => promeni('en')}>
          EN
        </button>
      </div>
      <div className="sudo-grupa">
        <Indikator stanje={stanje} ollama={podesavanja.ukljuceno} naslov={naslov} />
        <button
          type="button"
          id={SUDO_DUGME_ID}
          className="sudo-dugme"
          aria-expanded={otvoren}
          aria-controls={PANEL_ID}
          aria-keyshortcuts="Control+K"
          title={naslov}
          onClick={() => (otvoren ? zatvori() : otvori())}
        >
          sudo
          <span className="samo-citac">{t.zaglavlje.sudoCitac(opisStanja)}</span>
        </button>
      </div>
      {/* Najava nove poruke dok je panel zatvoren (otvoren panel ima svoj aria-live). */}
      <span role="status" className="samo-citac">
        {nova && !otvoren ? t.zaglavlje.sudoNovaPoruka : ''}
      </span>
    </header>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Zaglavlje sadrži logo, brzu pretragu, navigaciju sa brojem stavki u korpi, prekidač jezika i
 * dugme „sudo” sa indikatorom. AI ga je pravio kroz više zadataka; indikator je pomeren ispred
 * dugmeta posle provere u pregledaču. Treba da razumem brzu pretragu: Enter gradi adresu preko
 * filterUAdresu i vodi na katalog. Dugme koristi aria-expanded i aria-controls za panel agenta. Pre
 * odbrane da proverim šta znači broj u značci (samo „rezervisane” stavke prijavljenog korisnika) i
 * odakle dolazi Ctrl+K.
 */

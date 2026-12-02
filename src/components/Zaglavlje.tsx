/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/09-zadatak4-izvrsilac.md, ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md, ai-log/31-zadatak9-izvrsilac.md, ai-log/42-zadatak11-izvrsilac.md, ai-log/44-zadatak11-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI pregledač. Izmenjeno u Zadatku 4 (AI izvršilac). U Zadatku 5 brza pretraga vodi na katalog. Zadatak 7: krajevi redova vraćeni na LF. Zadatak 9: dugme sudo otvara i zatvara panel agenta. Zadatak 11: indikator agenta uz dugme sudo, title sa prečicom Ctrl+K. Ispravka 1: indikator je izdvojen ispred dugmeta.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useStanje } from '../stanje/Stanje.tsx'
import { filterUAdresu } from '../services/filterUrl.ts'
import { SUDO_DUGME_ID, PANEL_ID, useAgent } from '../stanje/Agent.tsx'
import { mnozinaStavki } from './mnozina.ts'
import Indikator from './agent/Indikator.tsx'
import { stanjeIndikatora, tekstStanja } from './agent/indikatorStanje.ts'

// Tekstovi dugmeta sudo (na jednom mestu zbog prevoda).
const SUDO_NASLOV = 'sudo, asistent'
const SUDO_PRECICA = 'Ctrl+K'
const SUDO_NOVA_PORUKA = 'sudo: nova poruka'

export default function Zaglavlje() {
  const { aktivni, rezervacije } = useStanje()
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
  const opisStanja = tekstStanja(stanje, podesavanja.ukljuceno)
  const naslov = `${SUDO_NASLOV} — ${opisStanja} (${SUDO_PRECICA})`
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
        <label htmlFor="brza-pretraga">Brza pretraga po nazivu</label>
        <input
          id="brza-pretraga"
          type="search"
          placeholder="Pretraži biljke po nazivu…"
          value={pretraga}
          onChange={(e) => postaviPretragu(e.target.value)}
        />
      </form>
      <nav aria-label="Glavna navigacija">
        <NavLink to="/katalog">Katalog</NavLink>
        <NavLink to="/korpa">
          Korpa
          {aktivni && (
            <span className="znacka">
              <span aria-hidden="true">{uKorpi}</span>
              <span className="samo-citac"> {mnozinaStavki(uKorpi)}</span>
            </span>
          )}
        </NavLink>
        {aktivni ? (
          <NavLink to="/profil">
            Profil <span className="mute">({aktivni.ime})</span>
          </NavLink>
        ) : (
          <NavLink to="/prijava">Prijava</NavLink>
        )}
      </nav>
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
          <span className="samo-citac">, asistent — {opisStanja}</span>
        </button>
      </div>
      {/* Najava nove poruke dok je panel zatvoren (otvoren panel ima svoj aria-live). */}
      <span role="status" className="samo-citac">
        {nova && !otvoren ? SUDO_NOVA_PORUKA : ''}
      </span>
    </header>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/09-zadatak4-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI pregledač. Izmenjeno u Zadatku 4 (AI izvršilac).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { Link, NavLink } from 'react-router-dom'
import { useStanje } from '../stanje/Stanje.tsx'
import { mnozinaStavki } from './mnozina.ts'

export default function Zaglavlje() {
  const { aktivni, rezervacije } = useStanje()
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
        onSubmit={(e) => e.preventDefault()}
      >
        <label htmlFor="brza-pretraga">Brza pretraga po nazivu</label>
        <input
          id="brza-pretraga"
          type="search"
          placeholder="Pretraži biljke po nazivu…"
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
      <button type="button" className="sudo-dugme">
        sudo
      </button>
    </header>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

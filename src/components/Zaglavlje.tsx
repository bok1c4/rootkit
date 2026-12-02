/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { Link, NavLink } from 'react-router-dom'

export default function Zaglavlje() {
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
        <NavLink to="/korpa">Korpa</NavLink>
        <NavLink to="/prijava">Prijava</NavLink>
      </nav>
      <button type="button" className="sudo-dugme">
        sudo
      </button>
    </header>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

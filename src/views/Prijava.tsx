/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useId, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { OBJASNJENJA, razlogIzState, useNastavak } from '../components/useNastavak.ts'
import { useStanje } from '../stanje/Stanje.tsx'

export default function Prijava() {
  const { prijava, obavesti } = useStanje()
  const location = useLocation()
  const id = useId()
  const [ime, postaviIme] = useState('')
  const [lozinka, postaviLozinku] = useState('')
  const [greska, postaviGresku] = useState(false)

  // Posle uspešne prijave (i ako je korisnik već prijavljen) vodi nazad na zapamćenu stranicu; podrazumevano na profil.
  useNastavak('/profil')

  const razlog = razlogIzState(location.state)

  function posalji(e: FormEvent) {
    e.preventDefault()
    if (prijava(ime, lozinka)) {
      obavesti('Prijavljeni ste.')
      // Dalje radi useNastavak čim aktivni korisnik bude postavljen; rezervacija se ne izvršava ovde.
    } else {
      postaviGresku(true)
      postaviLozinku('') // ime ostaje, briše se samo lozinka
    }
  }

  return (
    <div className="forma-uska">
      <h1>Prijava</h1>
      {razlog && <p className="objasnjenje">{OBJASNJENJA[razlog]}</p>}

      <div className="demo-okvir">
        <p>
          <b>Demo nalog:</b> demo / demo123
        </p>
        <button
          type="button"
          className="sporedno"
          onClick={() => {
            postaviIme('demo')
            postaviLozinku('demo123')
            postaviGresku(false)
          }}
        >
          Popuni
        </button>
      </div>

      <form onSubmit={posalji} noValidate>
        {greska && (
          <p className="greska" role="alert">
            Pogrešno korisničko ime ili lozinka
          </p>
        )}
        <div className="polje">
          <label htmlFor={`${id}-ime`}>Korisničko ime</label>
          <input id={`${id}-ime`} type="text" autoComplete="username" value={ime} onChange={(e) => postaviIme(e.target.value)} />
        </div>
        <div className="polje">
          <label htmlFor={`${id}-lozinka`}>Lozinka</label>
          <input
            id={`${id}-lozinka`}
            type="password"
            autoComplete="current-password"
            value={lozinka}
            onChange={(e) => postaviLozinku(e.target.value)}
          />
        </div>
        <button type="submit">Prijavi se</button>
      </form>

      <p>
        Nemate nalog?{' '}
        <Link to="/registracija" state={location.state}>
          Registrujte se
        </Link>
      </p>
    </div>
  )
}

/* REFLEKSIJA (autor, 50–100 reči): */

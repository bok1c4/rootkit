/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { Link, useLocation } from 'react-router-dom'
import FormaKorisnika from '../components/FormaKorisnika.tsx'
import { OBJASNJENJA, razlogIzState, useNastavak } from '../components/useNastavak.ts'
import type { Korisnik } from '../models/modeli.ts'
import { useStanje } from '../stanje/Stanje.tsx'

const PRAZAN_KORISNIK: Korisnik = {
  ime: '',
  prezime: '',
  email: '',
  telefon: '',
  adresa: '',
  omiljeneVrste: [],
  korisnickoIme: '',
  lozinka: '',
}


export default function Registracija() {
  const { registracija, obavesti } = useStanje()
  const location = useLocation()

  // Registracija ujedno prijavljuje; povratak i rezervacija rade se u useNastavak (isto kao posle prijave).
  useNastavak('/profil')

  const razlog = razlogIzState(location.state)

  return (
    <div className="forma-uska">
      <h1>Registracija</h1>
      {razlog && <p className="objasnjenje">{OBJASNJENJA[razlog]}</p>}
      <p className="mute">Sva polja su obavezna.</p>
      <FormaKorisnika
        pocetno={PRAZAN_KORISNIK}
        tekstDugmeta="Registruj se"
        naSlanje={(k) => {
          const greske = registracija(k)
          if (Object.keys(greske).length === 0) obavesti(`Nalog je napravljen. Dobrodošli, ${k.ime.trim()}.`)
          return greske
        }}
      />
      <p>
        Već imate nalog?{' '}
        <Link to="/prijava" state={location.state}>
          Prijavite se
        </Link>
      </p>
    </div>
  )
}

/* REFLEKSIJA (autor, 50–100 reči): */

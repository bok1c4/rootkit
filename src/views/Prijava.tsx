/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/17-zadatak6-ispravka1.md, ai-log/37-zadatak10-ispravka1.md, ai-log/40-zavrsni-ispravke.md, ai-log/42-zadatak11-izvrsilac.md, ai-log/44-zadatak11-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI pregledač. Ispravljeno posle pregleda: objašnjenje se čita iz zapamćene namere, ne iz router state-a. Ispravka Zadatka 10: useNaslov (naslov kartice pregledača). Završne ispravke: prazno korisničko ime ili lozinka dobijaju svoje poruke uz polje. Zadatak 11: okvir „Demo nalozi” sa četiri naloga. Ispravka 1: nalozi i opis korpe se čitaju iz stanja aplikacije.
 * (4) Uočena ograničenja ili greške: pregled je našao da se namera gubi kad gost stigne na prijavu bez router state-a i da greška prijave nije označena (aria-invalid, fokus); ispravljeno.
 */

import { useId, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { OBJASNJENJA, useNastavak } from '../components/useNastavak.ts'
import { useNaslov } from '../components/useNaslov.ts'
import { procitaj } from '../services/namera.ts'
import { DEMO_KORISNICI } from '../data/demo.ts'
import { opisKorpe } from '../services/demoNalozi.ts'
import { useStanje } from '../stanje/Stanje.tsx'

// Tekstovi okvira sa demo nalozima (na jednom mestu zbog prevoda).
const DEMO_NASLOV = 'Demo nalozi'
const DEMO_POPUNI = 'Popuni'
const DEMO_POPUNI_NALOG = 'Popuni nalog'

export default function Prijava() {
  const { prijava, obavesti, korisnici, rezervacije } = useStanje()
  // Samo demo nalozi koji stvarno postoje u aplikaciji (podaci iz stanja, ne iz konstanti).
  const demoNalozi = korisnici.filter((k) => DEMO_KORISNICI.some((d) => d.korisnickoIme === k.korisnickoIme))
  useNaslov('Prijava')
  const id = useId()
  const [ime, postaviIme] = useState('')
  const [lozinka, postaviLozinku] = useState('')
  const [greska, postaviGresku] = useState(false) // pogrešni podaci
  const [imeGreska, postaviImeGresku] = useState<string | null>(null) // prazno polje
  const [lozinkaGreska, postaviLozinkuGresku] = useState<string | null>(null)
  const imePolje = useRef<HTMLInputElement>(null)
  const lozinkaPolje = useRef<HTMLInputElement>(null)
  // Objašnjenje se čita iz zapamćene namere (procitaj ne briše), pa radi i posle osvežavanja i kad gost stigne na prijavu bilo kojim linkom.
  const [razlog] = useState(() => procitaj()?.razlog)

  // Posle uspešne prijave (i ako je korisnik već prijavljen) vodi nazad na zapamćenu stranicu; podrazumevano na profil.
  useNastavak('/profil')

  function posalji(e: FormEvent) {
    e.preventDefault()
    // Prazno polje dobija svoju poruku, a ne „pogrešno ime ili lozinka”.
    const praznoIme = ime.trim() === ''
    const praznaLozinka = lozinka === ''
    postaviImeGresku(praznoIme ? 'Unesite korisničko ime.' : null)
    postaviLozinkuGresku(praznaLozinka ? 'Unesite lozinku.' : null)
    postaviGresku(false)
    if (praznoIme || praznaLozinka) {
      ;(praznoIme ? imePolje : lozinkaPolje).current?.focus()
      return
    }
    if (prijava(ime, lozinka)) {
      obavesti('Prijavljeni ste.')
      // Dalje radi useNastavak čim aktivni korisnik bude postavljen; rezervacija se ne izvršava ovde.
    } else {
      postaviGresku(true)
      postaviLozinku('') // ime ostaje, briše se samo lozinka
      lozinkaPolje.current?.focus() // fokus ide na lozinku, spremnu za novi pokušaj
    }
  }

  return (
    <div className="forma-uska">
      <h1>Prijava</h1>
      {razlog && <p className="objasnjenje">{OBJASNJENJA[razlog]}</p>}

      <div className="demo-okvir">
        <p>
          <b>{DEMO_NASLOV}</b>
        </p>
        <ul>
          {demoNalozi.map((k) => (
            <li key={k.korisnickoIme}>
              <span>
                {k.ime} {k.prezime} — {k.korisnickoIme} / {k.lozinka}{' '}
                <span className="mute">({opisKorpe(rezervacije, k.korisnickoIme)})</span>
              </span>
              <button
                type="button"
                className="sporedno"
                aria-label={`${DEMO_POPUNI_NALOG} ${k.korisnickoIme}`}
                onClick={() => {
                  postaviIme(k.korisnickoIme)
                  postaviLozinku(k.lozinka)
                  postaviGresku(false)
                  postaviImeGresku(null)
                  postaviLozinkuGresku(null)
                }}
              >
                {DEMO_POPUNI}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={posalji} noValidate>
        {greska && (
          <p id={`${id}-greska`} className="greska" role="alert">
            Pogrešno korisničko ime ili lozinka
          </p>
        )}
        <div className="polje">
          <label htmlFor={`${id}-ime`}>Korisničko ime</label>
          <input
            id={`${id}-ime`}
            ref={imePolje}
            type="text"
            autoComplete="username"
            value={ime}
            onChange={(e) => postaviIme(e.target.value)}
            aria-invalid={greska || imeGreska !== null}
            aria-describedby={imeGreska ? `${id}-ime-greska` : greska ? `${id}-greska` : undefined}
          />
          {imeGreska && (
            <p id={`${id}-ime-greska`} className="greska" role="alert">
              {imeGreska}
            </p>
          )}
        </div>
        <div className="polje">
          <label htmlFor={`${id}-lozinka`}>Lozinka</label>
          <input
            id={`${id}-lozinka`}
            ref={lozinkaPolje}
            aria-invalid={greska || lozinkaGreska !== null}
            aria-describedby={lozinkaGreska ? `${id}-lozinka-greska` : undefined}
            type="password"
            autoComplete="current-password"
            value={lozinka}
            onChange={(e) => postaviLozinku(e.target.value)}
          />
          {lozinkaGreska && (
            <p id={`${id}-lozinka-greska`} className="greska" role="alert">
              {lozinkaGreska}
            </p>
          )}
        </div>
        <button type="submit">Prijavi se</button>
      </form>

      <p>
        Nemate nalog?{' '}
        <Link to="/registracija">
          Registrujte se
        </Link>
      </p>
    </div>
  )
}

/* REFLEKSIJA (autor, 50–100 reči): */

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/17-zadatak6-ispravka1.md,
 *     ai-log/37-zadatak10-ispravka1.md, ai-log/40-zavrsni-ispravke.md,
 *     ai-log/42-zadatak11-izvrsilac.md, ai-log/44-zadatak11-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md, ai-log/52-zadatak14-ispravka1.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: objašnjenje se čita iz zapamćene namere, ne iz router
 *     state-a. Ispravka Zadatka 10: useNaslov (naslov kartice pregledača). Završne ispravke: prazno
 *     korisničko ime ili lozinka dobijaju svoje poruke uz polje. Zadatak 11: okvir „Demo nalozi” sa
 *     četiri naloga. Ispravka 1: nalozi i opis korpe se čitaju iz stanja aplikacije. Zadatak 12: UI
 *     tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da se namera gubi kad gost stigne na prijavu
 *     bez router state-a i da greška prijave nije označena (aria-invalid, fokus); ispravljeno;
 *     pregled Zadatka 11: lista demo naloga bila je iz statičkih podataka pa su stariji sačuvani
 *     podaci prikazivali naloge koji ne mogu da se prijave; ispravljeno (lista iz stanja, R36).
 */

import { useId, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useNastavak } from '../components/useNastavak.ts'
import { useNaslov } from '../components/useNaslov.ts'
import { procitaj } from '../services/namera.ts'
import { DEMO_KORISNICI } from '../data/demo.ts'
import { opisKorpe } from '../services/demoNalozi.ts'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'

export default function Prijava() {
  const { prijava, obavesti, korisnici, rezervacije } = useStanje()
  const { jezik, t } = useJezik()
  // Samo demo nalozi koji stvarno postoje u aplikaciji (podaci iz stanja, ne iz konstanti).
  const demoNalozi = korisnici.filter((k) => DEMO_KORISNICI.some((d) => d.korisnickoIme === k.korisnickoIme))
  useNaslov(t.naslovi.prijava)
  const id = useId()
  const [ime, postaviIme] = useState('')
  const [lozinka, postaviLozinku] = useState('')
  const [greska, postaviGresku] = useState(false) // pogrešni podaci
  const [imeGreska, postaviImeGresku] = useState(false) // prazno polje „korisničko ime”
  const [lozinkaGreska, postaviLozinkuGresku] = useState(false) // prazno polje „lozinka”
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
    postaviImeGresku(praznoIme)
    postaviLozinkuGresku(praznaLozinka)
    postaviGresku(false)
    if (praznoIme || praznaLozinka) {
      ;(praznoIme ? imePolje : lozinkaPolje).current?.focus()
      return
    }
    if (prijava(ime, lozinka)) {
      obavesti(t.obavestenja.prijavljeni)
      // Dalje radi useNastavak čim aktivni korisnik bude postavljen; rezervacija se ne izvršava ovde.
    } else {
      postaviGresku(true)
      postaviLozinku('') // ime ostaje, briše se samo lozinka
      lozinkaPolje.current?.focus() // fokus ide na lozinku, spremnu za novi pokušaj
    }
  }

  return (
    <div className="forma-uska">
      <h1>{t.prijava.naslov}</h1>
      {razlog && <p className="objasnjenje">{t.prijava.objasnjenja[razlog]}</p>}

      <div className="demo-okvir">
        <p>
          <b>{t.prijava.demoNaslov}</b>
        </p>
        <ul>
          {demoNalozi.map((k) => (
            <li key={k.korisnickoIme}>
              <span>
                {k.ime} {k.prezime} — {k.korisnickoIme} / {k.lozinka}{' '}
                <span className="mute">({opisKorpe(rezervacije, k.korisnickoIme, jezik)})</span>
              </span>
              <button
                type="button"
                className="sporedno"
                aria-label={t.prijava.popuniNalog(k.korisnickoIme)}
                onClick={() => {
                  postaviIme(k.korisnickoIme)
                  postaviLozinku(k.lozinka)
                  postaviGresku(false)
                  postaviImeGresku(false)
                  postaviLozinkuGresku(false)
                }}
              >
                {t.prijava.popuni}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={posalji} noValidate>
        {greska && (
          <p id={`${id}-greska`} className="greska" role="alert">
            {t.prijava.pogresno}
          </p>
        )}
        <div className="polje">
          <label htmlFor={`${id}-ime`}>{t.prijava.korisnickoIme}</label>
          <input
            id={`${id}-ime`}
            ref={imePolje}
            type="text"
            autoComplete="username"
            value={ime}
            onChange={(e) => postaviIme(e.target.value)}
            aria-invalid={greska || imeGreska}
            aria-describedby={imeGreska ? `${id}-ime-greska` : greska ? `${id}-greska` : undefined}
          />
          {imeGreska && (
            <p id={`${id}-ime-greska`} className="greska" role="alert">
              {t.prijava.unesiteIme}
            </p>
          )}
        </div>
        <div className="polje">
          <label htmlFor={`${id}-lozinka`}>{t.prijava.lozinka}</label>
          <input
            id={`${id}-lozinka`}
            ref={lozinkaPolje}
            aria-invalid={greska || lozinkaGreska}
            aria-describedby={lozinkaGreska ? `${id}-lozinka-greska` : undefined}
            type="password"
            autoComplete="current-password"
            value={lozinka}
            onChange={(e) => postaviLozinku(e.target.value)}
          />
          {lozinkaGreska && (
            <p id={`${id}-lozinka-greska`} className="greska" role="alert">
              {t.prijava.unesiteLozinku}
            </p>
          )}
        </div>
        <button type="submit">{t.prijava.prijaviSe}</button>
      </form>

      <p>
        {t.prijava.nemateNalog}{' '}
        <Link to="/registracija">{t.prijava.registrujteSe}</Link>
      </p>
    </div>
  )
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Stranica za prijavu ima demo naloge i obrazac. AI ju je napisao u Zadatku 6; pregled je našao da
 * se namera gubi bez router state-a i da greška nije označena, pa su dodati aria-invalid, fokus i
 * posebne poruke za prazna polja. Lista demo naloga sada dolazi iz stanja, ne iz konstanti. Treba
 * da razumem da posle uspešne prijave stranica ne navigira sama, nego useNastavak. Razlog se čita
 * preko procitaj(), koji ne briše nameru. Pre odbrane proveriti šta se dešava sa lozinkom posle
 * greške.
 */

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/37-zadatak10-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI pregledač. Ispravka Zadatka 10: useNaslov (naslov kartice pregledača).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FormaKorisnika from '../components/FormaKorisnika.tsx'
import { useNaslov } from '../components/useNaslov.ts'
import { useStanje } from '../stanje/Stanje.tsx'

export default function Profil() {
  const { aktivni, izmenaProfila, odjava, obavesti } = useStanje()
  const navigate = useNavigate()
  const [izmena, postaviIzmenu] = useState(false)
  useNaslov('Profil')

  // <Zasticeno> ne propušta goste, ali tip kaže da aktivni može biti null.
  if (aktivni === null) return null

  function odjaviSe() {
    navigate('/') // prvo napuštamo zaštićenu stranicu, da je <Zasticeno> ne vrati na prijavu
    odjava()
    obavesti('Odjavljeni ste.')
  }

  return (
    <div className="forma-uska">
      <h1>Profil</h1>
      {izmena ? (
        <FormaKorisnika
          pocetno={aktivni}
          tekstDugmeta="Sačuvaj"
          korisnickoImeSamoCitanje
          naOdustani={() => postaviIzmenu(false)}
          naSlanje={(k) => {
            const greske = izmenaProfila(k)
            if (Object.keys(greske).length === 0) {
              obavesti('Profil je sačuvan.')
              postaviIzmenu(false)
            }
            return greske
          }}
        />
      ) : (
        <>
          <dl className="pregled">
            <dt>Ime</dt>
            <dd>{aktivni.ime}</dd>
            <dt>Prezime</dt>
            <dd>{aktivni.prezime}</dd>
            <dt>Email</dt>
            <dd>{aktivni.email}</dd>
            <dt>Telefon</dt>
            <dd>{aktivni.telefon}</dd>
            <dt>Adresa</dt>
            <dd>{aktivni.adresa}</dd>
            <dt>Omiljene vrste</dt>
            <dd>{aktivni.omiljeneVrste.join(', ')}</dd>
            <dt>Korisničko ime</dt>
            <dd>{aktivni.korisnickoIme}</dd>
            <dt>Lozinka</dt>
            <dd>{'•'.repeat(aktivni.lozinka.length)}</dd>
          </dl>
          <div className="potvrda-dugmad">
            <button type="button" onClick={() => postaviIzmenu(true)}>
              Izmeni
            </button>
            <button type="button" className="sporedno" onClick={odjaviSe}>
              Odjavi se
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/* REFLEKSIJA (autor, 50–100 reči): */

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI pregledač. Zadatak 7 (AI izvršilac) ga je zamenio pravom korpom.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { Link } from 'react-router-dom'
import StavkaKorpe from '../components/StavkaKorpe.tsx'
import type { Rezervacija, Status } from '../models/modeli.ts'
import { formatCene } from '../services/format.ts'
import { ukupno } from '../services/rezervacije.ts'
import { useStanje } from '../stanje/Stanje.tsx'

// Redosled grupa je stalan.
const GRUPE: { status: Status; naslov: string; prazno: string }[] = [
  { status: 'rezervisano', naslov: 'Rezervisano', prazno: 'Nema rezervisanih stavki.' },
  { status: 'pristiglo', naslov: 'Pristiglo', prazno: 'Nema pristiglih stavki.' },
  { status: 'otkazano', naslov: 'Otkazano', prazno: 'Nema otkazanih stavki.' },
]

// Korpa je iza <Zasticeno>, pa je korisnik ovde uvek prijavljen; provera ispod je samo za tipove.
export default function Korpa() {
  const { aktivni, rezervacije, biljke } = useStanje()
  if (!aktivni) return null

  const moje: Rezervacija[] = rezervacije.filter((r) => r.korisnickoIme === aktivni.korisnickoIme)

  if (moje.length === 0) {
    return (
      <>
        <h1>Korpa rezervacija</h1>
        <div className="prazno">
          <p>
            <b>Korpa je prazna.</b> Još niste rezervisali nijednu biljku.
          </p>
          <p>
            <Link to="/katalog">Pogledajte katalog</Link> i rezervišite prvu biljku.
          </p>
        </div>
      </>
    )
  }

  return (
    <>
      <h1>Korpa rezervacija</h1>

      {GRUPE.map((g) => {
        const stavke = moje.filter((r) => r.status === g.status)
        return (
          <section key={g.status} className="grupa-stavki">
            <h2>
              {g.naslov} ({stavke.length})
            </h2>
            {stavke.length === 0 ? (
              <p className="mute">{g.prazno}</p>
            ) : (
              <ul className="stavke">
                {stavke.map((r) => {
                  const biljka = biljke.find((b) => b.id === r.biljkaId)
                  return biljka ? <StavkaKorpe key={r.id} rezervacija={r} biljka={biljka} /> : null
                })}
              </ul>
            )}
          </section>
        )
      })}

      <div className="ukupno">
        <p className="ukupno-iznos">Ukupno za rezervisano: {formatCene(ukupno(rezervacije, aktivni.korisnickoIme, biljke))}</p>
        <p className="mute">U zbir ulaze samo rezervisane stavke; pristigle i otkazane stavke se ne računaju.</p>
      </div>
    </>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

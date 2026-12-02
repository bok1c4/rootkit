/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md, ai-log/23-zadatak7-ispravka1.md, ai-log/37-zadatak10-ispravka1.md, ai-log/40-zavrsni-ispravke.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI pregledač. Zadatak 7 (AI izvršilac) ga je zamenio pravom korpom. Ispravka posle pregleda: broj u naslovu grupe broji samo prikazane stavke; fokus posle akcije ide na naslov grupe. Ispravka Zadatka 10: useNaslov (naslov kartice pregledača). Završne ispravke: posle brisanja poslednje stavke fokus ide na h1.
 * (4) Uočena ograničenja ili greške: pregled Zadatka 7: posle otkazivanja i brisanja fokus je padao na body; ispravljeno; sitno, nije ispravljeno: posle brisanja poslednje stavke fokus nema cilj (prazna korpa).
 */

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import StavkaKorpe from '../components/StavkaKorpe.tsx'
import { useNaslov } from '../components/useNaslov.ts'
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
  useNaslov('Korpa')

  // Pravilo za fokus: kad akcija ukloni dugme koje je imalo fokus (otkazi, obriši, „demo”),
  // fokus ide na naslov grupe u koju je stavka otišla (kod brisanja: grupe iz koje je otišla).
  const [fokusGrupa, postaviFokusGrupu] = useState<Status | null>(null)
  const naslovi = useRef<Partial<Record<Status, HTMLHeadingElement | null>>>({})
  const glavniNaslov = useRef<HTMLHeadingElement>(null) // kad nema nijedne stavke, fokus ide na h1
  useEffect(() => {
    if (fokusGrupa === null) return
    ;(naslovi.current[fokusGrupa] ?? glavniNaslov.current)?.focus()
    postaviFokusGrupu(null)
  }, [fokusGrupa])

  if (!aktivni) return null

  const moje: Rezervacija[] = rezervacije.filter((r) => r.korisnickoIme === aktivni.korisnickoIme)

  if (moje.length === 0) {
    return (
      <>
        <h1 tabIndex={-1} ref={glavniNaslov}>
          Korpa rezervacija
        </h1>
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
      <h1 tabIndex={-1} ref={glavniNaslov}>
        Korpa rezervacija
      </h1>

      {GRUPE.map((g) => {
        // samo stavke čija biljka postoji: broj u naslovu i spisak se uvek slažu
        const stavke = moje
          .filter((r) => r.status === g.status)
          .flatMap((r) => {
            const biljka = biljke.find((b) => b.id === r.biljkaId)
            return biljka ? [{ r, biljka }] : []
          })
        return (
          <section key={g.status} className="grupa-stavki">
            <h2 tabIndex={-1} ref={(el) => { naslovi.current[g.status] = el }}>
              {g.naslov} ({stavke.length})
            </h2>
            {stavke.length === 0 ? (
              <p className="mute">{g.prazno}</p>
            ) : (
              <ul className="stavke">
                {stavke.map(({ r, biljka }) => (
                  <StavkaKorpe key={r.id} rezervacija={r} biljka={biljka} naFokus={postaviFokusGrupu} />
                ))}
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

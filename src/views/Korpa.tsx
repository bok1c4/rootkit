/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/23-zadatak7-ispravka1.md, ai-log/37-zadatak10-ispravka1.md,
 *     ai-log/40-zavrsni-ispravke.md, ai-log/46-zadatak12-izvrsilac.md,
 *     ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI
 *     pregledač. Zadatak 7 (AI izvršilac) ga je zamenio pravom korpom. Ispravka posle pregleda:
 *     broj u naslovu grupe broji samo prikazane stavke; fokus posle akcije ide na naslov grupe.
 *     Ispravka Zadatka 10: useNaslov (naslov kartice pregledača). Završne ispravke: posle brisanja
 *     poslednje stavke fokus ide na h1. Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t),
 *     prikaz na srpskom i engleskom. Drugi završni pregled: ažuriran opis ograničenja (4): fokus
 *     posle brisanja poslednje stavke je ispravljen u prvom završnom talasu.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 7: posle otkazivanja i brisanja fokus je padao
 *     na body; ispravljeno; posle brisanja poslednje stavke fokus ide na naslov stranice
 *     (ispravljeno u prvom završnom talasu).
 */

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import StavkaKorpe from '../components/StavkaKorpe.tsx'
import { useNaslov } from '../components/useNaslov.ts'
import type { Rezervacija, Status } from '../models/modeli.ts'
import { formatCene } from '../services/format.ts'
import { ukupno } from '../services/rezervacije.ts'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'

// Redosled grupa je stalan; naslovi i poruke za praznu grupu su u rečniku.
const GRUPE: Status[] = ['rezervisano', 'pristiglo', 'otkazano']

// Korpa je iza <Zasticeno>, pa je korisnik ovde uvek prijavljen; provera ispod je samo za tipove.
export default function Korpa() {
  const { aktivni, rezervacije, biljke } = useStanje()
  const { jezik, t } = useJezik()
  useNaslov(t.korpa.naslovStranice)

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
          {t.korpa.naslov}
        </h1>
        <div className="prazno">
          <p>
            <b>{t.korpa.praznaNaslov}</b> {t.korpa.praznaTekst}
          </p>
          <p>
            <Link to="/katalog">{t.korpa.praznaLink}</Link>
            {t.korpa.praznaKraj}
          </p>
        </div>
      </>
    )
  }

  return (
    <>
      <h1 tabIndex={-1} ref={glavniNaslov}>
        {t.korpa.naslov}
      </h1>

      {GRUPE.map((status) => {
        // samo stavke čija biljka postoji: broj u naslovu i spisak se uvek slažu
        const stavke = moje
          .filter((r) => r.status === status)
          .flatMap((r) => {
            const biljka = biljke.find((b) => b.id === r.biljkaId)
            return biljka ? [{ r, biljka }] : []
          })
        return (
          <section key={status} className="grupa-stavki">
            <h2 tabIndex={-1} ref={(el) => { naslovi.current[status] = el }}>
              {t.korpa.grupe[status]} ({stavke.length})
            </h2>
            {stavke.length === 0 ? (
              <p className="mute">{t.korpa.praznaGrupa[status]}</p>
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
        <p className="ukupno-iznos">{t.korpa.ukupno}: {formatCene(ukupno(rezervacije, aktivni.korisnickoIme, biljke), jezik)}</p>
        <p className="mute">{t.korpa.ukupnoHint}</p>
      </div>
    </>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Korpa prikazuje rezervacije prijavljenog korisnika u tri grupe (rezervisano, pristiglo, otkazano)
 * i ukupan iznos. AI ju je napravio u Zadatku 7; pregled je našao da fokus posle akcije pada na
 * body, pa sada ide na naslov grupe, a posle brisanja poslednje stavke na h1. Treba da razumem
 * stanje fokusGrupa i refove na naslove, koje useEffect fokusira. Naslovi imaju tabIndex -1 da bi
 * mogli da prime fokus. Pre odbrane da proverim zašto ukupno() sabira samo „rezervisano”.
 */

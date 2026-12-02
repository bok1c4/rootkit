/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/21-zadatak7-izvrsilac.md, ai-log/23-zadatak7-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 7 iz plana; pregleda ga AI pregledač. Ispravka: useModalniDijalog i PoljePreuzimanja.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useId, useState, type FormEvent } from 'react'
import type { Biljka, Preuzimanje, Rezervacija } from '../models/modeli.ts'
import { proveriKolicinu } from '../services/rezervacije.ts'
import { useStanje } from '../stanje/Stanje.tsx'
import PoljePreuzimanja from './PoljePreuzimanja.tsx'
import { useModalniDijalog } from './useModalniDijalog.ts'

interface Props {
  rezervacija: Rezervacija
  biljka: Biljka
  naZatvori: () => void
}

// Izmena „rezervisane” stavke: količina, preuzimanje, napomena. Roditelj je montira i skida (isto kao DijalogRezervacije).
export default function DijalogIzmene({ rezervacija, biljka, naZatvori }: Props) {
  const { aktivni, izmeni, obavesti } = useStanje()
  const { ref, naCancel } = useModalniDijalog(naZatvori) // Escape je isto što i „Odustani”
  const naslovId = useId()
  const kolicinaId = useId()
  const kolicinaGreskaId = useId()
  const napomenaId = useId()

  const [kolicina, postaviKolicinu] = useState(String(rezervacija.kolicina))
  const [preuzimanje, postaviPreuzimanje] = useState<Preuzimanje>(rezervacija.preuzimanje)
  const [napomena, postaviNapomenu] = useState(rezervacija.napomena)

  const greskaKolicine = proveriKolicinu(kolicina)

  function naSlanje(e: FormEvent) {
    e.preventDefault()
    if (greskaKolicine !== null) return
    const k = Number(kolicina)
    izmeni(rezervacija.id, { kolicina: k, preuzimanje, napomena: napomena.trim() })
    naZatvori()
    obavesti(`Izmenjeno: ${biljka.naziv} × ${k}`)
  }

  return (
    <dialog
      ref={ref}
      className="potvrda dijalog-rezervacije"
      aria-labelledby={naslovId}
      onCancel={naCancel}
    >
      <form onSubmit={naSlanje} noValidate>
        <h2 id={naslovId}>Izmena rezervacije: {biljka.naziv}</h2>

        <div className="polje">
          <label htmlFor={kolicinaId}>Količina</label>
          <input
            id={kolicinaId}
            type="number"
            min={1}
            max={99}
            step={1}
            value={kolicina}
            onChange={(e) => postaviKolicinu(e.target.value)}
            aria-invalid={greskaKolicine !== null}
            aria-describedby={greskaKolicine ? kolicinaGreskaId : undefined}
          />
          {greskaKolicine && (
            <p id={kolicinaGreskaId} className="greska" role="alert">
              {greskaKolicine}
            </p>
          )}
        </div>

        <PoljePreuzimanja vrednost={preuzimanje} naPromenu={postaviPreuzimanje} adresa={aktivni?.adresa ?? ''} />

        <div className="polje">
          <label htmlFor={napomenaId}>Napomena (nije obavezna)</label>
          <textarea id={napomenaId} rows={3} value={napomena} onChange={(e) => postaviNapomenu(e.target.value)} />
        </div>

        <div className="potvrda-dugmad">
          <button type="button" className="sporedno" onClick={naZatvori}>
            Odustani
          </button>
          <button type="submit">Sačuvaj izmene</button>
        </div>
      </form>
    </dialog>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

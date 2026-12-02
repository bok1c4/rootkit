/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/21-zadatak7-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 7 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { Biljka, Preuzimanje, Rezervacija } from '../models/modeli.ts'
import { proveriKolicinu } from '../services/rezervacije.ts'
import { useStanje } from '../stanje/Stanje.tsx'

interface Props {
  rezervacija: Rezervacija
  biljka: Biljka
  naZatvori: () => void
}

// Izmena „rezervisane” stavke: količina, preuzimanje, napomena. Roditelj je montira i skida (isto kao DijalogRezervacije).
export default function DijalogIzmene({ rezervacija, biljka, naZatvori }: Props) {
  const { aktivni, izmeni, obavesti } = useStanje()
  const ref = useRef<HTMLDialogElement>(null)
  const naslovId = useId()
  const kolicinaId = useId()
  const kolicinaGreskaId = useId()
  const adresaId = useId()
  const napomenaId = useId()
  const ime = useId() // ime grupe radio dugmadi

  const [kolicina, postaviKolicinu] = useState(String(rezervacija.kolicina))
  const [preuzimanje, postaviPreuzimanje] = useState<Preuzimanje>(rezervacija.preuzimanje)
  const [napomena, postaviNapomenu] = useState(rezervacija.napomena)

  useEffect(() => {
    const dijalog = ref.current
    if (!dijalog) return
    const otvorio = document.activeElement as HTMLElement | null // fokus se vraća na dugme koje je otvorilo dijalog
    if (!dijalog.open) dijalog.showModal()
    return () => {
      dijalog.close()
      otvorio?.focus()
    }
  }, [])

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
      onCancel={(e) => {
        e.preventDefault() // Escape je isto što i „Odustani”
        naZatvori()
      }}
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

        <fieldset className="polje grupa" aria-describedby={adresaId}>
          <legend>Preuzimanje</legend>
          <label className="red">
            <input type="radio" name={ime} value="dostava" checked={preuzimanje === 'dostava'} onChange={() => postaviPreuzimanje('dostava')} />
            Dostava
          </label>
          <label className="red">
            <input type="radio" name={ime} value="licno" checked={preuzimanje === 'licno'} onChange={() => postaviPreuzimanje('licno')} />
            Lično preuzimanje
          </label>
          <p id={adresaId} className="mute">
            {preuzimanje === 'licno'
              ? 'Biljku preuzimate lično u prodavnici.'
              : `Adresa za dostavu (iz profila): ${aktivni?.adresa ?? ''}`}
          </p>
        </fieldset>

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

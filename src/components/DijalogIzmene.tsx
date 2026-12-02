/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/21-zadatak7-izvrsilac.md, ai-log/23-zadatak7-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 7 iz plana; pregleda ga AI
 *     pregledač. Ispravka: useModalniDijalog i PoljePreuzimanja. Zadatak 12: UI tekstovi prebačeni
 *     u rečnik (useJezik/t), prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useId, useState, type FormEvent } from 'react'
import type { Biljka, Preuzimanje, Rezervacija } from '../models/modeli.ts'
import { poruka } from '../i18n/index.ts'
import { proveriKolicinu } from '../services/rezervacije.ts'
import { useJezik } from '../stanje/Jezik.tsx'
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
  const { t } = useJezik()
  const { ref, naCancel } = useModalniDijalog(naZatvori) // Escape je isto što i „Odustani”
  const naslovId = useId()
  const kolicinaId = useId()
  const kolicinaGreskaId = useId()
  const napomenaId = useId()

  const [kolicina, postaviKolicinu] = useState(String(rezervacija.kolicina))
  const [preuzimanje, postaviPreuzimanje] = useState<Preuzimanje>(rezervacija.preuzimanje)
  const [napomena, postaviNapomenu] = useState(rezervacija.napomena)

  const kljucGreske = proveriKolicinu(kolicina)
  const greskaKolicine = kljucGreske !== null ? poruka(t, kljucGreske) : null

  function naSlanje(e: FormEvent) {
    e.preventDefault()
    if (kljucGreske !== null) return
    const k = Number(kolicina)
    izmeni(rezervacija.id, { kolicina: k, preuzimanje, napomena: napomena.trim() })
    naZatvori()
    obavesti(t.obavestenja.izmenjeno(biljka.naziv, k))
  }

  return (
    <dialog
      ref={ref}
      className="potvrda dijalog-rezervacije"
      aria-labelledby={naslovId}
      onCancel={naCancel}
    >
      <form onSubmit={naSlanje} noValidate>
        <h2 id={naslovId}>{t.dijalozi.izmenaNaslov(biljka.naziv)}</h2>

        <div className="polje">
          <label htmlFor={kolicinaId}>{t.dijalozi.kolicina}</label>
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
          <label htmlFor={napomenaId}>{t.dijalozi.napomena}</label>
          <textarea id={napomenaId} rows={3} value={napomena} onChange={(e) => postaviNapomenu(e.target.value)} />
        </div>

        <div className="potvrda-dugmad">
          <button type="button" className="sporedno" onClick={naZatvori}>
            {t.dijalozi.odustani}
          </button>
          <button type="submit">{t.dijalozi.sacuvajIzmene}</button>
        </div>
      </form>
    </dialog>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Dijalog omogućava izmenu rezervisane stavke: količine, načina preuzimanja i napomene. AI ga je
 * napisao u Zadatku 7, a posle pregleda su modalno ponašanje i izbor preuzimanja izdvojeni u
 * useModalniDijalog i PoljePreuzimanja. Treba da objasnim kako količina ostaje tekst u stanju dok
 * proveriKolicinu ne vrati null, i kako aria-invalid i aria-describedby povezuju polje sa porukom o
 * grešci. Pre odbrane da proverim da li bih znao da dodam novo polje u ovaj dijalog, uključujući i
 * tekst u rečniku.
 */

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/21-zadatak7-izvrsilac.md, ai-log/23-zadatak7-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 7 iz plana; pregleda ga AI
 *     pregledač. Ispravka: useModalniDijalog. Zadatak 12: UI tekstovi prebačeni u rečnik
 *     (useJezik/t), prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useId, useState, type FormEvent } from 'react'
import type { Biljka, Rezervacija } from '../models/modeli.ts'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'
import Ocena from './Ocena.tsx'
import { useModalniDijalog } from './useModalniDijalog.ts'

interface Props {
  rezervacija: Rezervacija
  biljka: Biljka
  naZatvori: () => void
}

// Ocena „pristigle” stavke: izbor 1–5 i tekst. Dok ocena nije izabrana, „Sačuvaj ocenu” je isključeno, a razlog se vidi.
export default function DijalogOcene({ rezervacija, biljka, naZatvori }: Props) {
  const { oceni, obavesti } = useStanje()
  const { t } = useJezik()
  const { ref, naCancel } = useModalniDijalog(naZatvori) // Escape je isto što i „Odustani”
  const naslovId = useId()
  const tekstId = useId()
  const razlogId = useId()

  const [ocena, postaviOcenu] = useState(0) // 0 = još nije izabrana
  const [tekst, postaviTekst] = useState('')

  function naSlanje(e: FormEvent) {
    e.preventDefault()
    if (ocena === 0) return
    oceni(rezervacija.id, ocena, tekst.trim())
    naZatvori()
    obavesti(t.obavestenja.ocenaSacuvana(biljka.naziv, ocena))
  }

  return (
    <dialog
      ref={ref}
      className="potvrda dijalog-rezervacije"
      aria-labelledby={naslovId}
      onCancel={naCancel}
    >
      <form onSubmit={naSlanje} noValidate>
        <h2 id={naslovId}>{t.dijalozi.ocenaNaslov(biljka.naziv)}</h2>

        <div className="polje">
          <Ocena izbor vrednost={ocena} naPromenu={postaviOcenu} />
        </div>

        <div className="polje">
          <label htmlFor={tekstId}>{t.dijalozi.komentar}</label>
          <textarea id={tekstId} rows={3} value={tekst} onChange={(e) => postaviTekst(e.target.value)} />
        </div>

        {ocena === 0 && (
          <p id={razlogId} className="hint">
            {t.dijalozi.ocenaHint}
          </p>
        )}

        <div className="potvrda-dugmad">
          <button type="button" className="sporedno" onClick={naZatvori}>
            {t.dijalozi.odustani}
          </button>
          <button type="submit" disabled={ocena === 0} aria-describedby={ocena === 0 ? razlogId : undefined}>
            {t.dijalozi.sacuvajOcenu}
          </button>
        </div>
      </form>
    </dialog>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Dijalog služi da korisnik oceni „pristiglu” stavku ocenom 1–5 i komentarom. AI ga je generisao u
 * Zadatku 7; posle pregleda koristi useModalniDijalog umesto sopstvenog koda. Treba da razumem
 * zašto je ocena 0 znak „još nije izabrana”, pa je dugme „Sačuvaj ocenu” onemogućeno, a razlog se
 * čita preko aria-describedby. Pre odbrane da proverim kako se komentar čuva kroz oceni() u
 * kontekstu i šta bi se desilo ako tekst ostane prazan, jer sam to samo pročitao.
 */

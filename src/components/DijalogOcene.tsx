/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/21-zadatak7-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 7 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { Biljka, Rezervacija } from '../models/modeli.ts'
import { useStanje } from '../stanje/Stanje.tsx'
import Ocena from './Ocena.tsx'

interface Props {
  rezervacija: Rezervacija
  biljka: Biljka
  naZatvori: () => void
}

// Ocena „pristigle” stavke: izbor 1–5 i tekst. Dok ocena nije izabrana, „Sačuvaj ocenu” je isključeno, a razlog se vidi.
export default function DijalogOcene({ rezervacija, biljka, naZatvori }: Props) {
  const { oceni, obavesti } = useStanje()
  const ref = useRef<HTMLDialogElement>(null)
  const naslovId = useId()
  const tekstId = useId()
  const razlogId = useId()

  const [ocena, postaviOcenu] = useState(0) // 0 = još nije izabrana
  const [tekst, postaviTekst] = useState('')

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

  function naSlanje(e: FormEvent) {
    e.preventDefault()
    if (ocena === 0) return
    oceni(rezervacija.id, ocena, tekst.trim())
    naZatvori()
    obavesti(`Ocena sačuvana: ${biljka.naziv} · ${ocena} / 5`)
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
        <h2 id={naslovId}>Ocena: {biljka.naziv}</h2>

        <div className="polje">
          <Ocena izbor vrednost={ocena} naPromenu={postaviOcenu} />
        </div>

        <div className="polje">
          <label htmlFor={tekstId}>Komentar (nije obavezan)</label>
          <textarea id={tekstId} rows={3} value={tekst} onChange={(e) => postaviTekst(e.target.value)} />
        </div>

        {ocena === 0 && (
          <p id={razlogId} className="hint">
            Izaberite ocenu od 1 do 5 da biste mogli da je sačuvate.
          </p>
        )}

        <div className="potvrda-dugmad">
          <button type="button" className="sporedno" onClick={naZatvori}>
            Odustani
          </button>
          <button type="submit" disabled={ocena === 0} aria-describedby={ocena === 0 ? razlogId : undefined}>
            Sačuvaj ocenu
          </button>
        </div>
      </form>
    </dialog>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

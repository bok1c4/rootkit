/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useEffect, useId, useRef } from 'react'

interface Props {
  naslov: string
  pitanje: string
  potvrdi: () => void
  otkazi: () => void
  tekstPotvrde?: string
  tekstOtkazivanja?: string
}

// Roditelj je montira kad treba pitati i skida je u potvrdi/otkazi; dok je montirana, otvorena je kao modalni dijalog.
export default function Potvrda({
  naslov,
  pitanje,
  potvrdi,
  otkazi,
  tekstPotvrde = 'Potvrdi',
  tekstOtkazivanja = 'Otkaži',
}: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const naslovId = useId()
  const pitanjeId = useId()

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

  return (
    <dialog
      ref={ref}
      className="potvrda"
      aria-labelledby={naslovId}
      aria-describedby={pitanjeId}
      onCancel={(e) => {
        e.preventDefault() // Escape: roditelj odlučuje, i to je isto što i „Otkaži”
        otkazi()
      }}
    >
      <h2 id={naslovId}>{naslov}</h2>
      <p id={pitanjeId}>{pitanje}</p>
      <div className="potvrda-dugmad">
        <button type="button" className="sporedno" onClick={otkazi}>
          {tekstOtkazivanja}
        </button>
        <button type="button" onClick={potvrdi}>
          {tekstPotvrde}
        </button>
      </div>
    </dialog>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/23-zadatak7-ispravka1.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 7 (ispravka posle pregleda:
 *     izdvojeno iz ponovljenog koda dijaloga); pregleda ga AI pregledač.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da se isti kod za modalni dijalog i
 *     preuzimanje ponavlja u više fajlova; izdvojeno.
 */

import { useEffect, useRef, type SyntheticEvent } from 'react'

// Zajedničko za sve dijaloge: otvara se kao modalni kad se montira, na kraju se zatvara i fokus se vraća na dugme koje ga je otvorilo.
// Escape se pretvara u isti poziv kao „Odustani” (naOdustani), da roditelj odluči šta se dešava.
export function useModalniDijalog(naOdustani: () => void) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dijalog = ref.current
    if (!dijalog) return
    const otvorio = document.activeElement as HTMLElement | null
    if (!dijalog.open) dijalog.showModal()
    return () => {
      dijalog.close()
      otvorio?.focus()
    }
  }, [])

  function naCancel(e: SyntheticEvent) {
    e.preventDefault()
    naOdustani()
  }

  return { ref, naCancel }
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj hook je zajednički za sve dijaloge: pri montiranju poziva showModal(), pri skidanju zatvara
 * dijalog i vraća fokus na element koji ga je otvorio. Pregled je našao da se isti kod ponavlja u
 * više fajlova, pa ga je AI izdvojio. Treba da razumem funkciju čišćenja u useEffect-u i zašto se
 * document.activeElement pamti pre otvaranja. Događaj cancel (Escape) dobija preventDefault, pa
 * roditelj odlučuje šta se dešava. Pre odbrane da proverim zašto je niz zavisnosti prazan.
 */

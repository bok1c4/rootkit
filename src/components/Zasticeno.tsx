/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/17-zadatak6-ispravka1.md,
 *     ai-log/19-zadatak6-ispravka2.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: razlog ide u zapamćenu nameru; odjava ne vraća na
 *     prijavu. Ispravka 2 posle pregleda: odjava van profila vodi na početnu umesto na praznu
 *     stranicu.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da odjava sa /profil šalje na prijavu i
 *     ostavlja zapamćenu nameru; ispravljeno; pregled je našao praznu zaštićenu stranicu posle
 *     odjave koja nije „Odjavi se” (npr. Vrati demo podatke); ispravljeno.
 */

import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { zapamti } from '../services/namera.ts'
import { useStanje } from '../stanje/Stanje.tsx'
import type { Razlog } from '../services/namera.ts'

// Okružuje stranice koje traže prijavu. Gost se šalje na /prijava, a posle prijave se vraća ovamo.
export default function Zasticeno({ razlog, children }: { razlog: Razlog; children: ReactNode }) {
  const { aktivni } = useStanje()
  const location = useLocation()
  const navigate = useNavigate()
  // Dva slučaja kad nema prijavljenog korisnika:
  //  - gost je otvorio zaštićenu stranicu: pamtimo gde je hteo i vodimo ga na prijavu;
  //  - korisnik je bio prijavljen pa se odjavio (ili su vraćeni demo podaci): ništa ne pamtimo, vodimo ga na početnu.
  // U oba slučaja se preusmerava, pa prazna stranica nikad ne ostaje.
  const bioPrijavljen = useRef(aktivni !== null)

  useEffect(() => {
    if (aktivni !== null) return
    if (bioPrijavljen.current) {
      navigate('/', { replace: true })
      return
    }
    zapamti({ putanja: location.pathname + location.search, razlog })
    navigate('/prijava', { replace: true })
  }, [aktivni, location.pathname, location.search, navigate, razlog])

  return aktivni === null ? null : <>{children}</>
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Zasticeno okružuje stranice koje traže prijavu (korpa, profil). AI ga je napisao u Zadatku 6;
 * pregled je našao da odjava sa profila vraća na prijavu uz zapamćenu nameru i da posle odjave
 * ostaje prazna stranica, što je ispravljeno. Treba da razumem ref bioPrijavljen: razlikuje gosta,
 * koji se pamti i šalje na /prijava, od korisnika koji se odjavio i ide na početnu. Preusmeravanje
 * je u useEffect-u, a ne u renderu. Pre odbrane da objasnim zašto komponenta vraća null.
 */

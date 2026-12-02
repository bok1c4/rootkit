/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/17-zadatak6-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI pregledač. Ispravljeno posle pregleda: razlog ide u zapamćenu nameru; odjava ne vraća na prijavu.
 * (4) Uočena ograničenja ili greške: pregled je našao da odjava sa /profil šalje na prijavu i ostavlja zapamćenu nameru; ispravljeno.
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
  // Ako je korisnik bio prijavljen kad je stranica otvorena, a sad ga nema, to je odjava (korisnik odlazi na početnu):
  // tada ne vraćamo na prijavu i ne pamtimo ništa. Redirect važi samo za gosta koji je ovde stigao kao gost.
  const bioPrijavljen = useRef(aktivni !== null)

  useEffect(() => {
    if (aktivni !== null || bioPrijavljen.current) return
    zapamti({ putanja: location.pathname + location.search, razlog })
    navigate('/prijava', { replace: true })
  }, [aktivni, location.pathname, location.search, navigate, razlog])

  return aktivni === null ? null : <>{children}</>
}

/* REFLEKSIJA (autor, 50–100 reči): */

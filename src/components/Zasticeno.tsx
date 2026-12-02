/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useEffect, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { zapamti } from '../services/namera.ts'
import { useStanje } from '../stanje/Stanje.tsx'
import type { Razlog } from './useNastavak.ts'

// Okružuje stranice koje traže prijavu. Gost se šalje na /prijava, a posle prijave se vraća ovamo.
export default function Zasticeno({ razlog, children }: { razlog: Razlog; children: ReactNode }) {
  const { aktivni } = useStanje()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (aktivni !== null) return
    zapamti({ putanja: location.pathname + location.search })
    navigate('/prijava', { replace: true, state: { razlog } })
  }, [aktivni, location.pathname, location.search, navigate, razlog])

  return aktivni === null ? null : <>{children}</>
}

/* REFLEKSIJA (autor, 50–100 reči): */

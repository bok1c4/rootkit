/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/46-zadatak12-izvrsilac.md, ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 12 (srpska i engleska verzija);
 *     pregleda ga AI pregledač. Drugi završni pregled: ažuriran opis ograničenja (4).
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: već prikazana obaveštenja i stare poruke agenta zadržavaju
 *     jezik na kome su nastali kad se jezik promeni (namerno ograničenje, opisano u ODBRANA.md,
 *     odeljak 11).
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { recnici, type Jezik, type Recnik } from '../i18n/index.ts'
import { sacuvajJezik, ucitajJezik } from '../services/skladiste.ts'

interface JezikVrednost {
  jezik: Jezik
  t: Recnik // rečnik izabranog jezika: const { t } = useJezik(), pa t.korpa.naslov
  promeni(j: Jezik): void
}

const JezikKontekst = createContext<JezikVrednost | null>(null)

// Mali kontekst: izabrani jezik se pamti u localStorage-u, a oznaka jezika dokumenta (lang) prati izbor.
export function JezikProvider({ children }: { children: ReactNode }) {
  const [jezik, postaviJezik] = useState<Jezik>(ucitajJezik)

  useEffect(() => {
    document.documentElement.lang = recnici[jezik].htmlLang
  }, [jezik])

  const promeni = useCallback((j: Jezik) => {
    postaviJezik(j)
    sacuvajJezik(j)
  }, [])

  const vrednost = useMemo(() => ({ jezik, t: recnici[jezik], promeni }), [jezik, promeni])
  return <JezikKontekst.Provider value={vrednost}>{children}</JezikKontekst.Provider>
}

export function useJezik(): JezikVrednost {
  const v = useContext(JezikKontekst)
  if (v === null) throw new Error('useJezik se mora koristiti unutar <JezikProvider>.')
  return v
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj kontekst čuva izabrani jezik (srpski ili engleski), pamti ga u localStorage-u i postavlja
 * lang atribut dokumenta. AI ga je napisao u Zadatku 12. Treba da razumem obrazac konteksta:
 * createContext, Provider sa useMemo vrednošću, i hook useJezik koji baca grešku van providera.
 * Stabilna promeni funkcija (useCallback) sprečava nepotrebno renderovanje potrošača. Pre odbrane
 * da proverim namerno ograničenje: već prikazana obaveštenja i stare poruke agenta zadržavaju jezik
 * na kom su nastali, što je opisano u ODBRANA.md, odeljak 11.
 */

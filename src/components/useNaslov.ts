/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/37-zadatak10-ispravka1.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u ispravci Zadatka 10 posle pregleda;
 *     pregleda ga AI pregledač.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useEffect } from 'react'

// Naslov kartice pregledača: „Katalog — Rootkit”. Svaka stranica ga postavlja pri prikazu.
export function useNaslov(naslov: string): void {
  useEffect(() => {
    document.title = `${naslov} — Rootkit`
  }, [naslov])
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Hook postavlja naslov kartice pregledača u obliku „Katalog — Rootkit” i koristi ga svaka
 * stranica. AI ga je dodao u ispravci Zadatka 10 posle pregleda, bez uočenih ograničenja. Treba da
 * razumem da je postavljanje document.title sporedni efekat, pa ide u useEffect, a niz zavisnosti
 * [naslov] ga pokreće samo kad se naslov promeni. Naslov je bitan za korisnike čitača ekrana. Pre
 * odbrane da proverim kako se naslov menja pri promeni jezika, jer se tekst uzima iz rečnika.
 */

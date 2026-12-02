/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/27-zadatak8-ispravka1.md,
 *     ai-log/48-zadatak13-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 8 iz plana; pregleda ga AI
 *     pregledač. Ispravka 1: ime korisnika; Ollama ne sme da potvrdi, zada količinu ili
 *     preuzimanje. Zadatak 13: okolina.jezik; upozorenje Ollame iz rečnika agenta; jezik se
 *     prosleđuje agentu i Ollami.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 8: ime korisnika nije stizalo do agenta, a
 *     Ollama je mogla da potvrdi rezervaciju; ispravljeno.
 */

import type { Biljka } from '../models/modeli.ts'
import type { Odgovor, StanjeAgenta } from '../models/agent.ts'
import { agentRecnici, type Jezik } from '../i18n/index.ts'
import { prepoznajPravilima } from './agent/pravila.ts'
import { sledeciKorak } from './agent/korak.ts'
import { prepoznajOllamom } from './agent/ollama.ts'

export interface Okolina {
  stanje: StanjeAgenta
  biljke: Biljka[]
  prijavljen: boolean
  ime?: string
  jezik?: Jezik // jezik interfejsa: na njemu sudo piše odgovore (biljke u okolini treba da su na istom jeziku)
  ollama?: { adresa: string; model: string }
}

export interface Ishod {
  stanje: StanjeAgenta
  odgovori: Odgovor[]
  upozorenje?: string
}

// Ulaz agenta, kao na vežbama: poruka → namera → novo stanje i odgovori (na jeziku interfejsa).
// Prvo pravila; Ollama samo ako je uključena i pravila nisu razumela poruku.
async function handleUserInput(poruka: string, okolina: Okolina): Promise<Ishod> {
  const jezik = okolina.jezik ?? 'sr'
  let namera = prepoznajPravilima(poruka, okolina.stanje, okolina.biljke)
  let upozorenje: string | undefined
  if (namera.intent === 'nlu_fallback' && okolina.ollama && poruka.trim() !== '') {
    try {
      namera = await prepoznajOllamom(poruka, okolina.stanje, okolina.biljke, okolina.ollama.adresa, okolina.ollama.model, jezik)
      // Bezbednost: model ne sme da potvrdi rezervaciju niti da zada njene podatke; to rade samo pravila.
      if (namera.intent === 'confirm' || namera.intent === 'quantity' || namera.intent === 'pickup') namera = { intent: 'nlu_fallback' }
    } catch {
      upozorenje = agentRecnici[jezik].ollamaGreska
    }
  }
  const { stanje, odgovori } = sledeciKorak(okolina.stanje, namera, okolina.biljke, okolina.prijavljen, okolina.ime, jezik)
  return upozorenje === undefined ? { stanje, odgovori } : { stanje, odgovori, upozorenje }
}

export const ChatService = { handleUserInput }

/* REFLEKSIJA (autor, 50–100 reči):
 * ChatService.handleUserInput je ulaz agenta: poruka prolazi kroz prepoznavanje namere, a zatim
 * kroz sledeći korak razgovora. AI je ispravio da ime korisnika stigne do agenta i da Ollama ne sme
 * da potvrdi rezervaciju, zada količinu ili preuzimanje. Treba da razumem redosled: prvo pravila, a
 * Ollama samo kad pravila vrate nlu_fallback, uz try/catch koji pravi upozorenje umesto rušenja.
 * Pre odbrane treba da objasnim zašto model nikad ne sme da potvrdi.
 */

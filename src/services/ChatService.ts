/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/27-zadatak8-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 8 iz plana; pregleda ga AI pregledač. Ispravka 1: ime korisnika; Ollama ne sme da potvrdi, zada količinu ili preuzimanje.
 * (4) Uočena ograničenja ili greške: pregled Zadatka 8: ime korisnika nije stizalo do agenta, a Ollama je mogla da potvrdi rezervaciju; ispravljeno.
 */

import type { Biljka } from '../models/modeli.ts'
import type { Odgovor, StanjeAgenta } from '../models/agent.ts'
import { prepoznajPravilima } from './agent/pravila.ts'
import { sledeciKorak } from './agent/korak.ts'
import { prepoznajOllamom } from './agent/ollama.ts'

export interface Okolina {
  stanje: StanjeAgenta
  biljke: Biljka[]
  prijavljen: boolean
  ime?: string
  ollama?: { adresa: string; model: string }
}

export interface Ishod {
  stanje: StanjeAgenta
  odgovori: Odgovor[]
  upozorenje?: string
}

// Ulaz agenta, kao na vežbama: poruka → namera → novo stanje i odgovori.
// Prvo pravila; Ollama samo ako je uključena i pravila nisu razumela poruku.
async function handleUserInput(poruka: string, okolina: Okolina): Promise<Ishod> {
  let namera = prepoznajPravilima(poruka, okolina.stanje, okolina.biljke)
  let upozorenje: string | undefined
  if (namera.intent === 'nlu_fallback' && okolina.ollama && poruka.trim() !== '') {
    try {
      namera = await prepoznajOllamom(poruka, okolina.stanje, okolina.biljke, okolina.ollama.adresa, okolina.ollama.model)
      // Bezbednost: model ne sme da potvrdi rezervaciju niti da zada njene podatke; to rade samo pravila.
      if (namera.intent === 'confirm' || namera.intent === 'quantity' || namera.intent === 'pickup') namera = { intent: 'nlu_fallback' }
    } catch {
      upozorenje = 'Ollama nije odgovorila ispravno; nastavljam sa ugrađenim pravilima.'
    }
  }
  const { stanje, odgovori } = sledeciKorak(okolina.stanje, namera, okolina.biljke, okolina.prijavljen, okolina.ime)
  return upozorenje === undefined ? { stanje, odgovori } : { stanje, odgovori, upozorenje }
}

export const ChatService = { handleUserInput }

/* REFLEKSIJA (autor, 50–100 reči): */

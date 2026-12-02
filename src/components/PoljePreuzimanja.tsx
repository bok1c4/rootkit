/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/23-zadatak7-ispravka1.md, ai-log/40-zavrsni-ispravke.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 7 (ispravka posle pregleda: izdvojeno iz ponovljenog koda dijaloga); pregleda ga AI pregledač. Završne ispravke: polje se može onemogućiti (onemoguceno, opisId).
 * (4) Uočena ograničenja ili greške: pregled je našao da se isti kod za modalni dijalog i preuzimanje ponavlja u više fajlova; izdvojeno.
 */

import { useId } from 'react'
import type { Preuzimanje } from '../models/modeli.ts'

interface Props {
  vrednost: Preuzimanje
  naPromenu: (p: Preuzimanje) => void
  adresa: string | null // adresa iz profila; null kad korisnik nije prijavljen
  onemoguceno?: boolean // polje je zaključano (razlog prikazuje roditelj)
  opisId?: string // id elementa sa razlogom, da ga čitač ekrana pročita uz polje
}

// Radio dugmad „Dostava” / „Lično preuzimanje” sa objašnjenjem ispod; koriste je dijalog rezervacije i dijalog izmene.
export default function PoljePreuzimanja({ vrednost, naPromenu, adresa, onemoguceno = false, opisId }: Props) {
  const ime = useId()
  const adresaId = useId()
  return (
    <fieldset className="polje grupa" disabled={onemoguceno} aria-describedby={opisId ? `${opisId} ${adresaId}` : adresaId}>
      <legend>Preuzimanje</legend>
      <label className="red">
        <input type="radio" name={ime} value="dostava" checked={vrednost === 'dostava'} onChange={() => naPromenu('dostava')} />
        Dostava
      </label>
      <label className="red">
        <input type="radio" name={ime} value="licno" checked={vrednost === 'licno'} onChange={() => naPromenu('licno')} />
        Lično preuzimanje
      </label>
      <p id={adresaId} className="mute">
        {vrednost === 'licno'
          ? 'Biljku preuzimate lično u prodavnici.'
          : adresa !== null
            ? `Adresa za dostavu (iz profila): ${adresa}`
            : 'Adresa za dostavu se uzima iz profila posle prijave.'}
      </p>
    </fieldset>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

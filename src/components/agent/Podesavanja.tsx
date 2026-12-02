/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/31-zadatak9-izvrsilac.md, ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 9 iz plana; pregleda ga AI
 *     pregledač. Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i
 *     engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 9: sitno, nije ispravljeno: adresa servera se
 *     ne trimuje pri unosu.
 */

import { useId } from 'react'
import type { OllamaPodesavanja } from '../../services/skladiste.ts'
import { useJezik } from '../../stanje/Jezik.tsx'

interface Props {
  id: string // id odeljka, da ga dugme sa zupčanikom može nazvati u aria-controls
  podesavanja: OllamaPodesavanja
  naPromenu: (p: OllamaPodesavanja) => void
}

export default function Podesavanja({ id, podesavanja, naPromenu }: Props) {
  const { t } = useJezik()
  const polje = useId()
  const bezModela = podesavanja.model.trim() === ''

  return (
    <section id={id} className="agent-podesavanja" aria-label={t.agent.podesavanjaOznaka}>
      <div className="agent-polje">
        <input
          id={`${polje}-ukljuceno`}
          type="checkbox"
          checked={podesavanja.ukljuceno}
          disabled={bezModela}
          aria-describedby={`${polje}-objasnjenje`}
          onChange={(e) => naPromenu({ ...podesavanja, ukljuceno: e.target.checked })}
        />
        <label htmlFor={`${polje}-ukljuceno`}>{t.agent.koristiOllamu}</label>
      </div>
      <p id={`${polje}-objasnjenje`} className="agent-objasnjenje">
        {t.agent.ollamaObjasnjenje}
        {bezModela && t.agent.ollamaBezModela}
      </p>
      <div className="agent-polje agent-polje-tekst">
        <label htmlFor={`${polje}-adresa`}>{t.agent.adresaServera}</label>
        <input
          id={`${polje}-adresa`}
          type="text"
          value={podesavanja.adresa}
          onChange={(e) => naPromenu({ ...podesavanja, adresa: e.target.value })}
        />
      </div>
      <div className="agent-polje agent-polje-tekst">
        <label htmlFor={`${polje}-model`}>{t.agent.model}</label>
        <input
          id={`${polje}-model`}
          type="text"
          value={podesavanja.model}
          // Bez modela Ollama ne sme da ostane uključena.
          onChange={(e) =>
            naPromenu({ ...podesavanja, model: e.target.value, ukljuceno: podesavanja.ukljuceno && e.target.value.trim() !== '' })
          }
        />
      </div>
    </section>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je odeljak u panelu u kome se uključuje Ollama i unose adresa servera i model. AI ga je
 * generisao u Zadatku 9, a u Zadatku 12 su tekstovi prebačeni u rečnik. Treba da razumem useId:
 * svaki label je vezan za svoje polje preko htmlFor, a aria-describedby povezuje objašnjenje sa
 * kvačicom. Kvačica je onemogućena dok model nije upisan. Pregled je našao da se adresa ne trimuje
 * pri unosu; to nije ispravljeno, pa treba da znam da to kažem na odbrani.
 */

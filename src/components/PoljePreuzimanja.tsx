/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/23-zadatak7-ispravka1.md, ai-log/40-zavrsni-ispravke.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 7 (ispravka posle pregleda:
 *     izdvojeno iz ponovljenog koda dijaloga); pregleda ga AI pregledač. Završne ispravke: polje se
 *     može onemogućiti (onemoguceno, opisId). Zadatak 12: UI tekstovi prebačeni u rečnik
 *     (useJezik/t), prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da se isti kod za modalni dijalog i
 *     preuzimanje ponavlja u više fajlova; izdvojeno.
 */

import { useId } from 'react'
import type { Preuzimanje } from '../models/modeli.ts'
import { useJezik } from '../stanje/Jezik.tsx'

interface Props {
  vrednost: Preuzimanje
  naPromenu: (p: Preuzimanje) => void
  adresa: string | null // adresa iz profila; null kad korisnik nije prijavljen
  onemoguceno?: boolean // polje je zaključano (razlog prikazuje roditelj)
  opisId?: string // id elementa sa razlogom, da ga čitač ekrana pročita uz polje
}

// Radio dugmad „Dostava” / „Lično preuzimanje” sa objašnjenjem ispod; koriste je dijalog rezervacije i dijalog izmene.
export default function PoljePreuzimanja({ vrednost, naPromenu, adresa, onemoguceno = false, opisId }: Props) {
  const { t } = useJezik()
  const ime = useId()
  const adresaId = useId()
  return (
    <fieldset className="polje grupa" disabled={onemoguceno} aria-describedby={opisId ? `${opisId} ${adresaId}` : adresaId}>
      <legend>{t.preuzimanje.naslov}</legend>
      <label className="red">
        <input type="radio" name={ime} value="dostava" checked={vrednost === 'dostava'} onChange={() => naPromenu('dostava')} />
        {t.preuzimanje.dostava}
      </label>
      <label className="red">
        <input type="radio" name={ime} value="licno" checked={vrednost === 'licno'} onChange={() => naPromenu('licno')} />
        {t.preuzimanje.licno}
      </label>
      <p id={adresaId} className="mute">
        {vrednost === 'licno'
          ? t.preuzimanje.licnoObjasnjenje
          : adresa !== null
            ? t.preuzimanje.adresaZaDostavu(adresa)
            : t.preuzimanje.adresaPosleprijave}
      </p>
    </fieldset>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Komponenta je grupa radio dugmadi „Dostava” i „Lično preuzimanje” sa objašnjenjem ispod. Pregled
 * je našao da se isti kod ponavlja u dva dijaloga, pa ga je AI izdvojio; u završnim ispravkama
 * polje može da se onemogući (onemoguceno, opisId). Treba da razumem disabled na fieldset-u, koji
 * onemogućava sva dugmad odjednom, i aria-describedby sa dva id-a, pa čitač ekrana čita i razlog i
 * adresu. Pre odbrane da proverim šta se prikazuje gostu bez adrese.
 */

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/09-zadatak4-izvrsilac.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI
 *     pregledač. Izmenjeno u Zadatku 4 (AI izvršilac). Zadatak 12: UI tekstovi prebačeni u rečnik
 *     (useJezik/t), prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useState } from 'react'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'
import Potvrda from './Potvrda.tsx'

export default function Podnozje() {
  const { vratiDemo, obavesti } = useStanje()
  const { t } = useJezik()
  const [pita, postaviPita] = useState(false)

  return (
    <footer className="podnozje">
      <span>{t.podnozje.tekst}</span>
      <button type="button" className="sporedno" onClick={() => postaviPita(true)}>
        {t.podnozje.vrati}
      </button>
      {pita && (
        <Potvrda
          naslov={t.podnozje.naslov}
          pitanje={t.podnozje.pitanje}
          tekstPotvrde={t.podnozje.vrati}
          potvrdi={() => {
            postaviPita(false)
            vratiDemo()
            obavesti(t.podnozje.vraceno)
          }}
          otkazi={() => postaviPita(false)}
        />
      )}
    </footer>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Podnožje prikazuje napomenu o prototipu i dugme „Vrati demo podatke”. AI ga je napisao u Zadatku
 * 1, a u Zadatku 4 dodata je potvrda pred brisanje. Treba da razumem da komponenta čuva samo stanje
 * pita, i da se Potvrda montira tek kad je pitanje postavljeno, pa se dijalog otvara pri
 * montiranju. Potvrda poziva vratiDemo() koje briše podatke iz localStorage-a. Pre odbrane da
 * proverim šta se tačno gubi pri vraćanju (korisnici, korpa, recenzije) i kako to utiče na agenta.
 */

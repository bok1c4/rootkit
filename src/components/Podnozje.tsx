/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/09-zadatak4-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI pregledač. Izmenjeno u Zadatku 4 (AI izvršilac).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useState } from 'react'
import { useStanje } from '../stanje/Stanje.tsx'
import Potvrda from './Potvrda.tsx'

export default function Podnozje() {
  const { vratiDemo, obavesti } = useStanje()
  const [pita, postaviPita] = useState(false)

  return (
    <footer className="podnozje">
      <span>Rootkit: prototip prodavnice biljaka</span>
      <button type="button" className="sporedno" onClick={() => postaviPita(true)}>
        Vrati demo podatke
      </button>
      {pita && (
        <Potvrda
          naslov="Vratiti demo podatke?"
          pitanje="Sve promene biće obrisane: nalozi, rezervacije i ocene koje ste uneli. Vraća se demo nalog sa svojim rezervacijama."
          tekstPotvrde="Vrati demo podatke"
          potvrdi={() => {
            postaviPita(false)
            vratiDemo()
            obavesti('Demo podaci su vraćeni. Niko nije prijavljen.')
          }}
          otkazi={() => postaviPita(false)}
        />
      )}
    </footer>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

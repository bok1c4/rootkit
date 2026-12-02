/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/13-zadatak5-izvrsilac.md, ai-log/31-zadatak9-izvrsilac.md, ai-log/37-zadatak10-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI pregledač. Zadatak 5 (AI izvršilac) ga je zamenio pravom početnom stranicom. Zadatak 9: „Pitaj sudo” otvara panel agenta. Ispravka Zadatka 10: useNaslov (naslov kartice pregledača).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DijalogRezervacije from '../components/DijalogRezervacije.tsx'
import KarticaBiljke from '../components/KarticaBiljke.tsx'
import { useNaslov } from '../components/useNaslov.ts'
import type { Biljka } from '../models/modeli.ts'
import { brojOcena, prosecnaOcena } from '../services/PlantService.ts'
import { useAgent } from '../stanje/Agent.tsx'
import { useStanje } from '../stanje/Stanje.tsx'

// Tri najbolje ocenjene: po prosečnoj oceni, pa po broju ocena.
function najbolje(biljke: Biljka[]): Biljka[] {
  return [...biljke]
    .sort((a, b) => prosecnaOcena(b) - prosecnaOcena(a) || brojOcena(b) - brojOcena(a))
    .slice(0, 3)
}

export default function Pocetna() {
  const { biljke } = useStanje()
  const { otvori } = useAgent()
  useNaslov('Početna')
  const [zaRezervaciju, postaviZaRezervaciju] = useState<Biljka | null>(null)
  const izdvojene = useMemo(() => najbolje(biljke), [biljke])

  return (
    <>
      <section className="uvod">
        <h1>Rootkit: biljke za tvoj sto</h1>
        <p>
          Rootkit je prodavnica biljaka za ljude koji sede za računarom: programere, gejmere i sve čiji je sto
          i soba bez dovoljno sunca. Svaka biljka je predstavljena kao hardverska komponenta: sa šifrom modela,
          tabelom specifikacije (svetlo, zalivanje, temperatura, visina) i uputstvom za održavanje, pa biraš
          prema uslovima koje zaista imaš.
        </p>
        <div className="uvod-dugmad">
          <Link to="/katalog" className="dugme">
            Pregledaj katalog
          </Link>
          <button type="button" className="sporedno" onClick={otvori}>
            Pitaj sudo
          </button>
        </div>
      </section>

      <section aria-labelledby="najbolje-naslov">
        <h2 id="najbolje-naslov">Najbolje ocenjene biljke</h2>
        <div className="mreza-kartica">
          {izdvojene.map((b) => (
            <KarticaBiljke key={b.id} biljka={b} naRezervisi={postaviZaRezervaciju} />
          ))}
        </div>
      </section>

      {zaRezervaciju && <DijalogRezervacije biljka={zaRezervaciju} naZatvori={() => postaviZaRezervaciju(null)} />}
    </>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

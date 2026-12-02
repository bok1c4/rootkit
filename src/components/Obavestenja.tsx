/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useEffect } from 'react'
import { useObavestenja, type Obavestenje } from '../stanje/Stanje.tsx'

const TRAJANJE_MS = 6000

function Stavka({ o, zatvori }: { o: Obavestenje; zatvori: (id: string) => void }) {
  // Nestaje samo posle 6 s.
  useEffect(() => {
    const t = setTimeout(() => zatvori(o.id), TRAJANJE_MS)
    return () => clearTimeout(t)
  }, [o.id, zatvori])

  return (
    <div className="obavestenje">
      <span>{o.tekst}</span>
      {o.akcija && (
        <button
          type="button"
          className="obavestenje-akcija"
          onClick={() => {
            o.akcija?.na()
            zatvori(o.id)
          }}
        >
          {o.akcija.tekst}
        </button>
      )}
      <button type="button" className="obavestenje-zatvori" aria-label="Zatvori obaveštenje" onClick={() => zatvori(o.id)}>
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}

// Montira se jednom u rasporedu. Kontejner je uvek u stranici, da čitač ekrana primeti nove poruke.
export default function Obavestenja() {
  const { lista, zatvori } = useObavestenja()
  return (
    <div className="obavestenja" role="status">
      {lista.map((o) => (
        <Stavka key={o.id} o={o} zatvori={zatvori} />
      ))}
    </div>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

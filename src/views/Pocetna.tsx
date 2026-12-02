/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/13-zadatak5-izvrsilac.md,
 *     ai-log/31-zadatak9-izvrsilac.md, ai-log/37-zadatak10-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI
 *     pregledač. Zadatak 5 (AI izvršilac) ga je zamenio pravom početnom stranicom. Zadatak 9:
 *     „Pitaj sudo” otvara panel agenta. Ispravka Zadatka 10: useNaslov (naslov kartice pregledača).
 *     Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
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
import { useJezik } from '../stanje/Jezik.tsx'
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
  const { t } = useJezik()
  useNaslov(t.naslovi.pocetna)
  const [zaRezervaciju, postaviZaRezervaciju] = useState<Biljka | null>(null)
  const izdvojene = useMemo(() => najbolje(biljke), [biljke])

  return (
    <>
      <section className="uvod">
        <h1>{t.pocetna.naslov}</h1>
        <p>{t.pocetna.uvod}</p>
        <div className="uvod-dugmad">
          <Link to="/katalog" className="dugme">
            {t.pocetna.pregledaj}
          </Link>
          <button type="button" className="sporedno" onClick={otvori}>
            {t.pocetna.pitajSudo}
          </button>
        </div>
      </section>

      <section aria-labelledby="najbolje-naslov">
        <h2 id="najbolje-naslov">{t.pocetna.najbolje}</h2>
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
/* REFLEKSIJA (autor, 50–100 reči):
 * Početna stranica ima uvod, dugme ka katalogu, „Pitaj sudo” i tri najbolje ocenjene biljke. AI ju
 * je zamenio pravom početnom stranicom u Zadatku 5, bez uočenih grešaka. Treba da razumem funkciju
 * najbolje(): kopija niza se sortira po prosečnoj oceni, pa po broju ocena, a slice(0, 3) uzima
 * prve tri; kopija je bitna jer sort menja niz. Rezultat je u useMemo. Pre odbrane da proverim kako
 * bih promenio broj izdvojenih biljaka ili kriterijum.
 */

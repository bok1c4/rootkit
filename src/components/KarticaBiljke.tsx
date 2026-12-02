/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { Link } from 'react-router-dom'
import type { Biljka } from '../models/modeli.ts'
import { brojOcena, prosecnaOcena, rangCene } from '../services/PlantService.ts'
import { formatCene } from '../services/format.ts'
import CrtezBiljke from './CrtezBiljke.tsx'
import Ocena from './Ocena.tsx'

interface Props {
  biljka: Biljka
  naRezervisi: (biljka: Biljka) => void
}

// Tri oznake: do dva prva tipa i prva ciljna grupa.
function oznake(b: Biljka): string[] {
  return [...b.tipovi.slice(0, 2), ...b.ciljneGrupe.slice(0, 1)]
}

export default function KarticaBiljke({ biljka, naRezervisi }: Props) {
  return (
    <article className="kartica">
      <Link to={`/biljka/${biljka.id}`} className="kartica-slika" aria-hidden="true" tabIndex={-1}>
        <CrtezBiljke id={biljka.id} />
      </Link>
      <div className="kartica-sifra">MODEL {biljka.sifra}</div>
      <h3 className="kartica-naziv">
        <Link to={`/biljka/${biljka.id}`}>{biljka.naziv}</Link>
      </h3>
      <Ocena vrednost={prosecnaOcena(biljka)} broj={brojOcena(biljka)} />
      <div className="oznake">
        {oznake(biljka).map((o) => (
          <span key={o} className="oznaka">
            {o}
          </span>
        ))}
      </div>
      <div className="kartica-cena">
        <b>{formatCene(biljka.cena)}</b>
        <span className="mute"> · rang: {rangCene(biljka.cena)}</span>
      </div>
      <div className="kartica-dugmad">
        <button type="button" onClick={() => naRezervisi(biljka)}>
          Rezerviši<span className="samo-citac">: {biljka.naziv}</span>
        </button>
        <Link to={`/biljka/${biljka.id}`} className="dugme sporedno">
          Detalji<span className="samo-citac">: {biljka.naziv}</span>
        </Link>
      </div>
    </article>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

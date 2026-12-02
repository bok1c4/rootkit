/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md, ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI
 *     pregledač. Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i
 *     engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { Link } from 'react-router-dom'
import type { Biljka } from '../models/modeli.ts'
import { brojOcena, prosecnaOcena, rangCene } from '../services/PlantService.ts'
import { oznakaGrupe, oznakaTipa } from '../i18n/index.ts'
import { formatCene } from '../services/format.ts'
import { useJezik } from '../stanje/Jezik.tsx'
import CrtezBiljke from './CrtezBiljke.tsx'
import Ocena from './Ocena.tsx'

interface Props {
  biljka: Biljka
  naRezervisi: (biljka: Biljka) => void
}

export default function KarticaBiljke({ biljka, naRezervisi }: Props) {
  const { jezik, t } = useJezik()
  // Tri oznake: do dva prva tipa i prva ciljna grupa (na izabranom jeziku).
  const oznake = [
    ...biljka.tipovi.slice(0, 2).map((x) => oznakaTipa(t, x)),
    ...biljka.ciljneGrupe.slice(0, 1).map((x) => oznakaGrupe(t, x)),
  ]
  return (
    <article className="kartica">
      <Link to={`/biljka/${biljka.id}`} className="kartica-slika" aria-hidden="true" tabIndex={-1}>
        <CrtezBiljke id={biljka.id} />
      </Link>
      <div className="kartica-sifra">{t.kartica.model} {biljka.sifra}</div>
      <h3 className="kartica-naziv">
        <Link to={`/biljka/${biljka.id}`}>{biljka.naziv}</Link>
      </h3>
      <Ocena vrednost={prosecnaOcena(biljka)} broj={brojOcena(biljka)} />
      <div className="oznake">
        {oznake.map((o) => (
          <span key={o} className="oznaka">
            {o}
          </span>
        ))}
      </div>
      <div className="kartica-cena">
        <b>{formatCene(biljka.cena, jezik)}</b>
        <span className="mute"> · {t.kartica.rang}: {t.rang[rangCene(biljka.cena)]}</span>
      </div>
      <div className="kartica-dugmad">
        <button type="button" onClick={() => naRezervisi(biljka)}>
          {t.kartica.rezervisi}<span className="samo-citac">: {biljka.naziv}</span>
        </button>
        <Link to={`/biljka/${biljka.id}`} className="dugme sporedno">
          {t.kartica.detalji}<span className="samo-citac">: {biljka.naziv}</span>
        </Link>
      </div>
    </article>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Kartica prikazuje jednu biljku u katalogu i na početnoj: crtež, šifru, naziv, ocenu, oznake, cenu
 * sa rangom i dugmad „Rezerviši” i „Detalji”. AI ju je napisao u Zadatku 5, bez uočenih grešaka.
 * Treba da razumem zašto je link na slici aria-hidden i tabIndex -1 (isti cilj je u nazivu), i
 * zašto dugmad imaju skriven tekst za čitač ekrana sa nazivom biljke. Pre odbrane da proverim
 * odakle rangCene() uzima pragove i gde se oni menjaju, jer to mogu da traže.
 */

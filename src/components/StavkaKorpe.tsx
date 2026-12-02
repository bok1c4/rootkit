/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/21-zadatak7-izvrsilac.md, ai-log/23-zadatak7-ispravka1.md, ai-log/40-zavrsni-ispravke.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 7 iz plana; pregleda ga AI pregledač. Ispravka posle pregleda: red „Vaša ocena” za svaku stavku, fokus posle akcija. Završne ispravke: „Poništi” vraća baš ovu obrisanu stavku.
 * (4) Uočena ograničenja ili greške: pregled Zadatka 7: ocena se nije prikazivala za neocenjene stavke, a posle otkazivanja i brisanja fokus je padao na body; ispravljeno; sitno, nije ispravljeno: zastavica cekaFokusOcene ostaje postavljena posle otkazane ocene.
 */

import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Biljka, Rezervacija, Status } from '../models/modeli.ts'
import { formatCene, formatDatuma, skrati } from '../services/format.ts'
import { useStanje } from '../stanje/Stanje.tsx'
import CrtezBiljke from './CrtezBiljke.tsx'
import DijalogIzmene from './DijalogIzmene.tsx'
import DijalogOcene from './DijalogOcene.tsx'
import Potvrda from './Potvrda.tsx'
import StatusOznaka from './StatusOznaka.tsx'

interface Props {
  rezervacija: Rezervacija
  biljka: Biljka
  naFokus: (grupa: Status) => void // traži od korpe da fokusira naslov grupe
}

type Otvoreno = 'izmena' | 'otkazivanje' | 'ocena' | 'brisanje' | null

const SKRACENO = 110 // toliko znakova opisa se vidi dok nije „Prikaži sve”

// Jedna stavka korpe. Dugmad zavise od statusa: izmena i otkazivanje samo za „rezervisano”, ocena i brisanje samo za „pristiglo”.
export default function StavkaKorpe({ rezervacija: r, biljka, naFokus }: Props) {
  const { aktivni, rezervacije, otkazi, oznaciPristiglo, obrisi, vratiObrisano, obavesti } = useStanje()
  const [otvoreno, postaviOtvoreno] = useState<Otvoreno>(null)
  const [prosireno, postaviProsireno] = useState(false)
  const detaljiId = useId()
  const zatvori = () => postaviOtvoreno(null)

  // Posle čuvanja ocene dugme „Oceni” nestaje, pa fokus ide na red sa ocenom (isto pravilo kao u Korpi:
  // fokus ide tamo gde se vidi rezultat akcije).
  const redOcene = useRef<HTMLElement>(null)
  const cekaFokusOcene = useRef(false)
  useEffect(() => {
    if (r.recenzija && cekaFokusOcene.current) {
      cekaFokusOcene.current = false
      redOcene.current?.focus()
    }
  }, [r.recenzija])

  function potvrdiOtkazivanje() {
    zatvori()
    otkazi(r.id)
    naFokus('otkazano')
    obavesti(`Otkazano: ${biljka.naziv}`)
  }

  function potvrdiBrisanje() {
    zatvori()
    const indeks = rezervacije.findIndex((x) => x.id === r.id)
    obrisi(r.id)
    naFokus('pristiglo')
    // Svako „Poništi” vraća baš ovu stavku, bez obzira na kasnija brisanja.
    obavesti(`Obrisano iz korpe: ${biljka.naziv}`, { tekst: 'Poništi', na: () => vratiObrisano(r, indeks) })
  }

  function oznaci() {
    oznaciPristiglo(r.id)
    naFokus('pristiglo')
    obavesti(`Označeno kao pristiglo: ${biljka.naziv}`)
  }

  return (
    <li className="stavka">
      <CrtezBiljke id={biljka.id} />

      <div className="stavka-telo">
        <div className="stavka-glava">
          <h3>
            <Link to={`/biljka/${biljka.id}`}>{biljka.naziv}</Link>
          </h3>
          <StatusOznaka status={r.status} />
        </div>

        <p className="stavka-opis">{prosireno ? biljka.opis : skrati(biljka.opis, SKRACENO)}</p>
        {prosireno && (
          <div id={detaljiId}>
            <p>
              <b>Sadnja.</b> {biljka.sadnja}
            </p>
            <p>
              <b>Nega.</b>
            </p>
            <ol>
              {biljka.nega.map((korak) => (
                <li key={korak}>{korak}</li>
              ))}
            </ol>
          </div>
        )}
        <button
          type="button"
          className="sporedno"
          aria-expanded={prosireno}
          aria-controls={prosireno ? detaljiId : undefined}
          onClick={() => postaviProsireno(!prosireno)}
        >
          {prosireno ? 'Prikaži manje' : 'Prikaži sve'}
        </button>

        <dl className="pregled">
          <dt>Tip</dt>
          <dd>
            {biljka.tipovi.map((t) => (
              <span key={t} className="oznaka">
                {t}
              </span>
            ))}
          </dd>
          <dt>Ciljna grupa</dt>
          <dd>
            {biljka.ciljneGrupe.map((g) => (
              <span key={g} className="oznaka">
                {g}
              </span>
            ))}
          </dd>
          <dt>Datum proizvodnje</dt>
          <dd>{formatDatuma(biljka.datumProizvodnje)}</dd>
          <dt>Cena</dt>
          <dd>{formatCene(biljka.cena)}</dd>
          <dt>Količina</dt>
          <dd>{r.kolicina}</dd>
          <dt>Iznos stavke</dt>
          <dd>
            <b>{formatCene(biljka.cena * r.kolicina)}</b>
          </dd>
          <dt>Preuzimanje</dt>
          <dd>{r.preuzimanje === 'dostava' ? `Dostava na adresu: ${aktivni?.adresa ?? ''}` : 'Lično preuzimanje u prodavnici'}</dd>
          <dt>Napomena</dt>
          <dd>{r.napomena === '' ? <span className="mute">nema</span> : r.napomena}</dd>
          <dt>Vaša ocena</dt>
          <dd ref={redOcene} tabIndex={-1}>
            {r.recenzija ? (
              <>
                <b>{r.recenzija.ocena} / 5</b>
                {r.recenzija.tekst !== '' && <div>„{r.recenzija.tekst}”</div>}
              </>
            ) : r.status === 'pristiglo' ? (
              <>
                <span className="mute">još niste ocenili</span>{' '}
                <button type="button" onClick={() => { cekaFokusOcene.current = true; postaviOtvoreno('ocena') }}>
                  Oceni
                </button>
              </>
            ) : r.status === 'rezervisano' ? (
              <span className="mute">moguća kad biljka stigne</span>
            ) : (
              <span className="mute">—</span>
            )}
          </dd>
        </dl>

        {r.status === 'rezervisano' && (
          <>
            <div className="stavka-akcije">
              <button type="button" onClick={() => postaviOtvoreno('izmena')}>
                Izmeni
              </button>
              <button type="button" className="sporedno" onClick={() => postaviOtvoreno('otkazivanje')}>
                Otkaži
              </button>
            </div>
            <div className="demo-okvir demo-stavka">
              <div>
                <p className="demo-naslov">Samo za demonstraciju</p>
                <p>Prototip nema pravu dostavu; ovim simulirate da je biljka stigla, da biste mogli da je ocenite ili obrišete.</p>
              </div>
              <button type="button" className="sporedno" onClick={oznaci}>
                demo: označi kao pristiglo
              </button>
            </div>
          </>
        )}

        {r.status === 'pristiglo' && (
          <div className="stavka-akcije">
            <button type="button" className="sporedno" onClick={() => postaviOtvoreno('brisanje')}>
              Obriši
            </button>
          </div>
        )}
      </div>

      {otvoreno === 'izmena' && <DijalogIzmene rezervacija={r} biljka={biljka} naZatvori={zatvori} />}
      {otvoreno === 'ocena' && <DijalogOcene rezervacija={r} biljka={biljka} naZatvori={zatvori} />}
      {otvoreno === 'otkazivanje' && (
        <Potvrda
          naslov="Otkazivanje rezervacije"
          pitanje={`Da li da otkažem rezervaciju: ${biljka.naziv} × ${r.kolicina}? Stavka prelazi u „otkazano” i ne ulazi u zbir.`}
          tekstPotvrde="Otkaži rezervaciju"
          tekstOtkazivanja="Zadrži"
          potvrdi={potvrdiOtkazivanje}
          otkazi={zatvori}
        />
      )}
      {otvoreno === 'brisanje' && (
        <Potvrda
          naslov="Brisanje stavke"
          pitanje={`Da li da obrišem iz korpe: ${biljka.naziv} × ${r.kolicina}? Posle brisanja možete da poništite.`}
          tekstPotvrde="Obriši"
          tekstOtkazivanja="Odustani"
          potvrdi={potvrdiBrisanje}
          otkazi={zatvori}
        />
      )}
    </li>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

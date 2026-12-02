/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/21-zadatak7-izvrsilac.md, ai-log/23-zadatak7-ispravka1.md,
 *     ai-log/40-zavrsni-ispravke.md, ai-log/46-zadatak12-izvrsilac.md,
 *     ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 7 iz plana; pregleda ga AI
 *     pregledač. Ispravka posle pregleda: red „Vaša ocena” za svaku stavku, fokus posle akcija.
 *     Završne ispravke: „Poništi” vraća baš ovu obrisanu stavku. Zadatak 12: UI tekstovi prebačeni
 *     u rečnik (useJezik/t), prikaz na srpskom i engleskom. Drugi završni pregled: navodnici oko
 *     recenzije dolaze iz rečnika (srpski „…”, engleski “…”).
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 7: ocena se nije prikazivala za neocenjene
 *     stavke, a posle otkazivanja i brisanja fokus je padao na body; ispravljeno; sitno, nije
 *     ispravljeno: zastavica cekaFokusOcene ostaje postavljena posle otkazane ocene.
 */

import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Biljka, Rezervacija, Status } from '../models/modeli.ts'
import { formatCene, formatDatuma, skrati } from '../services/format.ts'
import { oznakaGrupe, oznakaTipa } from '../i18n/index.ts'
import { useJezik } from '../stanje/Jezik.tsx'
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
  const { jezik, t } = useJezik()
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
    obavesti(t.obavestenja.otkazano(biljka.naziv))
  }

  function potvrdiBrisanje() {
    zatvori()
    const indeks = rezervacije.findIndex((x) => x.id === r.id)
    obrisi(r.id)
    naFokus('pristiglo')
    // Svako „Poništi” vraća baš ovu stavku, bez obzira na kasnija brisanja.
    obavesti(t.obavestenja.obrisano(biljka.naziv), { tekst: t.stavka.ponisti, na: () => vratiObrisano(r, indeks) })
  }

  function oznaci() {
    oznaciPristiglo(r.id)
    naFokus('pristiglo')
    obavesti(t.obavestenja.pristiglo(biljka.naziv))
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
              <b>{t.stavka.sadnja}</b> {biljka.sadnja}
            </p>
            <p>
              <b>{t.stavka.nega}</b>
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
          {prosireno ? t.stavka.prikaziManje : t.stavka.prikaziSve}
        </button>

        <dl className="pregled">
          <dt>{t.stavka.tip}</dt>
          <dd>
            {biljka.tipovi.map((tip) => (
              <span key={tip} className="oznaka">
                {oznakaTipa(t, tip)}
              </span>
            ))}
          </dd>
          <dt>{t.stavka.ciljnaGrupa}</dt>
          <dd>
            {biljka.ciljneGrupe.map((g) => (
              <span key={g} className="oznaka">
                {oznakaGrupe(t, g)}
              </span>
            ))}
          </dd>
          <dt>{t.stavka.datum}</dt>
          <dd>{formatDatuma(biljka.datumProizvodnje, jezik)}</dd>
          <dt>{t.stavka.cena}</dt>
          <dd>{formatCene(biljka.cena, jezik)}</dd>
          <dt>{t.stavka.kolicina}</dt>
          <dd>{r.kolicina}</dd>
          <dt>{t.stavka.iznos}</dt>
          <dd>
            <b>{formatCene(biljka.cena * r.kolicina, jezik)}</b>
          </dd>
          <dt>{t.stavka.preuzimanje}</dt>
          <dd>{r.preuzimanje === 'dostava' ? t.stavka.dostavaNa(aktivni?.adresa ?? '') : t.stavka.licnoU}</dd>
          <dt>{t.stavka.napomena}</dt>
          <dd>{r.napomena === '' ? <span className="mute">{t.stavka.nema}</span> : r.napomena}</dd>
          <dt>{t.stavka.vasaOcena}</dt>
          <dd ref={redOcene} tabIndex={-1}>
            {r.recenzija ? (
              <>
                <b>{r.recenzija.ocena} / 5</b>
                {r.recenzija.tekst !== '' && <div>{t.stavka.navodnici(r.recenzija.tekst)}</div>}
              </>
            ) : r.status === 'pristiglo' ? (
              <>
                <span className="mute">{t.stavka.josNiste}</span>{' '}
                <button type="button" onClick={() => { cekaFokusOcene.current = true; postaviOtvoreno('ocena') }}>
                  {t.stavka.oceni}
                </button>
              </>
            ) : r.status === 'rezervisano' ? (
              <span className="mute">{t.stavka.mogucaKad}</span>
            ) : (
              <span className="mute">—</span>
            )}
          </dd>
        </dl>

        {r.status === 'rezervisano' && (
          <>
            <div className="stavka-akcije">
              <button type="button" onClick={() => postaviOtvoreno('izmena')}>
                {t.stavka.izmeni}
              </button>
              <button type="button" className="sporedno" onClick={() => postaviOtvoreno('otkazivanje')}>
                {t.stavka.otkazi}
              </button>
            </div>
            <div className="demo-okvir demo-stavka">
              <div>
                <p className="demo-naslov">{t.stavka.demoNaslov}</p>
                <p>{t.stavka.demoTekst}</p>
              </div>
              <button type="button" className="sporedno" onClick={oznaci}>
                {t.stavka.demoDugme}
              </button>
            </div>
          </>
        )}

        {r.status === 'pristiglo' && (
          <div className="stavka-akcije">
            <button type="button" className="sporedno" onClick={() => postaviOtvoreno('brisanje')}>
              {t.stavka.obrisi}
            </button>
          </div>
        )}
      </div>

      {otvoreno === 'izmena' && <DijalogIzmene rezervacija={r} biljka={biljka} naZatvori={zatvori} />}
      {otvoreno === 'ocena' && <DijalogOcene rezervacija={r} biljka={biljka} naZatvori={zatvori} />}
      {otvoreno === 'otkazivanje' && (
        <Potvrda
          naslov={t.stavka.otkazivanjeNaslov}
          pitanje={t.stavka.otkazivanjePitanje(biljka.naziv, r.kolicina)}
          tekstPotvrde={t.stavka.otkazivanjePotvrda}
          tekstOtkazivanja={t.stavka.otkazivanjeZadrzi}
          potvrdi={potvrdiOtkazivanje}
          otkazi={zatvori}
        />
      )}
      {otvoreno === 'brisanje' && (
        <Potvrda
          naslov={t.stavka.brisanjeNaslov}
          pitanje={t.stavka.brisanjePitanje(biljka.naziv, r.kolicina)}
          tekstPotvrde={t.stavka.brisanjePotvrda}
          tekstOtkazivanja={t.stavka.brisanjeOdustani}
          potvrdi={potvrdiBrisanje}
          otkazi={zatvori}
        />
      )}
    </li>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Komponenta prikazuje jednu stavku korpe sa dugmadima koji zavise od statusa. AI ju je napisao u
 * Zadatku 7; pregled je našao da se ocena nije prikazivala za neocenjene stavke i da fokus pada na
 * body, što je ispravljeno, a „Poništi” vraća baš ovu stavku. Treba da razumem koji dijalog otvara
 * promenljiva otvoreno i kako ref cekaFokusOcene vraća fokus na red ocene. Pre odbrane proveriti
 * sitnu neispravljenu stvar: zastavica ostaje postavljena posle otkazane ocene.
 */

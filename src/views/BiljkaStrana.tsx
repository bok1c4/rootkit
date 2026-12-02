/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/13-zadatak5-izvrsilac.md,
 *     ai-log/21-zadatak7-izvrsilac.md, ai-log/23-zadatak7-ispravka1.md,
 *     ai-log/31-zadatak9-izvrsilac.md, ai-log/37-zadatak10-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI
 *     pregledač. Zadatak 5 (AI izvršilac) ga je zamenio pravom stranicom biljke. Zadatak 7: naslovi
 *     sekcija su h2, nazivi redova specifikacije su th. Ispravka Zadatka 7: jedinstven key
 *     recenzije. Zadatak 9: „Pitaj sudo” otvara panel agenta. Ispravka Zadatka 10: useNaslov
 *     (naslov kartice pregledača). Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz
 *     na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CrtezBiljke from '../components/CrtezBiljke.tsx'
import DijalogRezervacije from '../components/DijalogRezervacije.tsx'
import Merac from '../components/Merac.tsx'
import Ocena from '../components/Ocena.tsx'
import { useNaslov } from '../components/useNaslov.ts'
import { oznakaGrupe, oznakaTipa } from '../i18n/index.ts'
import { biljkaPoId, brojOcena, prosecnaOcena, rangCene } from '../services/PlantService.ts'
import { formatCene, formatDatuma } from '../services/format.ts'
import { useAgent } from '../stanje/Agent.tsx'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'

export default function BiljkaStrana() {
  const { id } = useParams()
  const { biljke } = useStanje()
  const { otvori } = useAgent()
  const { jezik, t } = useJezik()
  const [dijalogOtvoren, postaviDijalog] = useState(false)

  // Samo cifre su ispravan id; „abc” i „1x” su isto što i nepostojeći.
  const biljka = id !== undefined && /^\d+$/.test(id) ? biljkaPoId(biljke, Number(id)) : undefined
  useNaslov(biljka ? biljka.naziv : t.naslovi.biljkaNepronadjena)

  if (!biljka) {
    return (
      <>
        <h1>{t.naslovi.biljkaNepronadjena}</h1>
        <p>{t.biljka.nepronadjenaTekst(id)}</p>
        <p>
          <Link to="/katalog">{t.biljka.nazadNaKatalog}</Link>
        </p>
      </>
    )
  }

  // Najnovije recenzije prve.
  const recenzije = [...biljka.recenzije].sort((a, b) => b.datum.localeCompare(a.datum))

  return (
    <>
      <nav className="putanja" aria-label={t.biljka.putanja}>
        <Link to="/katalog">{t.biljka.katalog}</Link> / <span aria-current="page">{biljka.naziv}</span>
      </nav>

      <div className="glava-biljke">
        <div className="slika-biljke">
          <CrtezBiljke id={biljka.id} naslov={t.biljka.crtez(biljka.naziv)} />
        </div>

        <div>
          <div className="kartica-sifra">
            {t.biljka.model} {biljka.sifra} · {t.biljka.proizvedeno} {formatDatuma(biljka.datumProizvodnje, jezik)}
          </div>
          <h1>{biljka.naziv}</h1>
          <Ocena vrednost={prosecnaOcena(biljka)} broj={brojOcena(biljka)} />

          <p className="oznake-red">
            <span className="mute">{t.biljka.tip}</span>{' '}
            {biljka.tipovi.map((tip) => (
              <span key={tip} className="oznaka">
                {oznakaTipa(t, tip)}
              </span>
            ))}
          </p>
          <p className="oznake-red">
            <span className="mute">{t.biljka.ciljnaGrupa}</span>{' '}
            {biljka.ciljneGrupe.map((g) => (
              <span key={g} className="oznaka">
                {oznakaGrupe(t, g)}
              </span>
            ))}
          </p>

          <p>{biljka.opis}</p>

          <div className="kupi">
            <div className="cena">
              <b>{formatCene(biljka.cena, jezik)}</b>
              <span className="mute"> · {t.biljka.rangCene}: {t.rang[rangCene(biljka.cena)]}</span>
            </div>
            <button type="button" onClick={() => postaviDijalog(true)}>
              {t.biljka.rezervisi}
            </button>
            <button type="button" className="sporedno" onClick={otvori}>
              {t.biljka.pitajSudo}
            </button>
          </div>
        </div>
      </div>

      <h2>{t.biljka.specifikacija}</h2>
      <table className="spec">
        <tbody>
          <tr>
            <th scope="row">{t.biljka.svetlo}</th>
            <td>
              <Merac naziv={t.biljka.svetlo} nivo={biljka.spec.svetlo} tekst={t.biljka.tekstSvetla[biljka.spec.svetlo]} />
            </td>
          </tr>
          <tr>
            <th scope="row">{t.biljka.zalivanje}</th>
            <td>
              <Merac naziv={t.biljka.zalivanje} nivo={biljka.spec.voda} tekst={t.biljka.tekstVode[biljka.spec.voda]} />
            </td>
          </tr>
          <tr>
            <th scope="row">{t.biljka.temperatura}</th>
            <td>{biljka.spec.temperatura}</td>
          </tr>
          <tr>
            <th scope="row">{t.biljka.visina}</th>
            <td>{biljka.spec.visina}</td>
          </tr>
          <tr>
            <th scope="row">{t.biljka.datumProizvodnje}</th>
            <td>{formatDatuma(biljka.datumProizvodnje, jezik)}</td>
          </tr>
        </tbody>
      </table>

      <h2>{t.biljka.uputstvo}</h2>
      <p>
        <b>{t.biljka.sadnja}</b> {biljka.sadnja}
      </p>
      <p>
        <b>{t.biljka.nega}</b>
      </p>
      <ol>
        {biljka.nega.map((korak) => (
          <li key={korak}>{korak}</li>
        ))}
      </ol>

      <h2>{t.biljka.recenzijeKupaca}</h2>
      <p>
        <Ocena vrednost={prosecnaOcena(biljka)} broj={brojOcena(biljka)} />
      </p>
      {recenzije.length === 0 ? (
        <p className="mute">{t.biljka.nemaRecenzija}</p>
      ) : (
        <ul className="recenzije">
          {recenzije.map((r, i) => (
            <li key={`${i}-${r.autor}-${r.datum}-${r.tekst}`} className="recenzija">
              <b>{r.autor}</b>
              <small className="mute">
                {' '}
                {formatDatuma(r.datum, jezik)} · {r.ocena} / 5
              </small>
              <div>{r.tekst}</div>
            </li>
          ))}
        </ul>
      )}

      {dijalogOtvoren && <DijalogRezervacije biljka={biljka} naZatvori={() => postaviDijalog(false)} />}
    </>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Stranica prikazuje jednu biljku: crtež, ocenu, cenu, specifikaciju kao tabelu, uputstvo i
 * recenzije, uz rezervaciju i dugme „Pitaj sudo”. AI ju je zamenio pravom stranicom u Zadatku 5, a
 * u Zadatku 7 naslovi su h2, a nazivi redova th. Treba da razumem proveru id-a regularnim izrazom
 * /^\d+$/ i prikaz „nije pronađeno” za nepostojeće. Recenzije se sortiraju od najnovije kopijom
 * niza. Pre odbrane da proverim zašto key recenzije sadrži više polja.
 */

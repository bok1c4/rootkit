/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md, ai-log/23-zadatak7-ispravka1.md, ai-log/31-zadatak9-izvrsilac.md, ai-log/37-zadatak10-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI pregledač. Zadatak 5 (AI izvršilac) ga je zamenio pravom stranicom biljke. Zadatak 7: naslovi sekcija su h2, nazivi redova specifikacije su th. Ispravka Zadatka 7: jedinstven key recenzije. Zadatak 9: „Pitaj sudo” otvara panel agenta. Ispravka Zadatka 10: useNaslov (naslov kartice pregledača).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CrtezBiljke from '../components/CrtezBiljke.tsx'
import DijalogRezervacije from '../components/DijalogRezervacije.tsx'
import Merac from '../components/Merac.tsx'
import Ocena from '../components/Ocena.tsx'
import { useNaslov } from '../components/useNaslov.ts'
import { biljkaPoId, brojOcena, prosecnaOcena, rangCene, TEKST_SVETLA, TEKST_VODE } from '../services/PlantService.ts'
import { formatCene, formatDatuma } from '../services/format.ts'
import { useAgent } from '../stanje/Agent.tsx'
import { useStanje } from '../stanje/Stanje.tsx'

export default function BiljkaStrana() {
  const { id } = useParams()
  const { biljke } = useStanje()
  const { otvori } = useAgent()
  const [dijalogOtvoren, postaviDijalog] = useState(false)

  // Samo cifre su ispravan id; „abc” i „1x” su isto što i nepostojeći.
  const biljka = id !== undefined && /^\d+$/.test(id) ? biljkaPoId(biljke, Number(id)) : undefined
  useNaslov(biljka ? biljka.naziv : 'Biljka nije pronađena')

  if (!biljka) {
    return (
      <>
        <h1>Biljka nije pronađena</h1>
        <p>Biljka sa oznakom „{id}” ne postoji u katalogu.</p>
        <p>
          <Link to="/katalog">Nazad na katalog</Link>
        </p>
      </>
    )
  }

  // Najnovije recenzije prve.
  const recenzije = [...biljka.recenzije].sort((a, b) => b.datum.localeCompare(a.datum))

  return (
    <>
      <nav className="putanja" aria-label="Putanja">
        <Link to="/katalog">Katalog</Link> / <span aria-current="page">{biljka.naziv}</span>
      </nav>

      <div className="glava-biljke">
        <div className="slika-biljke">
          <CrtezBiljke id={biljka.id} naslov={`Crtež biljke: ${biljka.naziv}`} />
        </div>

        <div>
          <div className="kartica-sifra">
            MODEL {biljka.sifra} · PROIZVEDENO {formatDatuma(biljka.datumProizvodnje)}
          </div>
          <h1>{biljka.naziv}</h1>
          <Ocena vrednost={prosecnaOcena(biljka)} broj={brojOcena(biljka)} />

          <p className="oznake-red">
            <span className="mute">Tip:</span>{' '}
            {biljka.tipovi.map((t) => (
              <span key={t} className="oznaka">
                {t}
              </span>
            ))}
          </p>
          <p className="oznake-red">
            <span className="mute">Ciljna grupa:</span>{' '}
            {biljka.ciljneGrupe.map((g) => (
              <span key={g} className="oznaka">
                {g}
              </span>
            ))}
          </p>

          <p>{biljka.opis}</p>

          <div className="kupi">
            <div className="cena">
              <b>{formatCene(biljka.cena)}</b>
              <span className="mute"> · rang cene: {rangCene(biljka.cena)}</span>
            </div>
            <button type="button" onClick={() => postaviDijalog(true)}>
              Rezerviši
            </button>
            <button type="button" className="sporedno" onClick={otvori}>
              Pitaj sudo
            </button>
          </div>
        </div>
      </div>

      <h2>Specifikacija</h2>
      <table className="spec">
        <tbody>
          <tr>
            <th scope="row">Svetlo</th>
            <td>
              <Merac naziv="Svetlo" nivo={biljka.spec.svetlo} tekst={TEKST_SVETLA[biljka.spec.svetlo]} />
            </td>
          </tr>
          <tr>
            <th scope="row">Zalivanje</th>
            <td>
              <Merac naziv="Zalivanje" nivo={biljka.spec.voda} tekst={TEKST_VODE[biljka.spec.voda]} />
            </td>
          </tr>
          <tr>
            <th scope="row">Temperatura</th>
            <td>{biljka.spec.temperatura}</td>
          </tr>
          <tr>
            <th scope="row">Visina</th>
            <td>{biljka.spec.visina}</td>
          </tr>
          <tr>
            <th scope="row">Datum proizvodnje</th>
            <td>{formatDatuma(biljka.datumProizvodnje)}</td>
          </tr>
        </tbody>
      </table>

      <h2>Uputstvo za održavanje</h2>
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

      <h2>Recenzije kupaca</h2>
      <p>
        <Ocena vrednost={prosecnaOcena(biljka)} broj={brojOcena(biljka)} />
      </p>
      {recenzije.length === 0 ? (
        <p className="mute">Ova biljka još nema recenzija.</p>
      ) : (
        <ul className="recenzije">
          {recenzije.map((r, i) => (
            <li key={`${i}-${r.autor}-${r.datum}-${r.tekst}`} className="recenzija">
              <b>{r.autor}</b>
              <small className="mute">
                {' '}
                {formatDatuma(r.datum)} · {r.ocena} / 5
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
/* REFLEKSIJA (autor, 50–100 reči): */

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md, ai-log/37-zadatak10-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI pregledač. Zadatak 5 (AI izvršilac) ga je zamenio pravim katalogom sa pretragom po sedam kriterijuma. Zadatak 7: obrnutiOpsezi premešten u services/filterUrl.ts; dodat h2 ispred rezultata. Ispravka Zadatka 10: useNaslov (naslov kartice pregledača).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 5: logika obrnutih opsega bila je u prikazu i bez testa; premeštena u services/filterUrl.ts u Zadatku 7.
 */

import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Filteri from '../components/Filteri.tsx'
import DijalogRezervacije from '../components/DijalogRezervacije.tsx'
import KarticaBiljke from '../components/KarticaBiljke.tsx'
import { useNaslov } from '../components/useNaslov.ts'
import { mnozinaBiljaka } from '../components/mnozina.ts'
import type { Biljka, Filter } from '../models/modeli.ts'
import { filtriraj, sveCiljneGrupe, sviTipovi } from '../services/PlantService.ts'
import { aktivniFilteri, filterIzAdrese, filterUAdresu, obrnutiOpsezi } from '../services/filterUrl.ts'
import { useStanje } from '../stanje/Stanje.tsx'

export default function Katalog() {
  const { biljke } = useStanje()
  useNaslov('Katalog')
  const [params, postaviParametre] = useSearchParams()
  const [zaRezervaciju, postaviZaRezervaciju] = useState<Biljka | null>(null)

  // Filter živi u adresi: „nazad” u pregledaču vraća prethodnu pretragu.
  const upit = params.toString()
  const filter = useMemo(() => filterIzAdrese(upit), [upit])

  const rezultat = useMemo(() => filtriraj(biljke, filter), [biljke, filter])
  const oznake = aktivniFilteri(filter)
  const opsezi = obrnutiOpsezi(filter)
  const tipovi = useMemo(() => sviTipovi(biljke), [biljke])
  const grupe = useMemo(() => sveCiljneGrupe(biljke), [biljke])

  function primeni(f: Filter) {
    const novi = filterUAdresu(f)
    if (novi !== upit) postaviParametre(novi) // nova stavka u istoriji; isti filter je ne dodaje ponovo
  }

  const poslednja = oznake[oznake.length - 1]

  return (
    <>
      <h1>Katalog</h1>
      <p className="mute">Sve biljke prodavnice. Pretražujte po jednom ili po više kriterijuma odjednom.</p>

      <div className="katalog">
        <aside className="katalog-filteri">
          <Filteri filter={filter} tipovi={tipovi} ciljneGrupe={grupe} naPrimeni={primeni} />
        </aside>

        <section className="katalog-rezultati" aria-label="Rezultati pretrage">
          {oznake.length > 0 && (
            <div className="aktivni">
              <ul className="oznake" aria-label="Aktivni filteri">
                {oznake.map((o) => (
                  <li key={o.tekst}>
                    <button type="button" className="oznaka-dugme" aria-label={`Ukloni filter: ${o.tekst}`} onClick={() => primeni(o.bez)}>
                      {o.tekst} <span aria-hidden="true">×</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className="sporedno" onClick={() => primeni({})}>
                Obriši sve
              </button>
            </div>
          )}

          <h2 className="samo-citac">Rezultati pretrage</h2>
          <p className="broj-rezultata" role="status">
            Pronađeno: {mnozinaBiljaka(rezultat.length)}
          </p>

          {opsezi.map((poruka) => (
            <p key={poruka} className="upozorenje" role="alert">
              {poruka}
            </p>
          ))}

          {rezultat.length === 0 && opsezi.length === 0 && (
            <div className="prazno">
              <p>
                <b>Nijedna biljka ne zadovoljava sve zadate kriterijume</b> ({oznake.map((o) => o.tekst).join('; ')}).
              </p>
              <p>
                Pokušajte da uklonite jedan od njih
                {poslednja ? `, na primer „${poslednja.tekst}”,` : ''} ili da ga ublažite. Možete i da obrišete sve filtere.
              </p>
              <button type="button" onClick={() => primeni({})}>
                Obriši sve filtere
              </button>
            </div>
          )}

          <div className="mreza-kartica">
            {rezultat.map((b) => (
              <KarticaBiljke key={b.id} biljka={b} naRezervisi={postaviZaRezervaciju} />
            ))}
          </div>
        </section>
      </div>

      {zaRezervaciju && <DijalogRezervacije biljka={zaRezervaciju} naZatvori={() => postaviZaRezervaciju(null)} />}
    </>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

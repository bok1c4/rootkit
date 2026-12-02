/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/13-zadatak5-izvrsilac.md,
 *     ai-log/21-zadatak7-izvrsilac.md, ai-log/37-zadatak10-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md, ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI
 *     pregledač. Zadatak 5 (AI izvršilac) ga je zamenio pravim katalogom sa pretragom po sedam
 *     kriterijuma. Zadatak 7: obrnutiOpsezi premešten u services/filterUrl.ts; dodat h2 ispred
 *     rezultata. Ispravka Zadatka 10: useNaslov (naslov kartice pregledača). Zadatak 12: UI
 *     tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i engleskom. Drugi završni
 *     pregled: filtrira se sa filtrirajBiljke, pa naziv u adresi (?naziv=) pogađa biljku na oba
 *     jezika.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 5: logika obrnutih opsega bila je u prikazu i
 *     bez testa; premeštena u services/filterUrl.ts u Zadatku 7.
 */

import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Filteri from '../components/Filteri.tsx'
import DijalogRezervacije from '../components/DijalogRezervacije.tsx'
import KarticaBiljke from '../components/KarticaBiljke.tsx'
import { useNaslov } from '../components/useNaslov.ts'
import type { Biljka, Filter } from '../models/modeli.ts'
import { oznakaGrupe, oznakaTipa, poredjajPoOznaci } from '../i18n/index.ts'
import { filtrirajBiljke, sveCiljneGrupe, sviTipovi } from '../services/PlantService.ts'
import { aktivniFilteri, filterIzAdrese, filterUAdresu, obrnutiOpsezi } from '../services/filterUrl.ts'
import { useJezik } from '../stanje/Jezik.tsx'
import { useStanje } from '../stanje/Stanje.tsx'

export default function Katalog() {
  const { biljke } = useStanje()
  const { jezik, t } = useJezik()
  useNaslov(t.naslovi.katalog)
  const [params, postaviParametre] = useSearchParams()
  const [zaRezervaciju, postaviZaRezervaciju] = useState<Biljka | null>(null)

  // Filter živi u adresi: „nazad” u pregledaču vraća prethodnu pretragu.
  const upit = params.toString()
  const filter = useMemo(() => filterIzAdrese(upit), [upit])

  const rezultat = useMemo(() => filtrirajBiljke(biljke, filter), [biljke, filter])
  const oznake = aktivniFilteri(filter, jezik)
  const opsezi = obrnutiOpsezi(filter, jezik)
  // Tipovi i grupe su srpski ključevi, ali se nude po abecedi oznaka na izabranom jeziku.
  const tipovi = useMemo(() => poredjajPoOznaci(sviTipovi(biljke), (k) => oznakaTipa(t, k), jezik), [biljke, t, jezik])
  const grupe = useMemo(() => poredjajPoOznaci(sveCiljneGrupe(biljke), (k) => oznakaGrupe(t, k), jezik), [biljke, t, jezik])

  function primeni(f: Filter) {
    const novi = filterUAdresu(f)
    if (novi !== upit) postaviParametre(novi) // nova stavka u istoriji; isti filter je ne dodaje ponovo
  }

  const poslednja = oznake[oznake.length - 1]

  return (
    <>
      <h1>{t.katalog.naslov}</h1>
      <p className="mute">{t.katalog.podnaslov}</p>

      <div className="katalog">
        <aside className="katalog-filteri">
          <Filteri filter={filter} tipovi={tipovi} ciljneGrupe={grupe} naPrimeni={primeni} />
        </aside>

        <section className="katalog-rezultati" aria-label={t.katalog.rezultatiOznaka}>
          {oznake.length > 0 && (
            <div className="aktivni">
              <ul className="oznake" aria-label={t.katalog.aktivniFilteri}>
                {oznake.map((o) => (
                  <li key={o.tekst}>
                    <button type="button" className="oznaka-dugme" aria-label={t.katalog.ukloniFilter(o.tekst)} onClick={() => primeni(o.bez)}>
                      {o.tekst} <span aria-hidden="true">×</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className="sporedno" onClick={() => primeni({})}>
                {t.katalog.obrisiSve}
              </button>
            </div>
          )}

          <h2 className="samo-citac">{t.katalog.rezultatiOznaka}</h2>
          <p className="broj-rezultata" role="status">
            {t.katalog.pronadjeno(rezultat.length)}
          </p>

          {opsezi.map((poruka) => (
            <p key={poruka} className="upozorenje" role="alert">
              {poruka}
            </p>
          ))}

          {rezultat.length === 0 && opsezi.length === 0 && (
            <div className="prazno">
              <p>
                <b>{t.katalog.prazanNaslov}</b> ({oznake.map((o) => o.tekst).join('; ')}).
              </p>
              <p>{t.katalog.prazanSavet(poslednja?.tekst)}</p>
              <button type="button" onClick={() => primeni({})}>
                {t.katalog.obrisiSveFiltere}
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
/* REFLEKSIJA (autor, 50–100 reči):
 * Katalog prikazuje rezultate pretrage sa filterima, aktivnim oznakama i porukom kad nema
 * rezultata. AI ga je zamenio pravim katalogom u Zadatku 5; posle pregleda je obrnutiOpsezi
 * premešten u services/filterUrl.ts, jer logika nije imala test. Treba da razumem da je filter u
 * adresi: filterIzAdrese čita URL, filtrirajBiljke daje rezultat, a primeni() ažurira parametre, pa
 * „nazad” vraća prethodnu pretragu. Pre odbrane da proverim kako bih dodao novi kriterijum, što
 * ODBRANA.md opisuje.
 */

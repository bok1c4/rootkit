/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/40-zavrsni-ispravke.md, ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI
 *     pregledač. Zadatak 7: koristi broj iz services/filterUrl.ts umesto svoje kopije. Završne
 *     ispravke: kućice, izbor i datumi se primenjuju odmah (tekst i cena na „Primeni”/Enter),
 *     datumi jedan ispod drugog, primer u nagoveštaju je „poklon”. Zadatak 12: UI tekstovi
 *     prebačeni u rečnik (useJezik/t), prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 5: duplirana pomoćna funkcija za broj;
 *     ispravljeno u Zadatku 7.
 */

import { useId, useState, type FormEvent } from 'react'
import type { Filter } from '../models/modeli.ts'
import { oznakaGrupe, oznakaTipa } from '../i18n/index.ts'
import { broj } from '../services/filterUrl.ts'
import { useJezik } from '../stanje/Jezik.tsx'

interface Props {
  filter: Filter // ono što je trenutno u adresi
  tipovi: string[] // ponuđeni tipovi
  ciljneGrupe: string[] // ponuđene ciljne grupe
  naPrimeni: (f: Filter) => void
}

// Nacrt: ono što je u poljima, svi brojevi kao tekst. Tekstualna polja idu u adresu tek na „Primeni” (ili Enter);
// kućice, izbor i datumi se primenjuju odmah, da dugme ne mora da se traži ispod preloma.
interface Nacrt {
  naziv: string
  opis: string
  tipovi: string[]
  ciljnaGrupa: string
  datumOd: string
  datumDo: string
  cenaOd: string
  cenaDo: string
  minOcena: string
  tekstRecenzije: string
}

function izFiltera(f: Filter): Nacrt {
  return {
    naziv: f.naziv ?? '',
    opis: f.opis ?? '',
    tipovi: f.tipovi ?? [],
    ciljnaGrupa: f.ciljnaGrupa ?? '',
    datumOd: f.datumOd ?? '',
    datumDo: f.datumDo ?? '',
    cenaOd: f.cenaOd === undefined ? '' : String(f.cenaOd),
    cenaDo: f.cenaDo === undefined ? '' : String(f.cenaDo),
    minOcena: f.minOcena === undefined ? '' : String(f.minOcena),
    tekstRecenzije: f.tekstRecenzije ?? '',
  }
}

function uFilter(n: Nacrt): Filter {
  const f: Filter = {}
  if (n.naziv.trim()) f.naziv = n.naziv.trim()
  if (n.opis.trim()) f.opis = n.opis.trim()
  if (n.tipovi.length > 0) f.tipovi = n.tipovi
  if (n.ciljnaGrupa) f.ciljnaGrupa = n.ciljnaGrupa
  if (n.datumOd) f.datumOd = n.datumOd
  if (n.datumDo) f.datumDo = n.datumDo
  const cenaOd = broj(n.cenaOd)
  if (cenaOd !== undefined) f.cenaOd = cenaOd
  const cenaDo = broj(n.cenaDo)
  if (cenaDo !== undefined) f.cenaDo = cenaDo
  const minOcena = broj(n.minOcena)
  if (minOcena !== undefined) f.minOcena = minOcena
  if (n.tekstRecenzije.trim()) f.tekstRecenzije = n.tekstRecenzije.trim()
  return f
}

export default function Filteri({ filter, tipovi, ciljneGrupe, naPrimeni }: Props) {
  const { t } = useJezik()
  const [nacrt, postaviNacrt] = useState<Nacrt>(() => izFiltera(filter))
  const id = useId()

  // Kad se adresa promeni spolja (oznaka uklonjena, „Obriši sve”, „nazad”, brza pretraga), polja je prate.
  const [prethodni, postaviPrethodni] = useState(filter)
  if (filter !== prethodni) {
    postaviPrethodni(filter)
    postaviNacrt(izFiltera(filter))
  }

  function postavi<K extends keyof Nacrt>(kljuc: K, vrednost: Nacrt[K]) {
    postaviNacrt((n) => ({ ...n, [kljuc]: vrednost }))
  }

  // Isto što i postavi, ali odmah primenjuje ceo nacrt (jedna stavka u istoriji po promeni).
  function postaviIPrimeni<K extends keyof Nacrt>(kljuc: K, vrednost: Nacrt[K]) {
    const novi = { ...nacrt, [kljuc]: vrednost }
    postaviNacrt(novi)
    naPrimeni(uFilter(novi))
  }

  function promeniTip(tip: string, izabran: boolean) {
    const ostali = nacrt.tipovi.filter((t) => t !== tip)
    postaviIPrimeni('tipovi', izabran ? [...ostali, tip] : ostali)
  }

  function naSlanje(e: FormEvent) {
    e.preventDefault()
    naPrimeni(uFilter(nacrt))
  }

  // id-evi polja i njihovih objašnjenja
  const i = (ime: string) => `${id}-${ime}`

  return (
    <form className="filteri" onSubmit={naSlanje} aria-label={t.filteri.oznaka}>
      <h2>{t.filteri.naslov}</h2>

      <div className="polje">
        <label htmlFor={i('naziv')}>{t.filteri.naziv}</label>
        <input id={i('naziv')} type="text" value={nacrt.naziv} onChange={(e) => postavi('naziv', e.target.value)} aria-describedby={i('naziv-h')} />
        <p id={i('naziv-h')} className="hint">{t.filteri.nazivHint}</p>
      </div>

      <div className="polje">
        <label htmlFor={i('opis')}>{t.filteri.opis}</label>
        <input id={i('opis')} type="text" value={nacrt.opis} onChange={(e) => postavi('opis', e.target.value)} aria-describedby={i('opis-h')} />
        <p id={i('opis-h')} className="hint">{t.filteri.opisHint}</p>
      </div>

      <fieldset className="polje grupa" aria-describedby={i('tip-h')}>
        <legend>{t.filteri.tip}</legend>
        {tipovi.map((tip) => (
          <label key={tip} className="red">
            <input type="checkbox" checked={nacrt.tipovi.includes(tip)} onChange={(e) => promeniTip(tip, e.target.checked)} />
            {oznakaTipa(t, tip)}
          </label>
        ))}
        <p id={i('tip-h')} className="hint">{t.filteri.tipHint}</p>
      </fieldset>

      <div className="polje">
        <label htmlFor={i('grupa')}>{t.filteri.grupa}</label>
        <select id={i('grupa')} value={nacrt.ciljnaGrupa} onChange={(e) => postaviIPrimeni('ciljnaGrupa', e.target.value)} aria-describedby={i('grupa-h')}>
          <option value="">{t.filteri.sve}</option>
          {ciljneGrupe.map((g) => (
            <option key={g} value={g}>
              {oznakaGrupe(t, g)}
            </option>
          ))}
        </select>
        <p id={i('grupa-h')} className="hint">{t.filteri.grupaHint}</p>
      </div>

      <fieldset className="polje grupa" aria-describedby={i('datum-h')}>
        <legend>{t.filteri.datum}</legend>
        <div className="dva datumi">
          <div>
            <label htmlFor={i('datumOd')}>{t.filteri.od}</label>
            <input id={i('datumOd')} type="date" value={nacrt.datumOd} onChange={(e) => postaviIPrimeni('datumOd', e.target.value)} />
          </div>
          <div>
            <label htmlFor={i('datumDo')}>{t.filteri.do}</label>
            <input id={i('datumDo')} type="date" value={nacrt.datumDo} onChange={(e) => postaviIPrimeni('datumDo', e.target.value)} />
          </div>
        </div>
        <p id={i('datum-h')} className="hint">{t.filteri.datumHint}</p>
      </fieldset>

      <fieldset className="polje grupa" aria-describedby={i('cena-h')}>
        <legend>{t.filteri.cena}</legend>
        <div className="dva">
          <div>
            <label htmlFor={i('cenaOd')}>{t.filteri.od}</label>
            <input id={i('cenaOd')} type="number" min={0} step={1} value={nacrt.cenaOd} onChange={(e) => postavi('cenaOd', e.target.value)} />
          </div>
          <div>
            <label htmlFor={i('cenaDo')}>{t.filteri.do}</label>
            <input id={i('cenaDo')} type="number" min={0} step={1} value={nacrt.cenaDo} onChange={(e) => postavi('cenaDo', e.target.value)} />
          </div>
        </div>
        <p id={i('cena-h')} className="hint">{t.filteri.cenaHint}</p>
      </fieldset>

      <fieldset className="polje grupa" aria-describedby={i('rec-h')}>
        <legend>{t.filteri.recenzije}</legend>
        <label htmlFor={i('minOcena')}>{t.filteri.minOcena}</label>
        <select id={i('minOcena')} value={nacrt.minOcena} onChange={(e) => postaviIPrimeni('minOcena', e.target.value)}>
          <option value="">{t.filteri.bilaKoja}</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {t.filteri.iliVise(n)}
            </option>
          ))}
        </select>
        <label htmlFor={i('tekstRecenzije')}>{t.filteri.tekstRecenzije}</label>
        <input id={i('tekstRecenzije')} type="text" value={nacrt.tekstRecenzije} onChange={(e) => postavi('tekstRecenzije', e.target.value)} />
        <p id={i('rec-h')} className="hint">{t.filteri.recHint}</p>
      </fieldset>

      <button type="submit">{t.filteri.primeni}</button>
      <p className="hint">{t.filteri.primeniHint}</p>
    </form>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Komponenta je obrazac za pretragu kataloga po svim kriterijumima. AI ga je napisao u Zadatku 5;
 * posle pregleda koristi broj() iz filterUrl.ts umesto sopstvene kopije, a kućice, izbor i datumi
 * se primenjuju odmah. Treba da razumem nacrt: polja čuvaju tekst u stanju, a uFilter() ga pretvara
 * u Filter, pa tek onda ide u adresu. Tekstualna polja idu na „Primeni” ili Enter. Pre odbrane da
 * proverim kako se nacrt usklađuje kad se adresa promeni spolja, jer je taj deo komplikovan.
 */

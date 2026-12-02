/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md, ai-log/40-zavrsni-ispravke.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI pregledač. Zadatak 7: koristi broj iz services/filterUrl.ts umesto svoje kopije. Završne ispravke: kućice, izbor i datumi se primenjuju odmah (tekst i cena na „Primeni”/Enter), datumi jedan ispod drugog, primer u nagoveštaju je „poklon”.
 * (4) Uočena ograničenja ili greške: pregled Zadatka 5: duplirana pomoćna funkcija za broj; ispravljeno u Zadatku 7.
 */

import { useId, useState, type FormEvent } from 'react'
import type { Filter } from '../models/modeli.ts'
import { broj } from '../services/filterUrl.ts'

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
    <form className="filteri" onSubmit={naSlanje} aria-label="Pretraga biljaka">
      <h2>Pretraga</h2>

      <div className="polje">
        <label htmlFor={i('naziv')}>Naziv</label>
        <input id={i('naziv')} type="text" value={nacrt.naziv} onChange={(e) => postavi('naziv', e.target.value)} aria-describedby={i('naziv-h')} />
        <p id={i('naziv-h')} className="hint">Deo naziva, na primer „sans”.</p>
      </div>

      <div className="polje">
        <label htmlFor={i('opis')}>Opis, sadnja i nega</label>
        <input id={i('opis')} type="text" value={nacrt.opis} onChange={(e) => postavi('opis', e.target.value)} aria-describedby={i('opis-h')} />
        <p id={i('opis-h')} className="hint">Reč iz opisa, uputstva za sadnju ili nege, na primer „saksija”.</p>
      </div>

      <fieldset className="polje grupa" aria-describedby={i('tip-h')}>
        <legend>Tip</legend>
        {tipovi.map((t) => (
          <label key={t} className="red">
            <input type="checkbox" checked={nacrt.tipovi.includes(t)} onChange={(e) => promeniTip(t, e.target.checked)} />
            {t}
          </label>
        ))}
        <p id={i('tip-h')} className="hint">Izaberite jedan ili više; biljka sme da ima bilo koji od izabranih.</p>
      </fieldset>

      <div className="polje">
        <label htmlFor={i('grupa')}>Ciljna grupa</label>
        <select id={i('grupa')} value={nacrt.ciljnaGrupa} onChange={(e) => postaviIPrimeni('ciljnaGrupa', e.target.value)} aria-describedby={i('grupa-h')}>
          <option value="">sve</option>
          {ciljneGrupe.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <p id={i('grupa-h')} className="hint">Za koga je biljka, na primer „početnik”.</p>
      </div>

      <fieldset className="polje grupa" aria-describedby={i('datum-h')}>
        <legend>Datum proizvodnje</legend>
        <div className="dva datumi">
          <div>
            <label htmlFor={i('datumOd')}>Od</label>
            <input id={i('datumOd')} type="date" value={nacrt.datumOd} onChange={(e) => postaviIPrimeni('datumOd', e.target.value)} />
          </div>
          <div>
            <label htmlFor={i('datumDo')}>Do</label>
            <input id={i('datumDo')} type="date" value={nacrt.datumDo} onChange={(e) => postaviIPrimeni('datumDo', e.target.value)} />
          </div>
        </div>
        <p id={i('datum-h')} className="hint">Biljke proizvedene u ovom razdoblju; može i samo jedna granica.</p>
      </fieldset>

      <fieldset className="polje grupa" aria-describedby={i('cena-h')}>
        <legend>Cena (RSD)</legend>
        <div className="dva">
          <div>
            <label htmlFor={i('cenaOd')}>Od</label>
            <input id={i('cenaOd')} type="number" min={0} step={1} value={nacrt.cenaOd} onChange={(e) => postavi('cenaOd', e.target.value)} />
          </div>
          <div>
            <label htmlFor={i('cenaDo')}>Do</label>
            <input id={i('cenaDo')} type="number" min={0} step={1} value={nacrt.cenaDo} onChange={(e) => postavi('cenaDo', e.target.value)} />
          </div>
        </div>
        <p id={i('cena-h')} className="hint">Cena u dinarima, na primer od 500 do 2000.</p>
      </fieldset>

      <fieldset className="polje grupa" aria-describedby={i('rec-h')}>
        <legend>Recenzije</legend>
        <label htmlFor={i('minOcena')}>Najmanja prosečna ocena</label>
        <select id={i('minOcena')} value={nacrt.minOcena} onChange={(e) => postaviIPrimeni('minOcena', e.target.value)}>
          <option value="">bilo koja</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n} ili više
            </option>
          ))}
        </select>
        <label htmlFor={i('tekstRecenzije')}>Tekst u recenzijama</label>
        <input id={i('tekstRecenzije')} type="text" value={nacrt.tekstRecenzije} onChange={(e) => postavi('tekstRecenzije', e.target.value)} />
        <p id={i('rec-h')} className="hint">Prosečna ocena biljke i reč koju neka recenzija sadrži, na primer „poklon”.</p>
      </fieldset>

      <button type="submit">Primeni</button>
      <p className="hint">Tip, ciljna grupa, datum i ocena se primenjuju čim ih izaberete; za tekst i cenu pritisnite „Primeni” ili Enter.</p>
    </form>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */

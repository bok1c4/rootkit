/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 8 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Biljka, Filter } from '../../models/modeli.ts'
import type { Namera, Odgovor, StanjeAgenta } from '../../models/agent.ts'
import { mnozinaBiljaka, mnozinaOcena } from '../../components/mnozina.ts'
import { biljkaPoId, brojOcena, filtriraj, prosecnaOcena, rangCene } from '../PlantService.ts'
import { formatCene, formatDatuma, skrati } from '../format.ts'

type Rezultat = { stanje: StanjeAgenta; odgovori: Odgovor[] }

export const POCETNO_STANJE: StanjeAgenta = { korak: 'pocetak', filter: {}, pogoci: [], prikazano: 0, nacrt: {} }

const PO_STRANI = 3
const NAZAD_I_ISPOCETKA = ['nazad', 'ispočetka']
// Brzi odgovori za pitanje „po čemu tražim”: po jedan za svaki od sedam kriterijuma.
const BRZI_KRITERIJUMI = ['za početnike', 'sobna', 'do 1000', 'ocena bar 4', '2026', 'opis zalivanje', 'recenzija kancelarija', 'naziv lavanda']

export function pozdrav(): Odgovor {
  return {
    tekst:
      'Zdravo, ja sam sudo. Mogu da pronađem biljku po nazivu, opisu, tipu, ciljnoj grupi, datumu proizvodnje, ceni ili recenzijama, i da vam je rezervišem. Šta želite?',
    brzi: ['Nađi biljku', 'Naruči biljku', 'Pomoć'],
  }
}

// ---------- tekst o biljci ----------

// Prva rečenica opisa, skraćena da ostane čitljiva u balonu.
function kratakOpis(opis: string): string {
  const prva = /^.*?[.!?](?=\s|$)/s.exec(opis)
  return skrati(prva ? prva[0] : opis, 120)
}

function tekstOcene(b: Biljka): string {
  const n = brojOcena(b)
  if (n === 0) return 'još nema ocena'
  return `${String(prosecnaOcena(b)).replace('.', ',')} / 5 (${n} ${mnozinaOcena(n)})`
}

// Jedan blok teksta po biljci: naziv, opis, tip, ciljna grupa, datum, cena sa rangom, ocena.
function blokBiljke(b: Biljka): string {
  return [
    b.naziv,
    kratakOpis(b.opis),
    `Tip: ${b.tipovi.join(', ')}`,
    `Za: ${b.ciljneGrupe.join(', ')}`,
    `Proizvedeno: ${formatDatuma(b.datumProizvodnje)}`,
    `Cena: ${formatCene(b.cena)} (${rangCene(b.cena)} rang)`,
    `Ocena: ${tekstOcene(b)}`,
  ].join('\n')
}

// ---------- pitanje i brzi odgovori za svaki korak ----------

// Imena biljaka za brze odgovore: pogoci tekuće pretrage, a bez njih tri najbolje ocenjene.
function predloziBiljaka(stanje: StanjeAgenta, biljke: Biljka[]): string[] {
  const izPretrage = stanje.pogoci.map((id) => biljkaPoId(biljke, id)).filter((b) => b !== undefined)
  const izbor =
    izPretrage.length > 0 ? izPretrage.slice(0, 4) : [...biljke].sort((a, b) => prosecnaOcena(b) - prosecnaOcena(a)).slice(0, 3)
  return izbor.map((b) => b.naziv)
}

function imaJos(stanje: StanjeAgenta): boolean {
  return stanje.korak === 'pretraga' && stanje.prikazano < stanje.pogoci.length
}

function brziZaKorak(stanje: StanjeAgenta, biljke: Biljka[]): string[] {
  switch (stanje.korak) {
    case 'pocetak':
      return pozdrav().brzi ?? []
    case 'pretraga':
      return [...(imaJos(stanje) ? ['Još predloga'] : []), 'Naruči biljku', 'do 1000', 'za početnike', ...NAZAD_I_ISPOCETKA]
    case 'nar_biljka':
      return [...predloziBiljaka(stanje, biljke), ...NAZAD_I_ISPOCETKA]
    case 'nar_kolicina':
      return ['1', '2', '3', ...NAZAD_I_ISPOCETKA]
    case 'nar_preuzimanje':
      return ['Dostava', 'Lično', ...NAZAD_I_ISPOCETKA]
    case 'nar_potvrda':
      return ['Da', 'Ne', ...NAZAD_I_ISPOCETKA]
  }
}

function sazetak(stanje: StanjeAgenta, biljke: Biljka[]): string {
  const { biljkaId, kolicina, preuzimanje } = stanje.nacrt
  const b = biljkaId === undefined ? undefined : biljkaPoId(biljke, biljkaId)
  if (!b || kolicina === undefined || preuzimanje === undefined) return 'Rezervacija nije potpuna.'
  const nacin = preuzimanje === 'dostava' ? 'dostava' : 'lično preuzimanje'
  return `Rezervacija: ${kolicina} × ${b.naziv}, ${nacin}, ukupno ${formatCene(b.cena * kolicina)}.`
}

// Pitanje koje sudo postavlja u datom koraku.
function pitanje(stanje: StanjeAgenta, biljke: Biljka[]): string {
  switch (stanje.korak) {
    case 'pocetak':
      return 'Šta želite: da nađem biljku ili da vam je rezervišem?'
    case 'pretraga':
      return stanje.pogoci.length > 0
        ? 'Možete da suzite pretragu (npr. „do 1000”) ili da izaberete biljku za rezervaciju.'
        : 'Navedite po čemu da tražim, npr. „do 1000” ili „za početnike”.'
    case 'nar_biljka':
      return 'Koju biljku želite da rezervišete?'
    case 'nar_kolicina': {
      const b = stanje.nacrt.biljkaId === undefined ? undefined : biljkaPoId(biljke, stanje.nacrt.biljkaId)
      return `Koliko komada${b ? ` biljke „${b.naziv}”` : ''} želite (1–99)?`
    }
    case 'nar_preuzimanje':
      return 'Kako želite da preuzmete biljku: dostava ili lično?'
    case 'nar_potvrda':
      return `${sazetak(stanje, biljke)} Potvrđujete li?`
  }
}

// Odgovor „pitanje tekućeg koraka” (uz neobavezan uvod) sa brzim odgovorima tog koraka.
function odgovorZaKorak(stanje: StanjeAgenta, biljke: Biljka[], uvod = ''): Odgovor {
  return { tekst: `${uvod}${pitanje(stanje, biljke)}`, brzi: brziZaKorak(stanje, biljke) }
}

function bezPromene(stanje: StanjeAgenta, biljke: Biljka[], uvod: string): Rezultat {
  return { stanje, odgovori: [odgovorZaKorak(stanje, biljke, uvod)] }
}

// ---------- pretraga ----------

const OZNAKE_KRITERIJUMA: Record<keyof Filter, string> = {
  naziv: 'naziv',
  opis: 'opis',
  tipovi: 'tip',
  ciljnaGrupa: 'ciljna grupa',
  datumOd: 'datum proizvodnje',
  datumDo: 'datum proizvodnje',
  cenaOd: 'cena',
  cenaDo: 'cena',
  minOcena: 'ocena',
  tekstRecenzije: 'recenzija',
}

function pogoci(stanje: StanjeAgenta, biljke: Biljka[], od: number, doKraja: number): Biljka[] {
  return stanje.pogoci
    .slice(od, doKraja)
    .map((id) => biljkaPoId(biljke, id))
    .filter((b) => b !== undefined)
}

// Odgovor sa biljkama od indeksa `od` do stanje.prikazano: tekst + prilog plant_list.
function prikaziPogotke(stanje: StanjeAgenta, biljke: Biljka[], od: number, uvod: string): Odgovor {
  const prikaz = pogoci(stanje, biljke, od, stanje.prikazano)
  return {
    tekst: `${uvod}\n\n${prikaz.map(blokBiljke).join('\n\n')}`,
    prilog: { tip: 'plant_list', biljke: prikaz },
    brzi: brziZaKorak(stanje, biljke),
  }
}

function pretrazi(stanje: StanjeAgenta, noviFilter: Filter, biljke: Biljka[]): Rezultat {
  const osnova = stanje.korak === 'pretraga' ? stanje : POCETNO_STANJE
  const kriterijumi = Object.keys(noviFilter) as (keyof Filter)[]
  if (kriterijumi.length === 0) {
    return {
      stanje: { ...osnova, korak: 'pretraga' },
      odgovori: [
        {
          tekst:
            'Po čemu da tražim? Možete da navedete naziv, opis (npr. „opis zalivanje”), tip, ciljnu grupu, godinu proizvodnje, cenu, ocenu ili reč iz recenzije.',
          brzi: [...BRZI_KRITERIJUMI, 'ispočetka'],
        },
      ],
    }
  }
  const filter = { ...osnova.filter, ...noviFilter }
  const ids = filtriraj(biljke, filter).map((b) => b.id)
  const novo: StanjeAgenta = { korak: 'pretraga', filter, pogoci: ids, prikazano: Math.min(PO_STRANI, ids.length), nacrt: {} }
  if (ids.length === 0) {
    const poslednji = OZNAKE_KRITERIJUMA[kriterijumi[kriterijumi.length - 1]]
    return {
      stanje: novo,
      odgovori: [
        {
          tekst: `Nema biljke koja ispunjava sve kriterijume. Najnoviji kriterijum je „${poslednji}”: probajte bez njega ili recite „ispočetka”.`,
          brzi: ['ispočetka', 'nazad', 'Pomoć'],
        },
      ],
    }
  }
  const prvi = `Našao sam ${mnozinaBiljaka(ids.length)}.`
  const uvod = ids.length > novo.prikazano ? `${prvi} Prikazujem prve ${novo.prikazano}:` : prvi
  return { stanje: novo, odgovori: [prikaziPogotke(novo, biljke, 0, uvod)] }
}

function jos(stanje: StanjeAgenta, biljke: Biljka[]): Rezultat {
  if (!imaJos(stanje)) return bezPromene(stanje, biljke, 'Nema više predloga. ')
  const od = stanje.prikazano
  const novo = { ...stanje, prikazano: Math.min(od + PO_STRANI, stanje.pogoci.length) }
  const uvod = `Biljke ${od + 1}–${novo.prikazano} od ${stanje.pogoci.length}:`
  return { stanje: novo, odgovori: [prikaziPogotke(novo, biljke, od, uvod)] }
}

// ---------- naručivanje ----------

function naruci(stanje: StanjeAgenta, biljkaId: number | undefined, biljke: Biljka[]): Rezultat {
  const biljka = biljkaId === undefined ? undefined : biljkaPoId(biljke, biljkaId)
  const novo: StanjeAgenta = biljka
    ? { ...stanje, korak: 'nar_kolicina', nacrt: { biljkaId: biljka.id } }
    : { ...stanje, korak: 'nar_biljka', nacrt: {} }
  return { stanje: novo, odgovori: [odgovorZaKorak(novo, biljke)] }
}

function kolicina(stanje: StanjeAgenta, n: number, biljke: Biljka[]): Rezultat {
  if (stanje.korak !== 'nar_kolicina') return bezPromene(stanje, biljke, 'Količinu biramo kad naručujete. ')
  if (!Number.isInteger(n) || n < 1 || n > 99) return bezPromene(stanje, biljke, 'Količina mora biti ceo broj od 1 do 99. ')
  const novo: StanjeAgenta = { ...stanje, korak: 'nar_preuzimanje', nacrt: { ...stanje.nacrt, kolicina: n } }
  return { stanje: novo, odgovori: [odgovorZaKorak(novo, biljke)] }
}

function preuzimanje(stanje: StanjeAgenta, nacin: 'dostava' | 'licno', biljke: Biljka[]): Rezultat {
  if (stanje.korak !== 'nar_preuzimanje' && stanje.korak !== 'nar_potvrda') {
    return bezPromene(stanje, biljke, 'Preuzimanje biramo kad naručujete. ')
  }
  const novo: StanjeAgenta = { ...stanje, korak: 'nar_potvrda', nacrt: { ...stanje.nacrt, preuzimanje: nacin } }
  return { stanje: novo, odgovori: [odgovorZaKorak(novo, biljke)] }
}

function potvrdi(stanje: StanjeAgenta, biljke: Biljka[], prijavljen: boolean): Rezultat {
  if (stanje.korak !== 'nar_potvrda') return bezPromene(stanje, biljke, 'Nema ničega da se potvrdi. ')
  const { biljkaId, kolicina: n, preuzimanje: nacin } = stanje.nacrt
  const b = biljkaId === undefined ? undefined : biljkaPoId(biljke, biljkaId)
  if (!b || n === undefined || nacin === undefined) return naruci(POCETNO_STANJE, undefined, biljke)
  if (!prijavljen) {
    return {
      stanje,
      odgovori: [
        {
          tekst: 'Za rezervaciju morate da se prijavite. Posle prijave nastavljamo razgovor.',
          prilog: { tip: 'login_required' },
          brzi: NAZAD_I_ISPOCETKA,
        },
      ],
    }
  }
  return {
    stanje: POCETNO_STANJE,
    odgovori: [
      {
        tekst: `Rezervisano: ${n} × ${b.naziv}. Stavka je u korpi sa statusom „rezervisano”.`,
        prilog: { tip: 'create_order', biljkaId: b.id, kolicina: n, preuzimanje: nacin },
        brzi: pozdrav().brzi,
      },
    ],
  }
}

// „nazad”: korak unazad, a polje koje se preskače briše se iz nacrta.
function nazad(stanje: StanjeAgenta, biljke: Biljka[]): Rezultat {
  const { biljkaId, kolicina: n } = stanje.nacrt
  let novo: StanjeAgenta
  switch (stanje.korak) {
    case 'nar_potvrda':
      novo = { ...stanje, korak: 'nar_preuzimanje', nacrt: { biljkaId, kolicina: n } }
      break
    case 'nar_preuzimanje':
      novo = { ...stanje, korak: 'nar_kolicina', nacrt: { biljkaId } }
      break
    case 'nar_kolicina':
      novo = { ...stanje, korak: 'nar_biljka', nacrt: {} }
      break
    case 'nar_biljka':
    case 'pretraga':
      novo = POCETNO_STANJE
      break
    case 'pocetak':
      return bezPromene(stanje, biljke, 'Već ste na početku. ')
  }
  return { stanje: novo, odgovori: [odgovorZaKorak(novo, biljke)] }
}

// ---------- ostalo ----------

function pomoc(stanje: StanjeAgenta, biljke: Biljka[]): Odgovor {
  return {
    tekst:
      'Mogu da tražim biljke po nazivu, opisu, tipu, ciljnoj grupi, datumu proizvodnje, ceni, oceni i recenzijama (npr. „sobna do 1000”). Mogu i da vodim rezervaciju: biljka, količina, preuzimanje, potvrda. Rečju „nazad” vraćate se korak unazad, a „ispočetka” počinje iznova.',
    brzi: brziZaKorak(stanje, biljke),
  }
}

function oKorisniku(stanje: StanjeAgenta, biljke: Biljka[], prijavljen: boolean): Odgovor {
  if (prijavljen) {
    return {
      tekst: 'Prijavljeni ste. Svoje podatke (ime, email, adresu, omiljene vrste) vidite i menjate na stranici Profil.',
      brzi: brziZaKorak(stanje, biljke),
    }
  }
  return {
    tekst: 'Niste prijavljeni. Prijavite se ili se registrujte da biste rezervisali biljke i videli korpu.',
    prilog: { tip: 'login_required' },
    brzi: brziZaKorak(stanje, biljke),
  }
}

// Glavna funkcija agenta: (stanje, namera) → novo stanje i odgovori. Čista, bez bočnih efekata.
export function sledeciKorak(stanje: StanjeAgenta, namera: Namera, biljke: Biljka[], prijavljen: boolean): Rezultat {
  switch (namera.intent) {
    case 'greet':
      return { stanje, odgovori: [pozdrav()] }
    case 'help':
      return { stanje, odgovori: [pomoc(stanje, biljke)] }
    case 'about_user':
      return { stanje, odgovori: [oKorisniku(stanje, biljke, prijavljen)] }
    case 'back':
      return nazad(stanje, biljke)
    case 'restart':
      return { stanje: POCETNO_STANJE, odgovori: [{ ...pozdrav(), tekst: `Počinjemo ispočetka. ${pozdrav().tekst}` }] }
    case 'search':
      return pretrazi(stanje, namera.filter, biljke)
    case 'more':
      return jos(stanje, biljke)
    case 'order':
      return naruci(stanje, namera.biljkaId, biljke)
    case 'quantity':
      return kolicina(stanje, namera.kolicina, biljke)
    case 'pickup':
      return preuzimanje(stanje, namera.preuzimanje, biljke)
    case 'confirm':
      return potvrdi(stanje, biljke, prijavljen)
    case 'deny':
      return stanje.korak === 'pocetak' || stanje.korak === 'pretraga' ? bezPromene(stanje, biljke, 'U redu. ') : nazad(stanje, biljke)
    case 'nlu_fallback':
      return bezPromene(stanje, biljke, 'Nisam razumeo. ')
  }
}

/* REFLEKSIJA (autor, 50–100 reči): */

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/27-zadatak8-ispravka1.md, ai-log/29-zadatak8-ispravka2.md, ai-log/31-zadatak9-izvrsilac.md, ai-log/40-zavrsni-ispravke.md, ai-log/42-zadatak11-izvrsilac.md, ai-log/48-zadatak13-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 8 iz plana; pregleda ga AI pregledač. Ispravka 1: ime korisnika, „Tražim: …”, „nazad” uklanja poslednji kriterijum, prekid rezervacije, sažetak recenzije. Ispravka 2: „nazad” u pretrazi počinje sa „Tražim: …”, bez duplog reda kad nema ocena. Zadatak 9: „Našao sam 1 biljku” (akuzativ); izvezeni redoviBiljke i blokBiljke za panel agenta. Završne ispravke: BRZI_KRITERIJUMI je izvezen i koristi „recenzija poklon”; pozdrav usred naručivanja nudi brze odgovore tekućeg koraka; „nazad” iz izbora biljke vraća ranije pogotke pretrage; obrnuti opseg cene ili datuma dobija objašnjenje. Posle prijave nastavlja se samo kad je prijava tražena pri potvrdi (nastavi). Zadatak 11: odgovor „Pomoć” pominje prečicu Ctrl+K. Zadatak 13, sitne ispravke Zadatka 12: mnozina.ts premešten u src/services; jezik dokumenta je sr-Latn; temperatura i visina tri biljke su neutralne za jezik; TEKST_SVETLA/TEKST_VODE uklonjeni iz PlantService.
 * (4) Uočena ograničenja ili greške: pregled Zadatka 8: sudo nije mogao da kaže ime korisnika, kriterijumi pretrage su se tiho sabirali bez prikaza, a „nazad” je brisao celu pretragu; ispravljeno (R26); sitno, nije ispravljeno: korak.ts uvozi pomoćnike za množinu iz src/components, odricanje u početku i pretrazi samo odgovara „U redu.”, pokaziPretragu ima pozicione parametre.
 */

import type { Biljka, Filter, Preuzimanje } from '../../models/modeli.ts'
import type { Namera, Odgovor, StanjeAgenta } from '../../models/agent.ts'
import { mnozinaBiljakaAkuzativ, mnozinaOcena } from '../mnozina.ts'
import { biljkaPoId, brojOcena, filtriraj, prosecnaOcena, rangCene } from '../PlantService.ts'
import { formatCene, formatDatuma, skrati } from '../format.ts'
import { obrnutiOpsezi } from '../filterUrl.ts'

type Rezultat = { stanje: StanjeAgenta; odgovori: Odgovor[] }

export const POCETNO_STANJE: StanjeAgenta = { korak: 'pocetak', filter: {}, prethodniFilteri: [], pogoci: [], prikazano: 0, nacrt: {} }

const PO_STRANI = 3
const NAZAD_I_ISPOCETKA = ['nazad', 'ispočetka']
// Brzi odgovori za pitanje „po čemu tražim”: po jedan za svaki od sedam kriterijuma.
export const BRZI_KRITERIJUMI = ['za početnike', 'sobna', 'do 1000', 'ocena bar 4', '2026', 'opis zalivanje', 'recenzija poklon', 'naziv lavanda']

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

// Tekst najnovije recenzije u navodnicima, skraćen na oko 60 znakova.
function sazetakRecenzije(b: Biljka): string {
  const najnovija = b.recenzije.reduce((a, r) => (r.datum > a.datum ? r : a))
  return `„${skrati(najnovija.tekst, 60)}”`
}

// Redovi teksta o biljci: naziv, opis, tip, ciljna grupa, datum, cena sa rangom, ocena (i poslednja recenzija).
// Koristi ih i panel agenta, da kartica biljke prikaže iste podatke kao tekst odgovora.
export function redoviBiljke(b: Biljka): string[] {
  return [
    b.naziv,
    kratakOpis(b.opis),
    `Tip: ${b.tipovi.join(', ')}`,
    `Za: ${b.ciljneGrupe.join(', ')}`,
    `Proizvedeno: ${formatDatuma(b.datumProizvodnje)}`,
    `Cena: ${formatCene(b.cena)} (${rangCene(b.cena)} rang)`,
    `Ocena: ${tekstOcene(b)}`,
    ...(b.recenzije.length > 0 ? [`Poslednja recenzija: ${sazetakRecenzije(b)}`] : []),
  ]
}

// Jedan blok teksta po biljci.
export function blokBiljke(b: Biljka): string {
  return redoviBiljke(b).join('\n')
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

// Aktivni kriterijumi običnim rečima, redom kojim su dodavani: „tip malo svetla, naziv lavanda”.
function opisiFilter(f: Filter): string {
  const delovi: string[] = []
  let datumGotov = false
  for (const kljuc of Object.keys(f) as (keyof Filter)[]) {
    if (kljuc === 'naziv') delovi.push(`naziv ${f.naziv}`)
    else if (kljuc === 'opis') delovi.push(`opis ${f.opis}`)
    else if (kljuc === 'tipovi') delovi.push(`tip ${(f.tipovi ?? []).join(' ili ')}`)
    else if (kljuc === 'ciljnaGrupa') delovi.push(`ciljna grupa ${f.ciljnaGrupa}`)
    else if (kljuc === 'cenaOd') delovi.push(`cena od ${formatCene(f.cenaOd ?? 0)}`)
    else if (kljuc === 'cenaDo') delovi.push(`cena do ${formatCene(f.cenaDo ?? 0)}`)
    else if (kljuc === 'minOcena') delovi.push(`ocena najmanje ${f.minOcena}`)
    else if (kljuc === 'tekstRecenzije') delovi.push(`recenzija „${f.tekstRecenzije}”`)
    else if (!datumGotov) {
      datumGotov = true
      const { datumOd, datumDo } = f
      if (datumOd && datumDo && datumOd.slice(0, 4) === datumDo.slice(0, 4) && datumOd.endsWith('-01-01') && datumDo.endsWith('-12-31')) {
        delovi.push(`godina ${datumOd.slice(0, 4)}`)
      } else {
        if (datumOd) delovi.push(`proizvedeno od ${formatDatuma(datumOd)}`)
        if (datumDo) delovi.push(`proizvedeno do ${formatDatuma(datumDo)}`)
      }
    }
  }
  return delovi.join(', ')
}

// Pokreće pretragu sa datim filterom i vraća novo stanje i odgovor. `poslednji` je kriterijum
// koji je korisnik upravo dodao (za poruku kad nema pogodaka); `uvod` je početak odgovora.
function pokaziPretragu(filter: Filter, prethodni: Filter[], biljke: Biljka[], uvod: string, poslednji?: keyof Filter, napomena = ''): Rezultat {
  const ids = filtriraj(biljke, filter).map((b) => b.id)
  const novo: StanjeAgenta = { korak: 'pretraga', filter, prethodniFilteri: prethodni, pogoci: ids, prikazano: Math.min(PO_STRANI, ids.length), nacrt: {} }
  const obrnuto = obrnutiOpsezi(filter)
  const aktivni = `${uvod}${opisiFilter(filter)}.${napomena}${obrnuto.length > 0 ? ` ${obrnuto.join(' ')}` : ''}`
  if (ids.length === 0) {
    const kljucevi = Object.keys(filter) as (keyof Filter)[]
    const oznaka = OZNAKE_KRITERIJUMA[poslednji ?? kljucevi[kljucevi.length - 1]]
    return {
      stanje: novo,
      odgovori: [
        {
          tekst: `${aktivni} Nema biljke koja ispunjava sve kriterijume. Najnoviji kriterijum je „${oznaka}”. Recite „nazad” da uklonim poslednji kriterijum.`,
          brzi: ['nazad', 'ispočetka', 'Pomoć'],
        },
      ],
    }
  }
  const prvi = `Našao sam ${mnozinaBiljakaAkuzativ(ids.length)}.`
  const nastavak = ids.length > novo.prikazano ? `${prvi} Prikazujem prve ${novo.prikazano}:` : prvi
  return { stanje: novo, odgovori: [prikaziPogotke(novo, biljke, 0, `${aktivni} ${nastavak}`)] }
}

function pretrazi(stanje: StanjeAgenta, noviFilter: Filter, biljke: Biljka[]): Rezultat {
  const uPretrazi = stanje.korak === 'pretraga'
  const prekida = stanje.korak === 'nar_kolicina' || stanje.korak === 'nar_preuzimanje' || stanje.korak === 'nar_potvrda'
  const osnova = uPretrazi ? stanje : POCETNO_STANJE
  const kriterijumi = Object.keys(noviFilter) as (keyof Filter)[]
  if (kriterijumi.length === 0) {
    return {
      stanje: { ...osnova, korak: 'pretraga' },
      odgovori: [
        {
          tekst: `${prekida ? 'Prekidam rezervaciju. ' : ''}Po čemu da tražim? Možete da navedete naziv, opis (npr. „opis zalivanje”), tip, ciljnu grupu, godinu proizvodnje, cenu, ocenu ili reč iz recenzije.`,
          brzi: [...BRZI_KRITERIJUMI, 'ispočetka'],
        },
      ],
    }
  }
  const imaStari = Object.keys(osnova.filter).length > 0
  const prethodni = imaStari ? [...osnova.prethodniFilteri, osnova.filter] : osnova.prethodniFilteri
  const uvod = prekida ? 'Prekidam rezervaciju i tražim: ' : 'Tražim: '
  return pokaziPretragu({ ...osnova.filter, ...noviFilter }, prethodni, biljke, uvod, kriterijumi[kriterijumi.length - 1])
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

function preuzimanje(stanje: StanjeAgenta, nacin: Preuzimanje, biljke: Biljka[]): Rezultat {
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
          prilog: { tip: 'login_required', nastavi: true },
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
    case 'pretraga': {
      const prethodni = stanje.prethodniFilteri
      if (prethodni.length === 0) {
        novo = POCETNO_STANJE
        break
      }
      return pokaziPretragu(prethodni[prethodni.length - 1], prethodni.slice(0, -1), biljke, 'Tražim: ', undefined, ' Uklonio sam poslednji kriterijum.')
    }
    case 'nar_biljka':
      // Ako je pre naručivanja bilo pretrage, vraćamo se na nju i ponovo prikazujemo pogotke.
      if (Object.keys(stanje.filter).length > 0) {
        return pokaziPretragu(stanje.filter, stanje.prethodniFilteri, biljke, 'Tražim: ')
      }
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
      'Mogu da tražim biljke po nazivu, opisu, tipu, ciljnoj grupi, datumu proizvodnje, ceni, oceni i recenzijama (npr. „sobna do 1000”). Mogu i da vodim rezervaciju: biljka, količina, preuzimanje, potvrda. Rečju „nazad” vraćate se korak unazad, a „ispočetka” počinje iznova. Panel otvarate i zatvarate dugmetom sudo ili prečicom Ctrl+K.',
    brzi: brziZaKorak(stanje, biljke),
  }
}

function oKorisniku(stanje: StanjeAgenta, biljke: Biljka[], prijavljen: boolean, ime?: string): Odgovor {
  if (prijavljen) {
    return {
      tekst: `${ime ? `Prijavljeni ste kao ${ime}.` : 'Prijavljeni ste.'} Svoje podatke (ime, email, adresu, omiljene vrste) vidite i menjate na stranici Profil.`,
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
export function sledeciKorak(
  stanje: StanjeAgenta,
  namera: Namera,
  biljke: Biljka[],
  prijavljen: boolean,
  imeKorisnika?: string,
): Rezultat {
  switch (namera.intent) {
    case 'greet':
      // Pozdrav usred razgovora nudi brze odgovore tekućeg koraka (sa „nazad” i „ispočetka”).
      return { stanje, odgovori: [{ ...pozdrav(), brzi: brziZaKorak(stanje, biljke) }] }
    case 'help':
      return { stanje, odgovori: [pomoc(stanje, biljke)] }
    case 'about_user':
      return { stanje, odgovori: [oKorisniku(stanje, biljke, prijavljen, imeKorisnika)] }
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

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 8 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Biljka, Filter } from '../../models/modeli.ts'
import type { Namera, StanjeAgenta } from '../../models/agent.ts'
import { sveCiljneGrupe, sviTipovi } from '../PlantService.ts'
import { normalizuj } from '../tekst.ts'

const NERAZUMLJIVO: Namera = { intent: 'nlu_fallback' }

// Poruka → niz reči: mala slova, bez dijakritika i znakova interpunkcije.
function reci(poruka: string): string[] {
  return normalizuj(poruka)
    .split(/[^a-z0-9]+/)
    .filter((r) => r !== '')
}

// Sadrži li poruka bar jednu od reči (cela reč).
function imaRec(rec: string[], ...kandidati: string[]): boolean {
  return rec.some((r) => kandidati.includes(r))
}

// Počinje li bar jedna reč poruke nekim od početaka („naruc” hvata „naruči”, „naručiti”…).
function imaPocetak(rec: string[], ...pocetci: string[]): boolean {
  return rec.some((r) => pocetci.some((p) => r.startsWith(p)))
}

// Cela poruka sastoji se samo od zadatih reči („da”, „potvrdi”…).
function samoOve(rec: string[], ...dozvoljene: string[]): boolean {
  return rec.length > 0 && rec.every((r) => dozvoljene.includes(r))
}

// Osnova reči za prepoznavanje padeža: reč bez poslednjeg slova („lavandu” → „lavand”).
function osnova(rec: string): string {
  const n = normalizuj(rec)
  return n.length >= 5 ? n.slice(0, -1) : n
}

// Da li tekst (reči razdvojene jednim razmakom) sadrži katalošku reč ili izraz „po osnovi”.
// Osnova mora imati bar 4 slova; kratke reči (npr. „Poto”) moraju se poklopiti cele.
export function sadrziOsnovu(tekst: string, rec: string): boolean {
  const n = normalizuj(rec)
  if (n.length < 4) return false
  if (n.length < 5) return ` ${tekst} `.includes(` ${n} `)
  return ` ${tekst}`.includes(` ${osnova(n)}`)
}

function prvaRec(naziv: string): string {
  return reci(naziv)[0] ?? ''
}

// Prva biljka iz kataloga čiji se naziv (prva reč) pominje u tekstu.
export function pronadjiBiljku(tekst: string, biljke: Biljka[]): Biljka | undefined {
  return biljke.find((b) => sadrziOsnovu(tekst, prvaRec(b.naziv)))
}

// Iz teksta izvlači kriterijume pretrage. Svaki prepoznat deo se uklanja iz teksta,
// da isti broj ili ista reč ne bude pročitana dvaput.
export function izvuciFilter(poruka: string, biljke: Biljka[]): Filter {
  let tekst = reci(poruka).join(' ')
  const filter: Filter = {}
  const uzmi = (izraz: RegExp): RegExpExecArray | null => {
    const m = izraz.exec(tekst)
    if (m) tekst = tekst.replace(m[0], ' ').replace(/\s+/g, ' ').trim()
    return m
  }

  const opis = uzmi(/\b(?:opis|nega|sadnja)\s+([a-z0-9]+)/)
  if (opis) filter.opis = opis[1]
  const recenzija = uzmi(/\brecenzij[a-z]*\s+([a-z0-9]+)/)
  if (recenzija) filter.tekstRecenzije = recenzija[1]
  const naziv = uzmi(/\bnaziv\s+([a-z0-9]+)/)
  if (naziv) filter.naziv = naziv[1]
  const ocena = uzmi(/\b(?:ocena|ocene|bar|najmanje)\s+(?:(?:ocena|bar|najmanje)\s+)?([1-5])\b/)
  if (ocena) filter.minOcena = Number(ocena[1])
  const cenaDo = uzmi(/\b(?:do|ispod)\s+(\d+)\b/)
  if (cenaDo) filter.cenaDo = Number(cenaDo[1])
  const cenaOd = uzmi(/\b(?:od|preko|iznad)\s+(\d+)\b/)
  if (cenaOd) filter.cenaOd = Number(cenaOd[1])
  const godina = uzmi(/\b(20\d\d)\b/)
  if (godina) {
    filter.datumOd = `${godina[1]}-01-01`
    filter.datumDo = `${godina[1]}-12-31`
  }

  const tipovi = sviTipovi(biljke).filter((t) => sadrziOsnovu(tekst, t))
  if (tipovi.length > 0) filter.tipovi = tipovi
  const grupa = sveCiljneGrupe(biljke).find((g) => sadrziOsnovu(tekst, g))
  if (grupa) filter.ciljnaGrupa = grupa
  const biljka = filter.naziv === undefined ? pronadjiBiljku(tekst, biljke) : undefined
  if (biljka) filter.naziv = prvaRec(biljka.naziv)
  return filter
}

// Količina u koraku nar_kolicina: „2” ili „2 komada”.
function izvuciKolicinu(rec: string[]): number | undefined {
  const m = /^(\d{1,6})(?: (?:kom|komad|komada))?$/.exec(rec.join(' '))
  return m ? Number(m[1]) : undefined
}

// Glavna funkcija: poruka + stanje razgovora + katalog → namera. Redosled provera je važan:
// naredbe pre pretrage, a „potvrdi/odustani” samo kad je to cela poruka.
export function prepoznajPravilima(poruka: string, stanje: StanjeAgenta, biljke: Biljka[]): Namera {
  const rec = reci(poruka)
  if (rec.length === 0) return NERAZUMLJIVO
  const tekst = rec.join(' ')

  if (imaRec(rec, 'ispocetka', 'reset')) return { intent: 'restart' }
  if (imaRec(rec, 'nazad')) return { intent: 'back' }
  if (imaRec(rec, 'pomoc', 'help')) return { intent: 'help' }

  if (stanje.korak === 'nar_kolicina') {
    const kolicina = izvuciKolicinu(rec)
    if (kolicina !== undefined) return { intent: 'quantity', kolicina }
  }

  if (samoOve(rec, 'da', 'potvrdi', 'potvrdjujem')) return { intent: 'confirm' }
  if (samoOve(rec, 'ne', 'odustani', 'odustajem')) return { intent: 'deny' }

  if (imaPocetak(rec, 'naruc', 'rezervis', 'kup')) {
    const biljka = pronadjiBiljku(tekst, biljke)
    if (biljka) return { intent: 'order', biljkaId: biljka.id }
    if (stanje.korak === 'pretraga' && stanje.pogoci.length === 1) return { intent: 'order', biljkaId: stanje.pogoci[0] }
    return { intent: 'order' }
  }
  if (imaPocetak(rec, 'dostav')) return { intent: 'pickup', preuzimanje: 'dostava' }
  if (imaPocetak(rec, 'licn')) return { intent: 'pickup', preuzimanje: 'licno' }
  if (tekst.includes('ko sam ja') || tekst.includes('moj nalog')) return { intent: 'about_user' }

  if (stanje.korak === 'nar_biljka') {
    const biljka = pronadjiBiljku(tekst, biljke)
    if (biljka) return { intent: 'order', biljkaId: biljka.id }
  }

  const filter = izvuciFilter(poruka, biljke)
  if (Object.keys(filter).length > 0) return { intent: 'search', filter }

  if (imaRec(rec, 'zdravo', 'cao', 'hej', 'hello') || imaPocetak(rec, 'pozdrav')) return { intent: 'greet' }
  if (tekst.includes('dobar dan') || tekst.includes('dobro jutro') || tekst.includes('dobro vece')) return { intent: 'greet' }
  if (imaRec(rec, 'nadi', 'nadji') || imaPocetak(rec, 'traz', 'pretra')) return { intent: 'search', filter: {} }
  if (imaRec(rec, 'jos')) return { intent: 'more' }
  return NERAZUMLJIVO
}

/* REFLEKSIJA (autor, 50–100 reči): */

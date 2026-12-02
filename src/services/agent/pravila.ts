/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/27-zadatak8-ispravka1.md, ai-log/29-zadatak8-ispravka2.md, ai-log/40-zavrsni-ispravke.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 8 iz plana; pregleda ga AI pregledač. Ispravka 1: višerečni izrazi se prepoznaju reč po reč (osnova po reči), osnova „-an” („iskusne”), „kupi…” samo kao cela reč, isecanje prepoznatog dela po indeksu. Završne ispravke: „od 2025” i „do 2026” su datumske granice, a ne cena; „od X do Y” se čita kao opseg.
 * (4) Uočena ograničenja ili greške: pregled je našao da „za sobu bez sunca” i „za iskusne” nisu prepoznati i da „kup” pogađa „kupus” i „kupatilo”; ispravljeno. Ispravka 2: zapis ovog bloka dopunjen.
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

// Da li token iz poruke pokriva katalošku reč. Reč duža od `minOsnova` slova prepoznaje se po osnovi
// (bez poslednjeg slova, zbog padeža); kraće reči moraju da se poklope cele („bez”, „Poto”).
// Reč na „-an” ima i drugu osnovu bez „an” („iskusan” → „iskusn”: iskusne, iskusnog).
function pokrivaRec(token: string, rec: string, minOsnova: number): boolean {
  if (rec.length <= minOsnova) return token === rec
  const osnove = [rec.slice(0, -1)]
  if (rec.length >= 6 && rec.endsWith('an')) osnove.push(rec.slice(0, -2))
  return osnove.some((o) => token.startsWith(o))
}

// Da li tekst (reči razdvojene jednim razmakom) sadrži katalošku reč ili izraz „po osnovi”.
// Izraz od više reči: svaka njegova reč mora da stoji po osnovi, jedna za drugom
// („za sobu bez sunca” pogađa „soba bez sunca”). Jedna reč mora imati osnovu od bar 4 slova.
export function sadrziOsnovu(tekst: string, izraz: string): boolean {
  const recZaRec = reci(izraz)
  if (recZaRec.length === 0 || (recZaRec.length === 1 && recZaRec[0].length < 4)) return false
  const minOsnova = recZaRec.length > 1 ? 3 : 4
  const tokeni = tekst.split(' ')
  for (let i = 0; i + recZaRec.length <= tokeni.length; i++) {
    if (recZaRec.every((rec, k) => pokrivaRec(tokeni[i + k], rec, minOsnova))) return true
  }
  return false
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
    if (m) tekst = `${tekst.slice(0, m.index)} ${tekst.slice(m.index + m[0].length)}`.replace(/\s+/g, ' ').trim()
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
  // Četvorocifren broj 2000–2099 posle „od” i „do” je godina (datumska granica), ne cena.
  const jeGodina = (n: string) => /^20\d\d$/.test(n)
  const raspon = uzmi(/\bod\s+(\d+)\s+do\s+(\d+)\b/)
  if (raspon) {
    if (jeGodina(raspon[1]) && jeGodina(raspon[2])) {
      filter.datumOd = `${raspon[1]}-01-01`
      filter.datumDo = `${raspon[2]}-12-31`
    } else {
      filter.cenaOd = Number(raspon[1])
      filter.cenaDo = Number(raspon[2])
    }
  }
  const doBroja = uzmi(/\b(do|ispod)\s+(\d+)\b/)
  if (doBroja) {
    if (doBroja[1] === 'do' && jeGodina(doBroja[2])) filter.datumDo = `${doBroja[2]}-12-31`
    else filter.cenaDo = Number(doBroja[2])
  }
  const odBroja = uzmi(/\b(od|preko|iznad)\s+(\d+)\b/)
  if (odBroja) {
    if (odBroja[1] === 'od' && jeGodina(odBroja[2])) filter.datumOd = `${odBroja[2]}-01-01`
    else filter.cenaOd = Number(odBroja[2])
  }
  const godina = uzmi(/\b(20\d\d)\b/)
  if (godina && filter.datumOd === undefined && filter.datumDo === undefined) {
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

  if (imaPocetak(rec, 'naruc', 'rezervis') || imaRec(rec, 'kupi', 'kupiti', 'kupim', 'kupujem')) {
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

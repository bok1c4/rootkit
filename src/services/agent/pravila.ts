/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/27-zadatak8-ispravka1.md,
 *     ai-log/29-zadatak8-ispravka2.md, ai-log/40-zavrsni-ispravke.md,
 *     ai-log/48-zadatak13-izvrsilac.md, ai-log/52-zadatak14-ispravka1.md,
 *     ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 8 iz plana; pregleda ga AI
 *     pregledač. Ispravka 1: višerečni izrazi se prepoznaju reč po reč (osnova po reči), osnova
 *     „-an” („iskusne”), „kupi…” samo kao cela reč, isecanje prepoznatog dela po indeksu. Završne
 *     ispravke: „od 2025” i „do 2026” su datumske granice, a ne cena; „od X do Y” se čita kao
 *     opseg. Zadatak 13: prepoznavač razume i engleski (ključne reči, nazivi biljaka, tipova i
 *     grupa na oba jezika, cele reči, množina sa „s”); godina je samo 2020–2035 (R34), a broj uz
 *     „dinara/rsd” je cena. Drugi završni pregled: „jeftinije/manje/niže od N” i „cheaper/less than
 *     N” su gornja granica, „skuplje/više od N” i „more expensive/more than N” donja; „ili više /
 *     or more” iza ocene je deo ocene; „my name is …” nije pretraga po nazivu; „kaktus” nalazi
 *     Mamilariju.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da „za sobu bez sunca” i „za iskusne” nisu
 *     prepoznati i da „kup” pogađa „kupus” i „kupatilo”; ispravljeno. Ispravka 2: zapis ovog bloka
 *     dopunjen; Zadatak 13: godina je datum samo 2020–2035 i nikad uz „din/dinara/rsd” (R34);
 *     sitno, nije ispravljeno: opšte reči („back”, „name”) u oba jezika mogu da se poklope sa
 *     običnim rečima, a sam broj „2000” je nerazumevanje.
 */

import type { Biljka, Filter } from '../../models/modeli.ts'
import type { Namera, StanjeAgenta } from '../../models/agent.ts'
import { recnici } from '../../i18n/index.ts'
import { sveCiljneGrupe, sviTipovi } from '../PlantService.ts'
import { sviNazivi } from '../biljkeNaJeziku.ts'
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

// Jednina engleske reči, da množina sa „s” prolazi: „beginners” → „beginner”, „lilies” → „lily”. Kratke reči ostaju.
function jednina(rec: string): string {
  if (rec.length > 3 && rec.endsWith('ies')) return `${rec.slice(0, -3)}y`
  if (rec.length > 3 && rec.endsWith('s') && !rec.endsWith('ss')) return rec.slice(0, -1)
  return rec
}

// Stoji li engleska fraza u nizu reči: reč po reč, jedna za drugom, svaka cela (uz završno „s”).
// Reči se poklapaju cele, pa „hi” nije u „this”, a „zz” nije u „jazz”.
function sadrziFrazu(tokeni: string[], fraza: string): boolean {
  const trazene = reci(fraza).map(jednina)
  if (trazene.length === 0) return false
  const jedn = tokeni.map(jednina)
  for (let i = 0; i + trazene.length <= jedn.length; i++) {
    if (trazene.every((r, k) => jedn[i + k] === r)) return true
  }
  return false
}

// Jedna reč kao ceo izraz iz poruke („start over”): niz reči razdvojen jednim razmakom.
function imaIzraz(tekst: string, izraz: string): boolean {
  return ` ${tekst} `.includes(` ${izraz} `)
}

// Opšte reči u engleskim nazivima ne prepoznaju biljku sama („plant”, „vera”).
const OPSTE_RECI = ['plant', 'vera']

// Pominje li poruka naziv po karakterističnoj reči: bez dela u zagradi, cela reč, uz završno „s”.
// „snake plant” → „snake”, „peace lily” → „peace” ili „lily”, „Pincushion cactus” → „cactus”.
function pominjeNaziv(tokeni: string[], naziv: string): boolean {
  const kljucne = reci(naziv.replace(/\(.*\)/, '')).filter((r) => !OPSTE_RECI.includes(r))
  return kljucne.some((r) => sadrziFrazu(tokeni, r))
}

// Uobičajena reč koja označava biljku, a nije u nazivu: srpski „kaktus” nalazi Mamilariju kao engleski „cactus”.
const NADIMCI: Record<number, string[]> = { 6: ['kaktus'] }

function prvaRec(naziv: string): string {
  return reci(naziv)[0] ?? ''
}

// Prva biljka iz kataloga čiji se naziv pominje u tekstu, na srpskom (prva reč, po osnovi) ili na engleskom (cela reč).
// Nazive na oba jezika daje sviNazivi, pa je svejedno na kom je jeziku interfejs.
export function pronadjiBiljku(tekst: string, biljke: Biljka[]): Biljka | undefined {
  const tokeni = tekst.split(' ')
  return biljke.find(
    (b) =>
      sviNazivi(b).some((naziv) => sadrziOsnovu(tekst, prvaRec(naziv)) || pominjeNaziv(tokeni, naziv)) ||
      (NADIMCI[b.id] ?? []).some((nadimak) => sadrziOsnovu(tekst, nadimak)),
  )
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

  const opis = uzmi(/\b(?:opis|nega|sadnja|description|care|planting)\s+(?!(?:for|of|and|about|the|a|an|is)\b)([a-z0-9]+)/)
  if (opis) filter.opis = opis[1]
  const recenzija = uzmi(/\b(?:recenzij[a-z]*|reviews?)\s+([a-z0-9]+)/)
  if (recenzija) filter.tekstRecenzije = recenzija[1]
  const naziv = uzmi(/\b(?:naziv|name)\s+(?!(?:is|for|of|and|about|the|a|an)\b)([a-z0-9]+)/)
  if (naziv) filter.naziv = naziv[1]
  // „ili više / or more” iza ocene je deo ocene, ne naredba „još / more”.
  const iliVise = '(?:\\s+(?:ili vise|i vise|or more|and more|and up|or higher|or above))?'
  const ocena =
    uzmi(new RegExp(`\\b(?:ocena|ocene|bar|najmanje|rating|ratings|at least|minimum)\\s+(?:(?:ocena|bar|najmanje|rating|at least|minimum)\\s+)?([1-5])\\b${iliVise}`)) ??
    uzmi(new RegExp(`\\b([1-5])\\s+(?:stars?|zvezdic[a-z]*|zvezd[a-z]*)\\b${iliVise}`))
  if (ocena) filter.minOcena = Number(ocena[1])
  // Godina je broj 2020–2035 iza „od/do” („from/up to”) ili sam (Ruling R34). Svaki drugi broj je cena,
  // a broj iza „ispod/preko/under/over…” ili sa „dinara/rsd” iza sebe je uvek cena.
  const jeGodina = (n: string) => /^20(?:2\d|3[0-5])$/.test(n)
  const jedinica = '(?:\\s+(?:dinara|dinar|din|rsd))?'
  const raspon = uzmi(new RegExp(`\\b(?:od|from|between)\\s+(\\d+)\\s+(?:do|to|and)\\s+(\\d+)${jedinica}\\b`))
  if (raspon) {
    if (jeGodina(raspon[1]) && jeGodina(raspon[2])) {
      filter.datumOd = `${raspon[1]}-01-01`
      filter.datumDo = `${raspon[2]}-12-31`
    } else {
      filter.cenaOd = Number(raspon[1])
      filter.cenaDo = Number(raspon[2])
    }
  }
  const doBroja = uzmi(new RegExp(`\\b(do|up to|ispod|under|below|less than|cheaper than|jeftinij[aei] od|manje od|nize od|nizi od|niza od)\\s+(\\d+)(${jedinica})\\b`))
  if (doBroja) {
    const mozeGodina = (doBroja[1] === 'do' || doBroja[1] === 'up to') && doBroja[3] === ''
    if (mozeGodina && jeGodina(doBroja[2])) filter.datumDo = `${doBroja[2]}-12-31`
    else filter.cenaDo = Number(doBroja[2])
  }
  const odBroja = uzmi(new RegExp(`\\b(od|from|preko|iznad|over|above|more than|more expensive than|skuplj[aei] od|vise od|veca od|vece od|veci od)\\s+(\\d+)(${jedinica})\\b`))
  if (odBroja) {
    const mozeGodina = (odBroja[1] === 'od' || odBroja[1] === 'from') && odBroja[3] === ''
    if (mozeGodina && jeGodina(odBroja[2])) filter.datumOd = `${odBroja[2]}-01-01`
    else filter.cenaOd = Number(odBroja[2])
  }
  const godina = uzmi(/\b(20(?:2\d|3[0-5]))\b/)
  if (godina && filter.datumOd === undefined && filter.datumDo === undefined) {
    filter.datumOd = `${godina[1]}-01-01`
    filter.datumDo = `${godina[1]}-12-31`
  }

  // Tip ili grupa se prepoznaju po srpskom ključu (po osnovi) ili po engleskoj oznaci iz rečnika (cela fraza, uz „s”).
  // U filter uvek ide srpski ključ, jer je on u podacima.
  const tokeni = tekst.split(' ')
  const tipovi = sviTipovi(biljke).filter((t) => sadrziOsnovu(tekst, t) || sadrziFrazu(tokeni, recnici.en.oznakeTipova[t] ?? ''))
  if (tipovi.length > 0) filter.tipovi = tipovi
  const grupa = sveCiljneGrupe(biljke).find((g) => sadrziOsnovu(tekst, g) || sadrziFrazu(tokeni, recnici.en.oznakeGrupa[g] ?? ''))
  if (grupa) filter.ciljnaGrupa = grupa
  const biljka = filter.naziv === undefined ? pronadjiBiljku(tekst, biljke) : undefined
  if (biljka) filter.naziv = prvaRec(biljka.naziv)
  return filter
}

// Količina u koraku nar_kolicina: „2”, „2 komada” ili „2 pcs”.
function izvuciKolicinu(rec: string[]): number | undefined {
  const m = /^(\d{1,6})(?: (?:kom|komad|komada|pcs|piece|pieces|item|items))?$/.exec(rec.join(' '))
  return m ? Number(m[1]) : undefined
}

// Glavna funkcija: poruka + stanje razgovora + katalog → namera. Redosled provera je važan:
// naredbe pre pretrage, a „potvrdi/odustani” samo kad je to cela poruka.
// Razume i srpski i engleski, bez obzira na jezik interfejsa: korisnik može da otkuca bilo šta.
export function prepoznajPravilima(poruka: string, stanje: StanjeAgenta, biljke: Biljka[]): Namera {
  const rec = reci(poruka)
  if (rec.length === 0) return NERAZUMLJIVO
  const tekst = rec.join(' ')

  if (imaRec(rec, 'ispocetka', 'reset') || imaIzraz(tekst, 'start over')) return { intent: 'restart' }
  if (imaRec(rec, 'nazad', 'back')) return { intent: 'back' }
  if (imaRec(rec, 'pomoc', 'help')) return { intent: 'help' }

  if (stanje.korak === 'nar_kolicina') {
    const kolicina = izvuciKolicinu(rec)
    if (kolicina !== undefined) return { intent: 'quantity', kolicina }
  }

  if (samoOve(rec, 'da', 'potvrdi', 'potvrdjujem', 'yes', 'confirm')) return { intent: 'confirm' }
  if (samoOve(rec, 'ne', 'odustani', 'odustajem', 'no', 'cancel')) return { intent: 'deny' }

  if (imaPocetak(rec, 'naruc', 'rezervis') || imaRec(rec, 'kupi', 'kupiti', 'kupim', 'kupujem', 'order', 'orders', 'ordering', 'reserve', 'reserving', 'buy', 'buying', 'purchase')) {
    const biljka = pronadjiBiljku(tekst, biljke)
    if (biljka) return { intent: 'order', biljkaId: biljka.id }
    if (stanje.korak === 'pretraga' && stanje.pogoci.length === 1) return { intent: 'order', biljkaId: stanje.pogoci[0] }
    return { intent: 'order' }
  }
  if (imaPocetak(rec, 'dostav', 'deliver')) return { intent: 'pickup', preuzimanje: 'dostava' }
  if (imaPocetak(rec, 'licn') || imaRec(rec, 'pickup', 'collect') || imaIzraz(tekst, 'in person') || imaIzraz(tekst, 'pick up')) {
    return { intent: 'pickup', preuzimanje: 'licno' }
  }
  if (tekst.includes('ko sam ja') || tekst.includes('moj nalog') || imaIzraz(tekst, 'who am i') || imaIzraz(tekst, 'my account')) {
    return { intent: 'about_user' }
  }

  if (stanje.korak === 'nar_biljka') {
    const biljka = pronadjiBiljku(tekst, biljke)
    if (biljka) return { intent: 'order', biljkaId: biljka.id }
  }

  const filter = izvuciFilter(poruka, biljke)
  if (Object.keys(filter).length > 0) return { intent: 'search', filter }

  if (imaRec(rec, 'zdravo', 'cao', 'hej', 'hello', 'hi', 'hey') || imaPocetak(rec, 'pozdrav')) return { intent: 'greet' }
  if (tekst.includes('dobar dan') || tekst.includes('dobro jutro') || tekst.includes('dobro vece')) return { intent: 'greet' }
  if (imaIzraz(tekst, 'good morning') || imaIzraz(tekst, 'good afternoon') || imaIzraz(tekst, 'good evening')) return { intent: 'greet' }
  if (imaRec(rec, 'nadi', 'nadji', 'find', 'search', 'show', 'browse') || imaPocetak(rec, 'traz', 'pretra')) return { intent: 'search', filter: {} }
  if (imaRec(rec, 'jos', 'more')) return { intent: 'more' }
  return NERAZUMLJIVO
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su pravila koja iz teksta prepoznaju nameru, bez mreže i bez modela. AI ih je napisao u
 * Zadatku 8; pregled je našao da „za sobu bez sunca” nije prepoznato i da „kup” pogađa „kupus”, pa
 * se reči porede cele ili po osnovi. U Zadatku 13 dodat je engleski, a godina je datum samo od 2020
 * do 2035. Treba da razumem prepoznajPravilima i izvuciFilter korak po korak. Sam broj „2000” je
 * nerazumevanje, što treba da znam da objasnim.
 */

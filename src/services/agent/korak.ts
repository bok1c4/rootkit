/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/27-zadatak8-ispravka1.md,
 *     ai-log/29-zadatak8-ispravka2.md, ai-log/31-zadatak9-izvrsilac.md,
 *     ai-log/40-zavrsni-ispravke.md, ai-log/42-zadatak11-izvrsilac.md,
 *     ai-log/48-zadatak13-izvrsilac.md, ai-log/50-zadatak14-izvrsilac.md,
 *     ai-log/52-zadatak14-ispravka1.md, ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 8 iz plana; pregleda ga AI
 *     pregledač. Ispravka 1: ime korisnika, „Tražim: …”, „nazad” uklanja poslednji kriterijum,
 *     prekid rezervacije, sažetak recenzije. Ispravka 2: „nazad” u pretrazi počinje sa „Tražim: …”,
 *     bez duplog reda kad nema ocena. Zadatak 9: „Našao sam 1 biljku” (akuzativ); izvezeni
 *     redoviBiljke i blokBiljke za panel agenta. Završne ispravke: BRZI_KRITERIJUMI je izvezen i
 *     koristi „recenzija poklon”; pozdrav usred naručivanja nudi brze odgovore tekućeg koraka;
 *     „nazad” iz izbora biljke vraća ranije pogotke pretrage; obrnuti opseg cene ili datuma dobija
 *     objašnjenje. Posle prijave nastavlja se samo kad je prijava tražena pri potvrdi (nastavi).
 *     Zadatak 11: odgovor „Pomoć” pominje prečicu Ctrl+K. Zadatak 13: mnozina.ts se uvozi iz
 *     src/services; svi tekstovi idu iz rečnika agenta (agent.sr.ts/agent.en.ts); sledeciKorak,
 *     pozdrav, redoviBiljke i blokBiljke primaju jezik kao poslednji opcioni parametar; naziv u
 *     filteru se traži na oba jezika; ocena u tekstu biljke koristi isti rečnik kao interfejs (celi
 *     brojevi „4,0 / 5”). Zadatak 14: filtrirajBiljke premešten u PlantService.ts; nazadIIspocetka
 *     je izvezen i koristi ga i Agent.tsx. Drugi završni pregled: nema dvostruke tačke posle datuma
 *     na kraju opisa filtera.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 8: sudo nije mogao da kaže ime korisnika,
 *     kriterijumi pretrage su se tiho sabirali bez prikaza, a „nazad” je brisao celu pretragu;
 *     ispravljeno (R26); sitno, nije ispravljeno: odricanje u početku i pretrazi samo odgovara „U
 *     redu.”, pokaziPretragu ima pozicione parametre. Ispravljeno kasnije: pomoćnici za množinu su
 *     u src/services (Zadatak 13). Poznato: nepotpuni filter reči u oba jezika („back”, „name”)
 *     može da se poklopi sa običnim rečima (Zadatak 13, nije ispravljeno).
 */

import type { Biljka, Filter, Preuzimanje } from '../../models/modeli.ts'
import type { Namera, Odgovor, StanjeAgenta } from '../../models/agent.ts'
import { agentRecnici, oznakaGrupe, oznakaTipa, recnici, type Jezik } from '../../i18n/index.ts'
import { biljkaPoId, brojOcena, filtrirajBiljke, prosecnaOcena, rangCene } from '../PlantService.ts'
import { formatCene, formatDatuma, skrati } from '../format.ts'
import { obrnutiOpsezi } from '../filterUrl.ts'

// Svi tekstovi koje sudo piše su u rečnicima agenta (i18n/agent.sr.ts i agent.en.ts); svaka funkcija ovde
// prima jezik kao poslednji parametar (podrazumevano srpski) i uzima rečnik tog jezika.

type Rezultat = { stanje: StanjeAgenta; odgovori: Odgovor[] }

export const POCETNO_STANJE: StanjeAgenta = { korak: 'pocetak', filter: {}, prethodniFilteri: [], pogoci: [], prikazano: 0, nacrt: {} }

const PO_STRANI = 3
// Brzi odgovori za pitanje „po čemu tražim”: po jedan za svaki od sedam kriterijuma.
export function brziKriterijumi(jezik: Jezik = 'sr'): string[] {
  return agentRecnici[jezik].brziKriterijumi
}
export const BRZI_KRITERIJUMI = brziKriterijumi('sr')

export function nazadIIspocetka(jezik: Jezik): string[] {
  const { nazad, ispocetka } = agentRecnici[jezik].brzi
  return [nazad, ispocetka]
}

export function pozdrav(jezik: Jezik = 'sr'): Odgovor {
  const a = agentRecnici[jezik]
  return { tekst: a.pozdrav, brzi: [a.brzi.nadji, a.brzi.naruci, a.brzi.pomoc] }
}

// ---------- tekst o biljci ----------

// Prva rečenica opisa, skraćena da ostane čitljiva u balonu.
function kratakOpis(opis: string): string {
  const prva = /^.*?[.!?](?=\s|$)/s.exec(opis)
  return skrati(prva ? prva[0] : opis, 120)
}

function tekstOcene(b: Biljka, jezik: Jezik): string {
  const t = recnici[jezik].ocena
  const n = brojOcena(b)
  if (n === 0) return t.nema
  return `${t.prosek(prosecnaOcena(b))} ${t.broj(n)}`
}

// Tekst najnovije recenzije u navodnicima, skraćen na oko 60 znakova.
function sazetakRecenzije(b: Biljka, jezik: Jezik): string {
  const najnovija = b.recenzije.reduce((a, r) => (r.datum > a.datum ? r : a))
  return agentRecnici[jezik].biljka.navodnici(skrati(najnovija.tekst, 60))
}

// Redovi teksta o biljci: naziv, opis, tip, ciljna grupa, datum, cena sa rangom, ocena (i poslednja recenzija).
// Koristi ih i panel agenta, da kartica biljke prikaže iste podatke kao tekst odgovora.
export function redoviBiljke(b: Biljka, jezik: Jezik = 'sr'): string[] {
  const t = recnici[jezik]
  const o = agentRecnici[jezik].biljka
  return [
    b.naziv,
    kratakOpis(b.opis),
    `${o.tip}: ${b.tipovi.map((x) => oznakaTipa(t, x)).join(', ')}`,
    `${o.za}: ${b.ciljneGrupe.map((x) => oznakaGrupe(t, x)).join(', ')}`,
    `${o.proizvedeno}: ${formatDatuma(b.datumProizvodnje, jezik)}`,
    o.cena(formatCene(b.cena, jezik), t.rang[rangCene(b.cena)]),
    `${o.ocena}: ${tekstOcene(b, jezik)}`,
    ...(b.recenzije.length > 0 ? [`${o.poslednjaRecenzija}: ${sazetakRecenzije(b, jezik)}`] : []),
  ]
}

// Jedan blok teksta po biljci.
export function blokBiljke(b: Biljka, jezik: Jezik = 'sr'): string {
  return redoviBiljke(b, jezik).join('\n')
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

function brziZaKorak(stanje: StanjeAgenta, biljke: Biljka[], jezik: Jezik): string[] {
  const b = agentRecnici[jezik].brzi
  switch (stanje.korak) {
    case 'pocetak':
      return pozdrav(jezik).brzi ?? []
    case 'pretraga':
      return [...(imaJos(stanje) ? [b.jos] : []), b.naruci, b.do1000, b.zaPocetnike, ...nazadIIspocetka(jezik)]
    case 'nar_biljka':
      return [...predloziBiljaka(stanje, biljke), ...nazadIIspocetka(jezik)]
    case 'nar_kolicina':
      return ['1', '2', '3', ...nazadIIspocetka(jezik)]
    case 'nar_preuzimanje':
      return [b.dostava, b.licno, ...nazadIIspocetka(jezik)]
    case 'nar_potvrda':
      return [b.da, b.ne, ...nazadIIspocetka(jezik)]
  }
}

function sazetak(stanje: StanjeAgenta, biljke: Biljka[], jezik: Jezik): string {
  const a = agentRecnici[jezik].sazetak
  const { biljkaId, kolicina, preuzimanje } = stanje.nacrt
  const b = biljkaId === undefined ? undefined : biljkaPoId(biljke, biljkaId)
  if (!b || kolicina === undefined || preuzimanje === undefined) return a.nepotpuna
  const nacin = preuzimanje === 'dostava' ? a.dostava : a.licno
  return a.rezervacija(kolicina, b.naziv, nacin, formatCene(b.cena * kolicina, jezik))
}

// Pitanje koje sudo postavlja u datom koraku.
function pitanje(stanje: StanjeAgenta, biljke: Biljka[], jezik: Jezik): string {
  const a = agentRecnici[jezik].pitanje
  switch (stanje.korak) {
    case 'pocetak':
      return a.pocetak
    case 'pretraga':
      return stanje.pogoci.length > 0 ? a.pretragaSuzi : a.pretragaPrazna
    case 'nar_biljka':
      return a.biljka
    case 'nar_kolicina': {
      const b = stanje.nacrt.biljkaId === undefined ? undefined : biljkaPoId(biljke, stanje.nacrt.biljkaId)
      return a.kolicina(b?.naziv)
    }
    case 'nar_preuzimanje':
      return a.preuzimanje
    case 'nar_potvrda':
      return a.potvrda(sazetak(stanje, biljke, jezik))
  }
}

// Odgovor „pitanje tekućeg koraka” (uz neobavezan uvod) sa brzim odgovorima tog koraka.
function odgovorZaKorak(stanje: StanjeAgenta, biljke: Biljka[], jezik: Jezik, uvod = ''): Odgovor {
  return { tekst: `${uvod}${pitanje(stanje, biljke, jezik)}`, brzi: brziZaKorak(stanje, biljke, jezik) }
}

function bezPromene(stanje: StanjeAgenta, biljke: Biljka[], jezik: Jezik, uvod: string): Rezultat {
  return { stanje, odgovori: [odgovorZaKorak(stanje, biljke, jezik, uvod)] }
}

// ---------- pretraga ----------

function oznakaKriterijuma(kljuc: keyof Filter, jezik: Jezik): string {
  const k = agentRecnici[jezik].kriterijum
  const oznake: Record<keyof Filter, string> = {
    naziv: k.naziv,
    opis: k.opis,
    tipovi: k.tip,
    ciljnaGrupa: k.ciljnaGrupa,
    datumOd: k.datum,
    datumDo: k.datum,
    cenaOd: k.cena,
    cenaDo: k.cena,
    minOcena: k.ocena,
    tekstRecenzije: k.recenzija,
  }
  return oznake[kljuc]
}

function pogoci(stanje: StanjeAgenta, biljke: Biljka[], od: number, doKraja: number): Biljka[] {
  return stanje.pogoci
    .slice(od, doKraja)
    .map((id) => biljkaPoId(biljke, id))
    .filter((b) => b !== undefined)
}

// Odgovor sa biljkama od indeksa `od` do stanje.prikazano: tekst + prilog plant_list.
function prikaziPogotke(stanje: StanjeAgenta, biljke: Biljka[], od: number, uvod: string, jezik: Jezik): Odgovor {
  const prikaz = pogoci(stanje, biljke, od, stanje.prikazano)
  return {
    tekst: `${uvod}\n\n${prikaz.map((b) => blokBiljke(b, jezik)).join('\n\n')}`,
    prilog: { tip: 'plant_list', biljke: prikaz },
    brzi: brziZaKorak(stanje, biljke, jezik),
  }
}

// Aktivni kriterijumi običnim rečima, redom kojim su dodavani: „tip malo svetla, naziv lavanda”.
function opisiFilter(f: Filter, jezik: Jezik): string {
  const a = agentRecnici[jezik].filter
  const t = recnici[jezik]
  const delovi: string[] = []
  let datumGotov = false
  for (const kljuc of Object.keys(f) as (keyof Filter)[]) {
    if (kljuc === 'naziv') delovi.push(a.naziv(f.naziv ?? ''))
    else if (kljuc === 'opis') delovi.push(a.opis(f.opis ?? ''))
    else if (kljuc === 'tipovi') delovi.push(a.tipovi((f.tipovi ?? []).map((x) => oznakaTipa(t, x))))
    else if (kljuc === 'ciljnaGrupa') delovi.push(a.ciljnaGrupa(oznakaGrupe(t, f.ciljnaGrupa ?? '')))
    else if (kljuc === 'cenaOd') delovi.push(a.cenaOd(formatCene(f.cenaOd ?? 0, jezik)))
    else if (kljuc === 'cenaDo') delovi.push(a.cenaDo(formatCene(f.cenaDo ?? 0, jezik)))
    else if (kljuc === 'minOcena') delovi.push(a.minOcena(f.minOcena ?? 0))
    else if (kljuc === 'tekstRecenzije') delovi.push(a.recenzija(f.tekstRecenzije ?? ''))
    else if (!datumGotov) {
      datumGotov = true
      const { datumOd, datumDo } = f
      if (datumOd && datumDo && datumOd.slice(0, 4) === datumDo.slice(0, 4) && datumOd.endsWith('-01-01') && datumDo.endsWith('-12-31')) {
        delovi.push(a.godina(datumOd.slice(0, 4)))
      } else {
        if (datumOd) delovi.push(a.datumOd(formatDatuma(datumOd, jezik)))
        if (datumDo) delovi.push(a.datumDo(formatDatuma(datumDo, jezik)))
      }
    }
  }
  return delovi.join(', ')
}

// Pokreće pretragu sa datim filterom i vraća novo stanje i odgovor. `poslednji` je kriterijum
// koji je korisnik upravo dodao (za poruku kad nema pogodaka); `uvod` je početak odgovora.
function pokaziPretragu(
  filter: Filter,
  prethodni: Filter[],
  biljke: Biljka[],
  uvod: string,
  jezik: Jezik,
  poslednji?: keyof Filter,
  napomena = '',
): Rezultat {
  const a = agentRecnici[jezik]
  const ids = filtrirajBiljke(biljke, filter).map((b) => b.id)
  const novo: StanjeAgenta = { korak: 'pretraga', filter, prethodniFilteri: prethodni, pogoci: ids, prikazano: Math.min(PO_STRANI, ids.length), nacrt: {} }
  const obrnuto = obrnutiOpsezi(filter, jezik)
  const opis = opisiFilter(filter, jezik)
  const aktivni = `${uvod}${opis}${opis.endsWith('.') ? '' : '.'}${napomena}${obrnuto.length > 0 ? ` ${obrnuto.join(' ')}` : ''}`
  if (ids.length === 0) {
    const kljucevi = Object.keys(filter) as (keyof Filter)[]
    const oznaka = oznakaKriterijuma(poslednji ?? kljucevi[kljucevi.length - 1], jezik)
    return {
      stanje: novo,
      odgovori: [{ tekst: `${aktivni} ${a.nemaPogodaka(oznaka)}`, brzi: [a.brzi.nazad, a.brzi.ispocetka, a.brzi.pomoc] }],
    }
  }
  const prvi = a.nasao(ids.length)
  const nastavak = ids.length > novo.prikazano ? `${prvi} ${a.prikazujem(novo.prikazano)}` : prvi
  return { stanje: novo, odgovori: [prikaziPogotke(novo, biljke, 0, `${aktivni} ${nastavak}`, jezik)] }
}

function pretrazi(stanje: StanjeAgenta, noviFilter: Filter, biljke: Biljka[], jezik: Jezik): Rezultat {
  const a = agentRecnici[jezik]
  const uPretrazi = stanje.korak === 'pretraga'
  const prekida = stanje.korak === 'nar_kolicina' || stanje.korak === 'nar_preuzimanje' || stanje.korak === 'nar_potvrda'
  const osnova = uPretrazi ? stanje : POCETNO_STANJE
  const kriterijumi = Object.keys(noviFilter) as (keyof Filter)[]
  if (kriterijumi.length === 0) {
    return {
      stanje: { ...osnova, korak: 'pretraga' },
      odgovori: [{ tekst: `${prekida ? a.prekidam : ''}${a.poCemu}`, brzi: [...a.brziKriterijumi, a.brzi.ispocetka] }],
    }
  }
  const imaStari = Object.keys(osnova.filter).length > 0
  const prethodni = imaStari ? [...osnova.prethodniFilteri, osnova.filter] : osnova.prethodniFilteri
  const uvod = prekida ? a.prekidamITrazim : a.trazim
  return pokaziPretragu({ ...osnova.filter, ...noviFilter }, prethodni, biljke, uvod, jezik, kriterijumi[kriterijumi.length - 1])
}

function jos(stanje: StanjeAgenta, biljke: Biljka[], jezik: Jezik): Rezultat {
  const a = agentRecnici[jezik]
  if (!imaJos(stanje)) return bezPromene(stanje, biljke, jezik, a.nemaVise)
  const od = stanje.prikazano
  const novo = { ...stanje, prikazano: Math.min(od + PO_STRANI, stanje.pogoci.length) }
  const uvod = a.biljkeOd(od + 1, novo.prikazano, stanje.pogoci.length)
  return { stanje: novo, odgovori: [prikaziPogotke(novo, biljke, od, uvod, jezik)] }
}

// ---------- naručivanje ----------

function naruci(stanje: StanjeAgenta, biljkaId: number | undefined, biljke: Biljka[], jezik: Jezik): Rezultat {
  const biljka = biljkaId === undefined ? undefined : biljkaPoId(biljke, biljkaId)
  const novo: StanjeAgenta = biljka
    ? { ...stanje, korak: 'nar_kolicina', nacrt: { biljkaId: biljka.id } }
    : { ...stanje, korak: 'nar_biljka', nacrt: {} }
  return { stanje: novo, odgovori: [odgovorZaKorak(novo, biljke, jezik)] }
}

function kolicina(stanje: StanjeAgenta, n: number, biljke: Biljka[], jezik: Jezik): Rezultat {
  const a = agentRecnici[jezik]
  if (stanje.korak !== 'nar_kolicina') return bezPromene(stanje, biljke, jezik, a.kolicinaKadNaruceno)
  if (!Number.isInteger(n) || n < 1 || n > 99) return bezPromene(stanje, biljke, jezik, a.kolicinaOpseg)
  const novo: StanjeAgenta = { ...stanje, korak: 'nar_preuzimanje', nacrt: { ...stanje.nacrt, kolicina: n } }
  return { stanje: novo, odgovori: [odgovorZaKorak(novo, biljke, jezik)] }
}

function preuzimanje(stanje: StanjeAgenta, nacin: Preuzimanje, biljke: Biljka[], jezik: Jezik): Rezultat {
  if (stanje.korak !== 'nar_preuzimanje' && stanje.korak !== 'nar_potvrda') {
    return bezPromene(stanje, biljke, jezik, agentRecnici[jezik].preuzimanjeKadNaruceno)
  }
  const novo: StanjeAgenta = { ...stanje, korak: 'nar_potvrda', nacrt: { ...stanje.nacrt, preuzimanje: nacin } }
  return { stanje: novo, odgovori: [odgovorZaKorak(novo, biljke, jezik)] }
}

function potvrdi(stanje: StanjeAgenta, biljke: Biljka[], prijavljen: boolean, jezik: Jezik): Rezultat {
  const a = agentRecnici[jezik]
  if (stanje.korak !== 'nar_potvrda') return bezPromene(stanje, biljke, jezik, a.nemaPotvrde)
  const { biljkaId, kolicina: n, preuzimanje: nacin } = stanje.nacrt
  const b = biljkaId === undefined ? undefined : biljkaPoId(biljke, biljkaId)
  if (!b || n === undefined || nacin === undefined) return naruci(POCETNO_STANJE, undefined, biljke, jezik)
  if (!prijavljen) {
    return {
      stanje,
      odgovori: [{ tekst: a.gostPrijava, prilog: { tip: 'login_required', nastavi: true }, brzi: nazadIIspocetka(jezik) }],
    }
  }
  return {
    stanje: POCETNO_STANJE,
    odgovori: [
      {
        tekst: a.rezervisano(n, b.naziv),
        prilog: { tip: 'create_order', biljkaId: b.id, kolicina: n, preuzimanje: nacin },
        brzi: pozdrav(jezik).brzi,
      },
    ],
  }
}

// „nazad”: korak unazad, a polje koje se preskače briše se iz nacrta.
function nazad(stanje: StanjeAgenta, biljke: Biljka[], jezik: Jezik): Rezultat {
  const a = agentRecnici[jezik]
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
      return pokaziPretragu(prethodni[prethodni.length - 1], prethodni.slice(0, -1), biljke, a.trazim, jezik, undefined, a.uklonioKriterijum)
    }
    case 'nar_biljka':
      // Ako je pre naručivanja bilo pretrage, vraćamo se na nju i ponovo prikazujemo pogotke.
      if (Object.keys(stanje.filter).length > 0) {
        return pokaziPretragu(stanje.filter, stanje.prethodniFilteri, biljke, a.trazim, jezik)
      }
      novo = POCETNO_STANJE
      break
    case 'pocetak':
      return bezPromene(stanje, biljke, jezik, a.vecNaPocetku)
  }
  return { stanje: novo, odgovori: [odgovorZaKorak(novo, biljke, jezik)] }
}

// ---------- ostalo ----------

function pomoc(stanje: StanjeAgenta, biljke: Biljka[], jezik: Jezik): Odgovor {
  return { tekst: agentRecnici[jezik].pomoc, brzi: brziZaKorak(stanje, biljke, jezik) }
}

function oKorisniku(stanje: StanjeAgenta, biljke: Biljka[], prijavljen: boolean, jezik: Jezik, ime?: string): Odgovor {
  const a = agentRecnici[jezik]
  if (prijavljen) {
    return {
      tekst: `${ime ? a.prijavljenKao(ime) : a.prijavljen}${a.profilNapomena}`,
      brzi: brziZaKorak(stanje, biljke, jezik),
    }
  }
  return {
    tekst: a.gost,
    prilog: { tip: 'login_required' },
    brzi: brziZaKorak(stanje, biljke, jezik),
  }
}

// Glavna funkcija agenta: (stanje, namera) → novo stanje i odgovori. Čista, bez bočnih efekata.
// Jezik (poslednji, neobavezan parametar) je jezik na kome sudo piše odgovore; biljke treba da su na istom jeziku.
export function sledeciKorak(
  stanje: StanjeAgenta,
  namera: Namera,
  biljke: Biljka[],
  prijavljen: boolean,
  imeKorisnika?: string,
  jezik: Jezik = 'sr',
): Rezultat {
  const a = agentRecnici[jezik]
  switch (namera.intent) {
    case 'greet':
      // Pozdrav usred razgovora nudi brze odgovore tekućeg koraka (sa „nazad” i „ispočetka”).
      return { stanje, odgovori: [{ ...pozdrav(jezik), brzi: brziZaKorak(stanje, biljke, jezik) }] }
    case 'help':
      return { stanje, odgovori: [pomoc(stanje, biljke, jezik)] }
    case 'about_user':
      return { stanje, odgovori: [oKorisniku(stanje, biljke, prijavljen, jezik, imeKorisnika)] }
    case 'back':
      return nazad(stanje, biljke, jezik)
    case 'restart':
      return { stanje: POCETNO_STANJE, odgovori: [{ ...pozdrav(jezik), tekst: `${a.pocinjemoIznova}${a.pozdrav}` }] }
    case 'search':
      return pretrazi(stanje, namera.filter, biljke, jezik)
    case 'more':
      return jos(stanje, biljke, jezik)
    case 'order':
      return naruci(stanje, namera.biljkaId, biljke, jezik)
    case 'quantity':
      return kolicina(stanje, namera.kolicina, biljke, jezik)
    case 'pickup':
      return preuzimanje(stanje, namera.preuzimanje, biljke, jezik)
    case 'confirm':
      return potvrdi(stanje, biljke, prijavljen, jezik)
    case 'deny':
      return stanje.korak === 'pocetak' || stanje.korak === 'pretraga' ? bezPromene(stanje, biljke, jezik, a.uRedu) : nazad(stanje, biljke, jezik)
    case 'nlu_fallback':
      return bezPromene(stanje, biljke, jezik, a.nisamRazumeo)
  }
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je dijaloški korak agenta: sledeciKorak prima stanje, nameru i biljke i vraća novo stanje i
 * odgovore, a nikad sam ne pravi rezervaciju. AI ga je napisao u Zadatku 8; ispravljeni su ime
 * korisnika, prikaz „Tražim: …” i „nazad” koji uklanja samo poslednji kriterijum. Treba da razumem
 * mašinu stanja od pocetak do nar_potvrda. Poznato je da opšte reči „back” i „name” mogu da se
 * poklope sa običnim rečima, što treba proveriti pre odbrane.
 */

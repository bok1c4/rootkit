/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/27-zadatak8-ispravka1.md,
 *     ai-log/40-zavrsni-ispravke.md, ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Testove je generisao AI izvršilac u Zadatku 8 iz plana (prvo testovi, pa
 *     kod); pregleda ih AI pregledač. Ispravka 1: testovi za nalaze pregleda. Završne ispravke:
 *     testovi za godinu kao datumsku granicu, obrnut opseg i da svaki brzi kriterijum daje pogotke.
 *     Drugi završni pregled: testovi za „jeftinije/skuplje od N” i „cheaper/more expensive than N”,
 *     „4 stars or more”, „my name is Bob” i „kaktus”.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { prepoznajPravilima } from './pravila.ts'
import { BRZI_KRITERIJUMI, POCETNO_STANJE, sledeciKorak } from './korak.ts'
import { BILJKE } from '../../data/biljke.ts'
import { A, B, C } from '../probneBiljke.ts'
import type { StanjeAgenta } from '../../models/agent.ts'

const p = (t: string, s: StanjeAgenta = POCETNO_STANJE) => prepoznajPravilima(t, s, [A, B, C])
const pk = (t: string, s: StanjeAgenta = POCETNO_STANJE) => prepoznajPravilima(t, s, BILJKE)

test('pozdrav, prazna i nerazumljiva poruka', () => {
  expect(p('Zdravo')).toEqual({ intent: 'greet' })
  expect(p('')).toEqual({ intent: 'nlu_fallback' })
  expect(p('   ')).toEqual({ intent: 'nlu_fallback' })
  expect(p('asdf qwer')).toEqual({ intent: 'nlu_fallback' })
})

test('pretraga: cena, tip i ciljna grupa, naziv u padežu, ocena', () => {
  expect(p('nešto do 1000 dinara')).toEqual({ intent: 'search', filter: { cenaDo: 1000 } })
  expect(p('sobna biljka za početnike')).toEqual({ intent: 'search', filter: { tipovi: ['sobna'], ciljnaGrupa: 'početnik' } })
  expect(p('imate li lavandu')).toEqual({ intent: 'search', filter: { naziv: 'lavanda' } })
  expect(p('ocena bar 4')).toEqual({ intent: 'search', filter: { minOcena: 4 } })
})

test('naredbe: naruči, ispočetka, nazad, pomoć, još, da/ne, ko sam ja', () => {
  expect(p('naruči kaktus')).toEqual({ intent: 'order', biljkaId: 3 })
  expect(p('ISPOČETKA')).toEqual({ intent: 'restart' })
  expect(p('reset')).toEqual({ intent: 'restart' })
  expect(p('nazad')).toEqual({ intent: 'back' })
  expect(p('Pomoć')).toEqual({ intent: 'help' })
  expect(p('Još predloga')).toEqual({ intent: 'more' })
  expect(p('da')).toEqual({ intent: 'confirm' })
  expect(p('Potvrdi')).toEqual({ intent: 'confirm' })
  expect(p('ne')).toEqual({ intent: 'deny' })
  expect(p('odustani')).toEqual({ intent: 'deny' })
  expect(p('ko sam ja')).toEqual({ intent: 'about_user' })
  expect(p('moj nalog')).toEqual({ intent: 'about_user' })
  expect(p('Dostava')).toEqual({ intent: 'pickup', preuzimanje: 'dostava' })
  expect(p('Lično')).toEqual({ intent: 'pickup', preuzimanje: 'licno' })
})

test('količina: broj važi samo u koraku nar_kolicina', () => {
  expect(p('2', { ...POCETNO_STANJE, korak: 'nar_kolicina' })).toEqual({ intent: 'quantity', kolicina: 2 })
  expect(p('2')).toEqual({ intent: 'nlu_fallback' })
})

test('naruči bez biljke, i sa jednim pogotkom u pretrazi', () => {
  expect(p('naruči biljku')).toEqual({ intent: 'order' })
  const jedan: StanjeAgenta = { ...POCETNO_STANJE, korak: 'pretraga', pogoci: [2] }
  expect(p('rezerviši', jedan)).toEqual({ intent: 'order', biljkaId: 2 })
  const dva: StanjeAgenta = { ...POCETNO_STANJE, korak: 'pretraga', pogoci: [1, 3] }
  expect(p('rezerviši', dva)).toEqual({ intent: 'order' })
})

test('ključne reči na granici reči: „do” nije u „dodaj”, „od” nije u „godina”', () => {
  expect(p('dodaj 500')).toEqual({ intent: 'nlu_fallback' })
  expect(p('godina 500')).toEqual({ intent: 'nlu_fallback' })
  expect(p('od 500')).toEqual({ intent: 'search', filter: { cenaOd: 500 } })
  expect(p('od 500 do 2000')).toEqual({ intent: 'search', filter: { cenaOd: 500, cenaDo: 2000 } })
  expect(p('preko 2500')).toEqual({ intent: 'search', filter: { cenaOd: 2500 } })
  expect(p('ispod 1000')).toEqual({ intent: 'search', filter: { cenaDo: 1000 } })
})

test('godina 2026 daje ceo datumski opseg i ne postaje cena', () => {
  expect(p('2026')).toEqual({ intent: 'search', filter: { datumOd: '2026-01-01', datumDo: '2026-12-31' } })
  expect(p('proizvedeno 2025')).toEqual({ intent: 'search', filter: { datumOd: '2025-01-01', datumDo: '2025-12-31' } })
})

test('opis, recenzija i naziv uz ključnu reč', () => {
  expect(p('opis zalivanje')).toEqual({ intent: 'search', filter: { opis: 'zalivanje' } })
  expect(p('nega orezati')).toEqual({ intent: 'search', filter: { opis: 'orezati' } })
  expect(p('recenzija kancelarija')).toEqual({ intent: 'search', filter: { tekstRecenzije: 'kancelarija' } })
  expect(p('naziv lavanda')).toEqual({ intent: 'search', filter: { naziv: 'lavanda' } })
})

test('nađi/traži bez kriterijuma je pretraga sa praznim filterom', () => {
  expect(p('Nađi biljku')).toEqual({ intent: 'search', filter: {} })
  expect(p('traži')).toEqual({ intent: 'search', filter: {} })
  expect(p('pretraži')).toEqual({ intent: 'search', filter: {} })
})

test('u koraku nar_biljka poruka sa nazivom biljke je odgovor na pitanje (order)', () => {
  const s: StanjeAgenta = { ...POCETNO_STANJE, korak: 'nar_biljka' }
  expect(p('lavanda', s)).toEqual({ intent: 'order', biljkaId: 2 })
  expect(p('lavanda')).toEqual({ intent: 'search', filter: { naziv: 'lavanda' } })
})

test('katalog sa 12 biljaka: višerečni tipovi i grupe, kratak naziv Poto', () => {
  expect(pk('malo svetla')).toEqual({ intent: 'search', filter: { tipovi: ['malo svetla'] } })
  expect(pk('soba bez sunca')).toEqual({ intent: 'search', filter: { ciljnaGrupa: 'soba bez sunca' } })
  expect(pk('poto')).toEqual({ intent: 'search', filter: { naziv: 'poto' } })
  expect(pk('potom')).toEqual({ intent: 'nlu_fallback' })
  expect(pk('naruči Aloja vera')).toEqual({ intent: 'order', biljkaId: 4 })
})

test('svi brzi odgovori za pretragu prepoznaju se kao pretraga', () => {
  const brzi = ['za početnike', 'sobna', 'do 1000', 'ocena bar 4', '2026', 'opis zalivanje', 'recenzija kancelarija', 'naziv lavanda']
  for (const b of brzi) expect(pk(b).intent, b).toBe('search')
  for (const b of ['Nađi biljku', 'Naruči biljku', 'Pomoć', 'Još predloga', 'nazad', 'ispočetka']) {
    expect(pk(b).intent, b).not.toBe('nlu_fallback')
  }
})

test('višerečni izrazi u drugom padežu i „iskusan” u padežu', () => {
  expect(pk('za sobu bez sunca')).toEqual({ intent: 'search', filter: { ciljnaGrupa: 'soba bez sunca' } })
  expect(pk('za iskusne')).toEqual({ intent: 'search', filter: { ciljnaGrupa: 'iskusan' } })
  expect(pk('za iskusnog baštovana')).toEqual({ intent: 'search', filter: { ciljnaGrupa: 'iskusan' } })
  expect(pk('malo sunca bez svetla')).toEqual({ intent: 'nlu_fallback' })
})

test('„kupus” i „kupatilo” nisu naručivanje; „kupi” jeste', () => {
  expect(p('kupus')).toEqual({ intent: 'nlu_fallback' })
  expect(p('kupatilo')).toEqual({ intent: 'nlu_fallback' })
  expect(p('kupi kaktus')).toEqual({ intent: 'order', biljkaId: 3 })
  expect(p('želim da kupim lavandu')).toEqual({ intent: 'order', biljkaId: 2 })
})

test('„od 2025” i „do 2026” su datumske granice, ne cena; „od 500 do 2000” ostaje cena', () => {
  expect(p('od 2025')).toEqual({ intent: 'search', filter: { datumOd: '2025-01-01' } })
  expect(p('do 2026')).toEqual({ intent: 'search', filter: { datumDo: '2026-12-31' } })
  expect(p('od 2025 do 2026')).toEqual({ intent: 'search', filter: { datumOd: '2025-01-01', datumDo: '2026-12-31' } })
  expect(p('od 500 do 2000')).toEqual({ intent: 'search', filter: { cenaOd: 500, cenaDo: 2000 } })
  expect(p('ispod 2026')).toEqual({ intent: 'search', filter: { cenaDo: 2026 } })
})

test('obrnut opseg cene se prepoznaje kao dve granice (objašnjenje daje agent)', () => {
  expect(p('od 500 do 300')).toEqual({ intent: 'search', filter: { cenaOd: 500, cenaDo: 300 } })
})

test('svi brzi odgovori za kriterijume prepoznaju se kao pretraga i daju bar jedan pogodak', () => {
  for (const b of BRZI_KRITERIJUMI) {
    const namera = pk(b)
    expect(namera.intent, b).toBe('search')
    if (namera.intent !== 'search') continue
    const r = sledeciKorak(POCETNO_STANJE, namera, BILJKE, true)
    expect(r.stanje.pogoci.length, b).toBeGreaterThan(0)
  }
})

test('„jeftinije/manje/niže od N” je gornja granica cene, „skuplje/više od N” donja (srpski)', () => {
  expect(p('jeftinije od 1000')).toEqual({ intent: 'search', filter: { cenaDo: 1000 } })
  expect(p('nešto jeftinija od 1000 dinara')).toEqual({ intent: 'search', filter: { cenaDo: 1000 } })
  expect(p('manje od 1000')).toEqual({ intent: 'search', filter: { cenaDo: 1000 } })
  expect(p('manje od 1000 dinara')).toEqual({ intent: 'search', filter: { cenaDo: 1000 } })
  expect(p('niže od 1000')).toEqual({ intent: 'search', filter: { cenaDo: 1000 } })
  expect(p('skuplje od 1000')).toEqual({ intent: 'search', filter: { cenaOd: 1000 } })
  expect(p('više od 1000')).toEqual({ intent: 'search', filter: { cenaOd: 1000 } })
  expect(p('od 1000')).toEqual({ intent: 'search', filter: { cenaOd: 1000 } })
})

test('„cheaper/less than N” je gornja granica cene, „more expensive/more than N” donja (engleski)', () => {
  expect(p('cheaper than 1000')).toEqual({ intent: 'search', filter: { cenaDo: 1000 } })
  expect(p('less than 1000')).toEqual({ intent: 'search', filter: { cenaDo: 1000 } })
  expect(p('more expensive than 1000')).toEqual({ intent: 'search', filter: { cenaOd: 1000 } })
  expect(p('more than 1000')).toEqual({ intent: 'search', filter: { cenaOd: 1000 } })
  expect(p('more')).toEqual({ intent: 'more' })
})

test('„ili više / or more” iza ocene je deo ocene, a ne naredba „još”', () => {
  expect(p('4 stars or more')).toEqual({ intent: 'search', filter: { minOcena: 4 } })
  expect(p('rating 4 or more')).toEqual({ intent: 'search', filter: { minOcena: 4 } })
  expect(p('ocena 4 ili više')).toEqual({ intent: 'search', filter: { minOcena: 4 } })
})

test('„my name is Bob” nije pretraga po nazivu, a „name lavender” jeste', () => {
  expect(p('my name is Bob').intent).toBe('nlu_fallback')
  expect(p('name lavanda')).toEqual({ intent: 'search', filter: { naziv: 'lavanda' } })
})

test('srpski „kaktus” nalazi Mamilariju kao engleski „cactus”', () => {
  expect(pk('kaktus')).toEqual({ intent: 'search', filter: { naziv: 'mamilarija' } })
  expect(pk('imate li kaktuse')).toEqual({ intent: 'search', filter: { naziv: 'mamilarija' } })
  expect(pk('cactus')).toEqual({ intent: 'search', filter: { naziv: 'mamilarija' } })
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite prepoznavanje namere pravilima: tekst poruke postaje Namera, na primer
 * pretraga, naručivanje ili „nazad”. AI ih je napisao u Zadatku 8, a posle pregleda dodao godinu
 * kao datumsku granicu, obrnut opseg i engleske primere poput „4 stars or more”. Vredi objasniti
 * test granice reči: „do” nije u „dodaj”, „od” nije u „godina”. Takve greške nastaju kad se ključna
 * reč traži kao običan podniz. Treba da razumem diskriminisanu uniju po intent. Pre odbrane želim
 * da probam nekoliko novih rečenica i vidim šta se prepoznaje.
 */

/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/48-zadatak13-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Testove je generisao AI izvršilac u Zadatku 13 (prvo testovi, pa kod);
 *     pregleda ih AI pregledač. Engleski parnjaci srpskih primera, ceo tok naručivanja na
 *     engleskom, brzi odgovori u oba jezika, pravilo za godinu (R34) i promena jezika usred
 *     razgovora.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test, vi } from 'vitest'
import { prepoznajPravilima } from './pravila.ts'
import { BRZI_KRITERIJUMI, POCETNO_STANJE, brziKriterijumi, blokBiljke, pozdrav, sledeciKorak } from './korak.ts'
import { ChatService } from '../ChatService.ts'
import { BILJKE } from '../../data/biljke.ts'
import { biljkeNaJeziku, sviNazivi } from '../biljkeNaJeziku.ts'
import { A, B, C } from '../probneBiljke.ts'
import type { Namera, StanjeAgenta } from '../../models/agent.ts'
import type { Jezik } from '../../i18n/index.ts'

const BILJKE_EN = biljkeNaJeziku(BILJKE, 'en')
const lista = (j: Jezik) => (j === 'sr' ? BILJKE : BILJKE_EN)
const p = (t: string, s: StanjeAgenta = POCETNO_STANJE) => prepoznajPravilima(t, s, [A, B, C])
const pk = (t: string, s: StanjeAgenta = POCETNO_STANJE) => prepoznajPravilima(t, s, BILJKE)
const pe = (t: string, s: StanjeAgenta = POCETNO_STANJE) => prepoznajPravilima(t, s, BILJKE_EN)
const trazi = (filter: object): Namera => ({ intent: 'search', filter })

test('sviNazivi: naziv iz liste, srpski i engleski naziv iz kataloga, bez duplikata', () => {
  expect(sviNazivi(BILJKE[0])).toEqual(['Sansevierija', 'Snake plant (Sansevieria)'])
  expect(sviNazivi(BILJKE_EN[0])).toEqual(['Snake plant (Sansevieria)', 'Sansevierija'])
  expect(sviNazivi(B)).toEqual(['Lavanda', 'Zamioculcas', 'ZZ plant (Zamioculcas)'])
})

test('engleski parnjaci pretrage daju iste namere kao srpski primeri', () => {
  expect(p('something under 1000')).toEqual(trazi({ cenaDo: 1000 }))
  expect(p('indoor plant for beginners')).toEqual(trazi({ tipovi: ['sobna'], ciljnaGrupa: 'početnik' }))
  expect(pk('do you have lavender')).toEqual(trazi({ naziv: 'lavanda' }))
  expect(pe('do you have lavender')).toEqual(trazi({ naziv: 'lavender' }))
  expect(p('rating at least 4')).toEqual(trazi({ minOcena: 4 }))
  expect(p('at least 4')).toEqual(trazi({ minOcena: 4 }))
  expect(p('rating 5')).toEqual(trazi({ minOcena: 5 }))
})

test('engleski: cena, opseg i godina', () => {
  expect(p('up to 1000')).toEqual(trazi({ cenaDo: 1000 }))
  expect(p('below 1000')).toEqual(trazi({ cenaDo: 1000 }))
  expect(p('over 2500')).toEqual(trazi({ cenaOd: 2500 }))
  expect(p('above 2500')).toEqual(trazi({ cenaOd: 2500 }))
  expect(p('from 500')).toEqual(trazi({ cenaOd: 500 }))
  expect(p('from 500 to 2000')).toEqual(trazi({ cenaOd: 500, cenaDo: 2000 }))
  expect(p('between 500 and 2000')).toEqual(trazi({ cenaOd: 500, cenaDo: 2000 }))
  expect(p('2026')).toEqual(trazi({ datumOd: '2026-01-01', datumDo: '2026-12-31' }))
  expect(p('produced in 2025')).toEqual(trazi({ datumOd: '2025-01-01', datumDo: '2025-12-31' }))
  expect(p('from 2025')).toEqual(trazi({ datumOd: '2025-01-01' }))
  expect(p('up to 2026')).toEqual(trazi({ datumDo: '2026-12-31' }))
  expect(p('under 2026')).toEqual(trazi({ cenaDo: 2026 }))
  expect(p('over 2026')).toEqual(trazi({ cenaOd: 2026 }))
})

test('R34: godina je samo 2020–2035; drugi brojevi iza „do/od” su cena', () => {
  expect(p('do 2000 dinara')).toEqual(trazi({ cenaDo: 2000 }))
  expect(p('do 2000 rsd')).toEqual(trazi({ cenaDo: 2000 }))
  expect(p('do 2000')).toEqual(trazi({ cenaDo: 2000 }))
  expect(p('od 2000')).toEqual(trazi({ cenaOd: 2000 }))
  expect(p('do 2036')).toEqual(trazi({ cenaDo: 2036 }))
  expect(p('do 2035')).toEqual(trazi({ datumDo: '2035-12-31' }))
  expect(p('od 2020')).toEqual(trazi({ datumOd: '2020-01-01' }))
  expect(p('od 2019')).toEqual(trazi({ cenaOd: 2019 }))
  expect(p('do 2026 dinara')).toEqual(trazi({ cenaDo: 2026 }))
  expect(p('up to 2000')).toEqual(trazi({ cenaDo: 2000 }))
  expect(p('2000')).toEqual({ intent: 'nlu_fallback' })
})

test('engleski: opis, nega, recenzija, naziv uz ključnu reč', () => {
  expect(p('description watering')).toEqual(trazi({ opis: 'watering' }))
  expect(p('care pruning')).toEqual(trazi({ opis: 'pruning' }))
  expect(p('review gift')).toEqual(trazi({ tekstRecenzije: 'gift' }))
  expect(p('reviews office')).toEqual(trazi({ tekstRecenzije: 'office' }))
  expect(pk('name lavender')).toEqual(trazi({ naziv: 'lavender' }))
})

test('engleski nazivi tipova i grupa daju srpske ključeve, množina sa „s”', () => {
  expect(pk('indoor')).toEqual(trazi({ tipovi: ['sobna'] }))
  expect(pk('low light')).toEqual(trazi({ tipovi: ['malo svetla'] }))
  expect(pk('tropical plants')).toEqual(trazi({ tipovi: ['tropsko'] }))
  expect(pk('cut flowers')).toEqual(trazi({ tipovi: ['rezano cveće'] }))
  expect(pk('dry air')).toEqual(trazi({ tipovi: ['suv vazduh'] }))
  expect(pk('for beginners')).toEqual(trazi({ ciljnaGrupa: 'početnik' }))
  expect(pk('for the office')).toEqual(trazi({ ciljnaGrupa: 'kancelarija' }))
  expect(pk('a gift')).toEqual(trazi({ ciljnaGrupa: 'poklon' }))
  expect(pk('gifts')).toEqual(trazi({ ciljnaGrupa: 'poklon' }))
  expect(pk('sunless room')).toEqual(trazi({ ciljnaGrupa: 'soba bez sunca' }))
  expect(pk('for experienced gardeners')).toEqual(trazi({ ciljnaGrupa: 'iskusan' }))
})

test('engleski nazivi biljaka: cela fraza ili karakteristična reč, množina, id ostaje isti', () => {
  expect(pk('order cactus')).toEqual({ intent: 'order', biljkaId: 6 })
  expect(pk('order snake plant')).toEqual({ intent: 'order', biljkaId: 1 })
  expect(p('order snake plant')).toEqual({ intent: 'order', biljkaId: 1 })
  expect(pk('order a ZZ plant')).toEqual({ intent: 'order', biljkaId: 2 })
  expect(pk('buy peace lily')).toEqual({ intent: 'order', biljkaId: 9 })
  expect(pk('reserve the lily')).toEqual({ intent: 'order', biljkaId: 9 })
  expect(pk('I want to buy a rubber plant')).toEqual({ intent: 'order', biljkaId: 12 })
  expect(pk('order tulips')).toEqual({ intent: 'order', biljkaId: 10 })
  expect(pk('order a tulip')).toEqual({ intent: 'order', biljkaId: 10 })
  expect(pk('order aloe vera')).toEqual({ intent: 'order', biljkaId: 4 })
  expect(pe('order cactus')).toEqual({ intent: 'order', biljkaId: 6 })
  expect(pk('zebra haworthia')).toEqual(trazi({ naziv: 'havortija' }))
  expect(pe('zebra haworthia')).toEqual(trazi({ naziv: 'zebra' }))
  expect(pe('snake plant')).toEqual(trazi({ naziv: 'snake' }))
  // srpski nazivi i dalje rade i kad je lista engleska
  expect(pe('naruči lavandu')).toEqual({ intent: 'order', biljkaId: 7 })
  expect(pe('lavandu')).toEqual(trazi({ naziv: 'lavender' }))
  const nar: StanjeAgenta = { ...POCETNO_STANJE, korak: 'nar_biljka' }
  expect(pk('rosemary', nar)).toEqual({ intent: 'order', biljkaId: 8 })
})

test('engleske naredbe', () => {
  for (const [rec, namera] of [
    ['hi', { intent: 'greet' }],
    ['Hello', { intent: 'greet' }],
    ['hey', { intent: 'greet' }],
    ['good morning', { intent: 'greet' }],
    ['help', { intent: 'help' }],
    ['back', { intent: 'back' }],
    ['start over', { intent: 'restart' }],
    ['Start Over', { intent: 'restart' }],
    ['reset', { intent: 'restart' }],
    ['more', { intent: 'more' }],
    ['More suggestions', { intent: 'more' }],
    ['yes', { intent: 'confirm' }],
    ['Confirm', { intent: 'confirm' }],
    ['no', { intent: 'deny' }],
    ['cancel', { intent: 'deny' }],
    ['who am i', { intent: 'about_user' }],
    ['my account', { intent: 'about_user' }],
    ['Delivery', { intent: 'pickup', preuzimanje: 'dostava' }],
    ['In person', { intent: 'pickup', preuzimanje: 'licno' }],
    ['pickup', { intent: 'pickup', preuzimanje: 'licno' }],
    ['order', { intent: 'order' }],
    ['Order a plant', { intent: 'order' }],
    ['find a plant', trazi({})],
    ['show me plants', trazi({})],
  ] as [string, Namera][]) {
    expect(p(rec), rec).toEqual(namera)
  }
})

test('engleski: količina samo u koraku nar_kolicina', () => {
  const s: StanjeAgenta = { ...POCETNO_STANJE, korak: 'nar_kolicina' }
  expect(p('2', s)).toEqual({ intent: 'quantity', kolicina: 2 })
  expect(p('3 pcs', s)).toEqual({ intent: 'quantity', kolicina: 3 })
  expect(p('2')).toEqual({ intent: 'nlu_fallback' })
})

test('engleske ključne reči se prepoznaju samo kao cele reči', () => {
  for (const tekst of ['this is nothing', 'ordinary things', 'jazz', 'nothing', 'hill', 'borders', 'behind', 'buyer', 'whole']) {
    expect(pk(tekst), tekst).toEqual({ intent: 'nlu_fallback' })
  }
  expect(pk('I want 500')).toEqual({ intent: 'nlu_fallback' })
})

test('srpski i engleski se mešaju bez problema', () => {
  expect(pk('indoor do 1000')).toEqual(trazi({ tipovi: ['sobna'], cenaDo: 1000 }))
  expect(pk('sobna under 1000')).toEqual(trazi({ tipovi: ['sobna'], cenaDo: 1000 }))
})

// ---------- brzi odgovori ----------

test('pozdrav na oba jezika', () => {
  expect(pozdrav().brzi).toEqual(['Nađi biljku', 'Naruči biljku', 'Pomoć'])
  expect(pozdrav('sr')).toEqual(pozdrav())
  expect(pozdrav('en').brzi).toEqual(['Find a plant', 'Order a plant', 'Help'])
  expect(pozdrav('en').tekst).toContain('I am sudo')
  expect(BRZI_KRITERIJUMI).toEqual(brziKriterijumi('sr'))
})

test.each(['sr', 'en'] as const)('svi brzi odgovori za kriterijume (%s) su pretraga i daju pogotke u stvarnom katalogu', (jezik) => {
  const biljke = lista(jezik)
  expect(brziKriterijumi(jezik).length).toBeGreaterThanOrEqual(7)
  for (const b of brziKriterijumi(jezik)) {
    const namera = prepoznajPravilima(b, POCETNO_STANJE, biljke)
    expect(namera.intent, b).toBe('search')
    if (namera.intent !== 'search') continue
    const r = sledeciKorak(POCETNO_STANJE, namera, biljke, true, undefined, jezik)
    expect(r.stanje.pogoci.length, `${jezik}: ${b}`).toBeGreaterThan(0)
  }
})

// Svi brzi odgovori koje sudo ikad ponudi (svaka namera u svakom koraku) prepoznaju se u koraku u kome su ponuđeni.
test.each(['sr', 'en'] as const)('svaki ponuđeni brzi odgovor (%s) je prepoznat i nije nerazumevanje', (jezik) => {
  const biljke = lista(jezik)
  const nar = (nacrt: StanjeAgenta['nacrt'], korak: StanjeAgenta['korak']): StanjeAgenta => ({ ...POCETNO_STANJE, korak, nacrt })
  const stanja: StanjeAgenta[] = [
    POCETNO_STANJE,
    { ...POCETNO_STANJE, korak: 'pretraga', filter: { tipovi: ['sobna'] }, pogoci: [1, 3, 4, 5], prikazano: 2 },
    nar({}, 'nar_biljka'),
    nar({ biljkaId: 1 }, 'nar_kolicina'),
    nar({ biljkaId: 1, kolicina: 2 }, 'nar_preuzimanje'),
    nar({ biljkaId: 1, kolicina: 2, preuzimanje: 'licno' }, 'nar_potvrda'),
  ]
  const namere: Namera[] = [
    { intent: 'greet' }, { intent: 'help' }, { intent: 'about_user' }, { intent: 'back' }, { intent: 'restart' },
    { intent: 'search', filter: {} }, { intent: 'search', filter: { cenaDo: 1 } }, { intent: 'search', filter: { tipovi: ['sobna'] } },
    { intent: 'more' }, { intent: 'order' }, { intent: 'order', biljkaId: 1 }, { intent: 'quantity', kolicina: 3 },
    { intent: 'pickup', preuzimanje: 'dostava' }, { intent: 'confirm' }, { intent: 'deny' }, { intent: 'nlu_fallback' },
  ]
  let proverenih = 0
  for (const s of stanja) {
    for (const n of namere) {
      const r = sledeciKorak(s, n, biljke, true, undefined, jezik)
      for (const o of r.odgovori) {
        for (const b of o.brzi ?? []) {
          expect(prepoznajPravilima(b, r.stanje, biljke).intent, `${jezik}: „${b}” u koraku ${r.stanje.korak}`).not.toBe('nlu_fallback')
          proverenih++
        }
      }
    }
  }
  expect(proverenih).toBeGreaterThan(100)
})

// ---------- tekstovi na engleskom ----------

const SRPSKI_OKVIR = [
  'Tražim', 'Našao', 'Nisam razumeo', 'Rezervacija', 'Rezervisano', 'Potvrđujete', 'Koliko komada', 'Šta želite', 'Zdravo',
  'Cena:', 'Ocena:', 'Proizvedeno', 'Poslednja recenzija', 'Tip:', 'Za:', 'rang)', 'Dostava', 'Lično', 'Pomoć', 'ispočetka', 'nazad',
  'Prijavite', 'prijavite', 'biljku', 'biljke', 'Nema ', 'Možete', 'Mogu da', '„',
]
const bezSrpskog = (tekst: string, oznaka = '') => {
  for (const r of SRPSKI_OKVIR) expect(tekst, `${oznaka} ne sme sadržati „${r}”`).not.toContain(r)
}

// Šalje poruke redom kroz ChatService i vraća sve odgovore.
async function razgovor(poruke: string[], jezik: Jezik, prijavljen = true) {
  let stanje = POCETNO_STANJE
  const sviOdgovori: Awaited<ReturnType<typeof ChatService.handleUserInput>>['odgovori'] = []
  for (const poruka of poruke) {
    const ishod = await ChatService.handleUserInput(poruka, { stanje, biljke: lista(jezik), prijavljen, ime: 'Ana', jezik })
    stanje = ishod.stanje
    sviOdgovori.push(...ishod.odgovori)
  }
  return { stanje, odgovori: sviOdgovori }
}

test('ceo tok naručivanja na engleskom, do create_order', async () => {
  const r = await razgovor(['hello', 'order snake plant', '2', 'delivery', 'yes'], 'en')
  const poslednji = r.odgovori.at(-1)!
  expect(poslednji.prilog).toEqual({ tip: 'create_order', biljkaId: 1, kolicina: 2, preuzimanje: 'dostava' })
  expect(poslednji.tekst).toBe('Reserved: 2 × Snake plant (Sansevieria). The item is in the cart with the status “reserved”.')
  expect(r.stanje).toEqual(POCETNO_STANJE)
  expect(r.odgovori[0].tekst).toContain('I am sudo')
  expect(r.odgovori[1].tekst).toBe('How many pieces of “Snake plant (Sansevieria)” would you like (1–99)?')
  expect(r.odgovori[2].tekst).toBe('How would you like to receive the plant: delivery or in person?')
  expect(r.odgovori[3].tekst).toBe('Reservation: 2 × Snake plant (Sansevieria), delivery, total 2,580 RSD. Do you confirm?')
  expect(r.odgovori[3].brzi).toEqual(['Yes', 'No', 'back', 'start over'])
  for (const o of r.odgovori.slice(0, -1)) bezSrpskog(o.tekst + (o.brzi ?? []).join(' '), o.tekst.slice(0, 20))
})

test('engleski tok: gost mora da se prijavi, količina van opsega, „back”, „start over”', async () => {
  const gost = await razgovor(['order lavender', '1', 'in person', 'yes'], 'en', false)
  expect(gost.odgovori.at(-1)!.prilog).toEqual({ tip: 'login_required', nastavi: true })
  expect(gost.odgovori.at(-1)!.tekst).toBe('You need to sign in to reserve. We will continue the conversation after you sign in.')
  expect(gost.stanje.korak).toBe('nar_potvrda')
  const lose = await razgovor(['order lavender', '150'], 'en')
  expect(lose.odgovori.at(-1)!.tekst).toBe('The quantity must be a whole number from 1 to 99. How many pieces of “Lavender (Lavandula)” would you like (1–99)?')
  const nazad = await razgovor(['order lavender', '2', 'back'], 'en')
  expect(nazad.stanje.korak).toBe('nar_kolicina')
  const iznova = await razgovor(['order lavender', 'start over'], 'en')
  expect(iznova.stanje).toEqual(POCETNO_STANJE)
  expect(iznova.odgovori.at(-1)!.tekst.startsWith('Starting over. ')).toBe(true)
})

test('engleska pretraga: aktivni kriterijumi, blok biljke, nula pogodaka, „back”, obrnut opseg', async () => {
  const r = await razgovor(['indoor plant for beginners under 1500'], 'en')
  const o = r.odgovori[0]
  expect(o.tekst.startsWith('Searching: price up to 1,500 RSD, type indoor, target group beginner. I found 5 plants. Showing the first 3:')).toBe(true)
  bezSrpskog(o.tekst, 'pretraga')
  expect(o.tekst).toContain('Price: 1,290 RSD (mid range)')
  expect(o.tekst).toContain('Rating: 4.7 / 5 (3 ratings)')
  expect(o.tekst).toContain('Produced: 14 Mar 2026')
  expect(o.tekst).toContain('Type: indoor, tropical, low light, rarely watered')
  expect(o.tekst).toContain('For: beginner')
  expect(o.tekst).toContain('Latest review: “')
  expect(o.tekst).toContain('Price: 690 RSD (low range)')

  const nula = await razgovor(['indoor', 'rating 5'], 'en')
  expect(nula.stanje.pogoci).toEqual([])
  expect(nula.odgovori.at(-1)!.tekst).toContain('No plant meets all the criteria. The latest criterion is “rating”. Say “back” to remove the last criterion.')
  expect(nula.odgovori.at(-1)!.brzi![0]).toBe('back')

  const obrnuto = await razgovor(['from 500 to 300'], 'en')
  expect(obrnuto.odgovori[0].tekst).toContain('The price range is reversed')

  const nazad = await razgovor(['indoor', 'under 1000', 'back'], 'en')
  expect(nazad.odgovori.at(-1)!.tekst.startsWith('Searching: type indoor. I removed the last criterion.')).toBe(true)
})

test('engleski: pomoć, ko sam ja, nerazumevanje, prazna pretraga, još, ništa za potvrdu', async () => {
  const pom = await razgovor(['help'], 'en')
  expect(pom.odgovori[0].tekst).toContain('Ctrl+K')
  bezSrpskog(pom.odgovori[0].tekst, 'help')
  const ja = await razgovor(['who am i'], 'en')
  expect(ja.odgovori[0].tekst).toBe('You are signed in as Ana. You can see and edit your details (name, email, address, favourite types) on the Profile page.')
  const gost = await razgovor(['who am i'], 'en', false)
  expect(gost.odgovori[0].tekst).toBe('You are not signed in. Sign in or register to reserve plants and see your cart.')
  expect((await razgovor(['qwerty asdf'], 'en')).odgovori[0].tekst.startsWith('I did not understand. ')).toBe(true)
  const prazna = await razgovor(['find a plant'], 'en')
  bezSrpskog(prazna.odgovori[0].tekst + prazna.odgovori[0].brzi!.join(' '), 'prazna pretraga')
  expect(prazna.odgovori[0].brzi).toEqual(expect.arrayContaining(['for beginners', 'indoor']))
  expect((await razgovor(['yes'], 'en')).odgovori[0].tekst.startsWith('There is nothing to confirm. ')).toBe(true)
  const jos = await razgovor(['indoor', 'more', 'more', 'more'], 'en')
  expect(jos.odgovori.some((x) => x.tekst.startsWith('Plants 4–6 of 9:'))).toBe(true)
  expect(jos.odgovori.at(-1)!.tekst.startsWith('There are no more suggestions. ')).toBe(true)
  const prekid = await razgovor(['order lavender', '2', 'under 1000'], 'en')
  expect(prekid.odgovori.at(-1)!.tekst.startsWith('Cancelling the reservation and searching: price up to 1,000 RSD.')).toBe(true)
})

test('engleski blok biljke je isti u tekstu odgovora i u redovima kartice', async () => {
  const r = await razgovor(['rosemary'], 'en')
  const prilog = r.odgovori[0].prilog
  expect(prilog?.tip).toBe('plant_list')
  if (prilog?.tip !== 'plant_list') return
  expect(r.odgovori[0].tekst.endsWith(prilog.biljke.map((b) => blokBiljke(b, 'en')).join('\n\n'))).toBe(true)
})

// ---------- promena jezika usred razgovora ----------

test('promena jezika: stanje ostaje, nove poruke su na novom jeziku, filter po nazivu važi u oba jezika', async () => {
  const sr = await ChatService.handleUserInput('lavandu', { stanje: POCETNO_STANJE, biljke: BILJKE, prijavljen: true, jezik: 'sr' })
  expect(sr.stanje.filter).toEqual({ naziv: 'lavanda' })
  expect(sr.odgovori[0].tekst).toContain('Našao sam 1 biljku.')
  const en = await ChatService.handleUserInput('under 1000', { stanje: sr.stanje, biljke: BILJKE_EN, prijavljen: true, jezik: 'en' })
  expect(en.stanje.pogoci).toEqual([7])
  expect(en.odgovori[0].tekst.startsWith('Searching: name lavanda, price up to 1,000 RSD. I found 1 plant.')).toBe(true)
  const nazad = await ChatService.handleUserInput('back', { stanje: en.stanje, biljke: BILJKE_EN, prijavljen: true, jezik: 'en' })
  expect(nazad.stanje.pogoci).toEqual([7])
  expect(nazad.odgovori[0].tekst.startsWith('Searching: name lavanda. I removed the last criterion.')).toBe(true)
})

test('promena jezika usred naručivanja: korak i nacrt ostaju', async () => {
  const sr = await razgovor(['naruči lavandu', '2'], 'sr')
  expect(sr.stanje.korak).toBe('nar_preuzimanje')
  const en = await ChatService.handleUserInput('delivery', { stanje: sr.stanje, biljke: BILJKE_EN, prijavljen: true, jezik: 'en' })
  expect(en.stanje.korak).toBe('nar_potvrda')
  expect(en.odgovori[0].tekst).toBe('Reservation: 2 × Lavender (Lavandula), delivery, total 1,780 RSD. Do you confirm?')
})

test('Ollama upozorenje je na jeziku interfejsa', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('mreža'))))
  try {
    const okolina = { stanje: POCETNO_STANJE, biljke: BILJKE_EN, prijavljen: false, ollama: { adresa: 'http://ollama.test', model: 'm' } }
    const en = await ChatService.handleUserInput('qwerty asdf', { ...okolina, jezik: 'en' as const })
    expect(en.upozorenje).toBe('Ollama did not respond properly; continuing with the built-in rules.')
    const sr = await ChatService.handleUserInput('qwerty asdf', { ...okolina, biljke: BILJKE })
    expect(sr.upozorenje).toBe('Ollama nije odgovorila ispravno; nastavljam sa ugrađenim pravilima.')
  } finally {
    vi.unstubAllGlobals()
  }
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite engleski rad agenta sudo: engleske parnjake srpskih rečenica, ceo tok
 * naručivanja, brze odgovore i promenu jezika usred razgovora. AI ih je napisao u Zadatku 13, prvo
 * testove pa kod. Vredi objasniti test R34: godina je samo 2020–2035, pa „do 2000” znači cenu, a
 * „do 2035” datum. Treba da razumem prepoznavanje namere: tekst postaje Namera, a ključne reči važe
 * samo kao cele reči. Pre odbrane želim da proverim šta se događa sa brojem 2036 i zašto je to
 * cena.
 */

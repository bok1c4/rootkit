/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/27-zadatak8-ispravka1.md,
 *     ai-log/29-zadatak8-ispravka2.md, ai-log/40-zavrsni-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Testove je generisao AI izvršilac u Zadatku 8 iz plana (prvo testovi, pa
 *     kod); pregleda ih AI pregledač. Ispravka 1: testovi za nalaze pregleda; ispravka 2: „Tražim:
 *     …” posle „nazad”, bez duplog reda bez ocena. Završne ispravke: testovi za pozdrav usred
 *     naručivanja, „nazad” iz izbora biljke i obrnut opseg. login_required iz potvrde nosi nastavi:
 *     true; „ko sam ja” ne.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { POCETNO_STANJE, pozdrav, sledeciKorak } from './korak.ts'
import { BILJKE } from '../../data/biljke.ts'
import { A, B, C } from '../probneBiljke.ts'
import type { Namera, StanjeAgenta } from '../../models/agent.ts'

const k = (s: StanjeAgenta, n: Namera, prijavljen = true) => sledeciKorak(s, n, [A, B, C], prijavljen)

test('pretraga: spajanje filtera, pogoci, srednji rang u tekstu, nula pogodaka', () => {
  const s1 = k(POCETNO_STANJE, { intent: 'search', filter: { tipovi: ['sobna'] } })
  expect(s1.stanje.korak).toBe('pretraga')
  expect(s1.stanje.pogoci).toEqual([1, 3])
  expect(s1.odgovori.at(-1)!.prilog).toMatchObject({ tip: 'plant_list' })
  expect(s1.odgovori.map((o) => o.tekst).join(' ')).toContain('srednji rang')
  const s2 = k(s1.stanje, { intent: 'search', filter: { cenaDo: 2000 } })
  expect(s2.stanje.pogoci).toEqual([1])
  const s0 = k(s2.stanje, { intent: 'search', filter: { minOcena: 5 } })
  expect(s0.stanje.pogoci).toEqual([])
  expect(s0.odgovori[0].prilog).toBeUndefined()
  expect(s0.odgovori[0].tekst).toContain('ocena')
})

test('nerazumevanje ne menja stanje i nudi brze odgovore', () => {
  const s1 = k(POCETNO_STANJE, { intent: 'search', filter: { tipovi: ['sobna'] } })
  const f = k(s1.stanje, { intent: 'nlu_fallback' })
  expect(f.stanje).toEqual(s1.stanje)
  expect(f.odgovori[0].brzi!.length).toBeGreaterThan(0)
  expect(f.odgovori[0].tekst).toContain('Nisam razumeo')
})

test('naručivanje: biljka, količina, preuzimanje, potvrda, gost, kraj, nazad, ispočetka', () => {
  let n = k(POCETNO_STANJE, { intent: 'order', biljkaId: 2 })
  expect(n.stanje.korak).toBe('nar_kolicina')
  n = k(n.stanje, { intent: 'quantity', kolicina: 2 })
  expect(n.stanje.korak).toBe('nar_preuzimanje')
  n = k(n.stanje, { intent: 'pickup', preuzimanje: 'licno' })
  expect(n.stanje.korak).toBe('nar_potvrda')
  const gost = k(n.stanje, { intent: 'confirm' }, false)
  expect(gost.odgovori.at(-1)!.prilog).toEqual({ tip: 'login_required', nastavi: true })
  expect(gost.stanje).toEqual(n.stanje)
  const kraj = k(n.stanje, { intent: 'confirm' })
  expect(kraj.odgovori.at(-1)!.prilog).toEqual({ tip: 'create_order', biljkaId: 2, kolicina: 2, preuzimanje: 'licno' })
  expect(kraj.stanje.korak).toBe('pocetak')
  expect(k(n.stanje, { intent: 'back' }).stanje.korak).toBe('nar_preuzimanje')
  expect(k(n.stanje, { intent: 'restart' }).stanje).toEqual(POCETNO_STANJE)
  expect(k(POCETNO_STANJE, { intent: 'order' }).stanje.korak).toBe('nar_biljka')
})

test('sažetak potvrde ima količinu, naziv i ukupnu cenu', () => {
  let n = k(POCETNO_STANJE, { intent: 'order', biljkaId: 2 })
  n = k(n.stanje, { intent: 'quantity', kolicina: 2 })
  n = k(n.stanje, { intent: 'pickup', preuzimanje: 'dostava' })
  const tekst = n.odgovori.at(-1)!.tekst
  expect(tekst).toContain('Lavanda')
  expect(tekst).toContain('1.780 RSD')
})

test('back vraća korak unazad i briše polje preko kog se prelazi', () => {
  let n = k(POCETNO_STANJE, { intent: 'order', biljkaId: 2 })
  n = k(n.stanje, { intent: 'quantity', kolicina: 2 })
  n = k(n.stanje, { intent: 'pickup', preuzimanje: 'licno' })
  const a = k(n.stanje, { intent: 'back' })
  expect(a.stanje.korak).toBe('nar_preuzimanje')
  expect(a.stanje.nacrt).toEqual({ biljkaId: 2, kolicina: 2 })
  const b = k(a.stanje, { intent: 'back' })
  expect(b.stanje.korak).toBe('nar_kolicina')
  expect(b.stanje.nacrt).toEqual({ biljkaId: 2 })
  const c = k(b.stanje, { intent: 'back' })
  expect(c.stanje.korak).toBe('nar_biljka')
  expect(c.stanje.nacrt).toEqual({})
  expect(k(c.stanje, { intent: 'back' }).stanje).toEqual(POCETNO_STANJE)
  const pretraga = k(POCETNO_STANJE, { intent: 'search', filter: { tipovi: ['sobna'] } })
  expect(k(pretraga.stanje, { intent: 'back' }).stanje).toEqual(POCETNO_STANJE)
})

test('deny u koraku naručivanja je nazad; confirm/deny drugde ne menjaju stanje', () => {
  let n = k(POCETNO_STANJE, { intent: 'order', biljkaId: 2 })
  n = k(n.stanje, { intent: 'quantity', kolicina: 2 })
  expect(k(n.stanje, { intent: 'deny' }).stanje.korak).toBe('nar_kolicina')
  const c = k(POCETNO_STANJE, { intent: 'confirm' })
  expect(c.stanje).toEqual(POCETNO_STANJE)
  expect(c.odgovori[0].tekst).toContain('Nema ničega da se potvrdi')
  expect(k(POCETNO_STANJE, { intent: 'deny' }).stanje).toEqual(POCETNO_STANJE)
})

test('količina van 1–99 ponavlja pitanje', () => {
  const n = k(POCETNO_STANJE, { intent: 'order', biljkaId: 2 })
  for (const kolicina of [0, 100, -3, 2.5]) {
    const r = k(n.stanje, { intent: 'quantity', kolicina })
    expect(r.stanje).toEqual(n.stanje)
    expect(r.odgovori[0].brzi).toEqual(['1', '2', '3', 'nazad', 'ispočetka'])
  }
  const losa = k(n.stanje, { intent: 'nlu_fallback' })
  expect(losa.stanje).toEqual(n.stanje)
  expect(losa.odgovori[0].brzi).toEqual(['1', '2', '3', 'nazad', 'ispočetka'])
})

test('order iz pretrage sa nepoznatom biljkom nudi imena pogodaka', () => {
  const s = k(POCETNO_STANJE, { intent: 'search', filter: { tipovi: ['sobna'] } })
  const r = k(s.stanje, { intent: 'order' })
  expect(r.stanje.korak).toBe('nar_biljka')
  expect(r.odgovori[0].brzi).toEqual(expect.arrayContaining(['Sansevierija', 'Kaktus']))
  const bez = k(POCETNO_STANJE, { intent: 'order' })
  expect(bez.odgovori[0].brzi).toEqual(expect.arrayContaining(['Sansevierija']))
})

test('order sa nepostojećim id-jem traži biljku', () => {
  expect(k(POCETNO_STANJE, { intent: 'order', biljkaId: 99 }).stanje.korak).toBe('nar_biljka')
})

test('prazna pretraga pita po kom kriterijumu; još prikazuje sledeće tri', () => {
  const r = k(POCETNO_STANJE, { intent: 'search', filter: {} })
  expect(r.stanje.korak).toBe('pretraga')
  expect(r.odgovori[0].brzi!.length).toBeGreaterThanOrEqual(7)
  const sve = sledeciKorak(POCETNO_STANJE, { intent: 'search', filter: { tipovi: ['sobna'] } }, BILJKE, true)
  expect(sve.stanje.pogoci.length).toBe(9)
  expect(sve.stanje.prikazano).toBe(3)
  expect(sve.odgovori.at(-1)!.brzi).toContain('Još predloga')
  const jos = sledeciKorak(sve.stanje, { intent: 'more' }, BILJKE, true)
  expect(jos.stanje.prikazano).toBe(6)
  const poslednje = sledeciKorak(jos.stanje, { intent: 'more' }, BILJKE, true)
  expect(poslednje.stanje.prikazano).toBe(9)
  expect(poslednje.odgovori.at(-1)!.brzi).not.toContain('Još predloga')
  const nema = sledeciKorak(poslednje.stanje, { intent: 'more' }, BILJKE, true)
  expect(nema.stanje).toEqual(poslednje.stanje)
  expect(nema.odgovori[0].tekst).toContain('Nema više')
})

test('pozdrav, restart, help, about_user', () => {
  expect(pozdrav().brzi).toEqual(['Nađi biljku', 'Naruči biljku', 'Pomoć'])
  const r = k({ ...POCETNO_STANJE, korak: 'nar_kolicina' }, { intent: 'restart' })
  expect(r.stanje).toEqual(POCETNO_STANJE)
  expect(r.odgovori[0].tekst).toContain(pozdrav().tekst)
  expect(k(POCETNO_STANJE, { intent: 'help' }).odgovori[0].brzi!.length).toBeGreaterThan(0)
  expect(k(POCETNO_STANJE, { intent: 'about_user' }, false).odgovori[0].prilog).toEqual({ tip: 'login_required' })
  expect(k(POCETNO_STANJE, { intent: 'about_user' }, true).odgovori[0].tekst).toContain('Profil')
})

test('tekst biljke ima naziv, opis, tip, grupu, datum, cenu sa rangom i ocenu', () => {
  const t = k(POCETNO_STANJE, { intent: 'search', filter: { naziv: 'sansevierija' } }).odgovori[0].tekst
  expect(t).toContain('Sansevierija')
  expect(t).toContain('Uspravno lišće, jako otporna biljka.')
  expect(t).toContain('Tip: sobna, malo svetla')
  expect(t).toContain('Za: početnik')
  expect(t).toContain('Proizvedeno: 12. 9. 2026.')
  expect(t).toContain('Cena: 1.290 RSD (srednji rang)')
  expect(t).toContain('Ocena: 4,5 / 5 (2 ocene)')
  const kaktus = k(POCETNO_STANJE, { intent: 'search', filter: { naziv: 'kaktus' } }).odgovori[0].tekst
  expect(kaktus).toContain('Ocena: još nema ocena')
  expect(kaktus).toContain('(viši rang)')
})

test('svaki odgovor ima bar jedan brzi odgovor, u svakom koraku i za svaku nameru', () => {
  const namere: Namera[] = [
    { intent: 'greet' }, { intent: 'help' }, { intent: 'about_user' }, { intent: 'back' }, { intent: 'restart' },
    { intent: 'search', filter: {} }, { intent: 'search', filter: { cenaDo: 1 } }, { intent: 'more' },
    { intent: 'order' }, { intent: 'order', biljkaId: 1 }, { intent: 'quantity', kolicina: 3 },
    { intent: 'pickup', preuzimanje: 'dostava' }, { intent: 'confirm' }, { intent: 'deny' }, { intent: 'nlu_fallback' },
  ]
  const korak = (nacrt: StanjeAgenta['nacrt'], kor: StanjeAgenta['korak']): StanjeAgenta => ({ ...POCETNO_STANJE, korak: kor, nacrt })
  const stanja: StanjeAgenta[] = [
    POCETNO_STANJE,
    { ...POCETNO_STANJE, korak: 'pretraga', filter: { tipovi: ['sobna'] }, pogoci: [1, 3], prikazano: 2 },
    korak({}, 'nar_biljka'),
    korak({ biljkaId: 1 }, 'nar_kolicina'),
    korak({ biljkaId: 1, kolicina: 2 }, 'nar_preuzimanje'),
    korak({ biljkaId: 1, kolicina: 2, preuzimanje: 'licno' }, 'nar_potvrda'),
  ]
  for (const s of stanja) {
    for (const n of namere) {
      for (const prijavljen of [true, false]) {
        const r = k(s, n, prijavljen)
        for (const o of r.odgovori) expect(o.brzi?.length, `${s.korak} ${n.intent}`).toBeGreaterThan(0)
      }
    }
  }
  for (const kor of ['nar_biljka', 'nar_kolicina', 'nar_preuzimanje', 'nar_potvrda'] as const) {
    const r = k(korak({ biljkaId: 1, kolicina: 2, preuzimanje: 'licno' }, kor), { intent: 'nlu_fallback' })
    expect(r.odgovori[0].brzi).toContain('nazad')
    expect(r.odgovori[0].brzi).toContain('ispočetka')
  }
})

const NA_POTVRDI = (() => {
  let n = k(POCETNO_STANJE, { intent: 'order', biljkaId: 2 })
  n = k(n.stanje, { intent: 'quantity', kolicina: 2 })
  return k(n.stanje, { intent: 'pickup', preuzimanje: 'licno' }).stanje
})()

test('about_user: ime prijavljenog, poziv gostu', () => {
  const sa = sledeciKorak(POCETNO_STANJE, { intent: 'about_user' }, [A, B, C], true, 'Ana')
  expect(sa.odgovori[0].tekst).toContain('Prijavljeni ste kao Ana.')
  expect(sa.odgovori[0].tekst).toContain('Profil')
  const gost = sledeciKorak(POCETNO_STANJE, { intent: 'about_user' }, [A, B, C], false, 'Ana')
  expect(gost.odgovori[0].tekst).not.toContain('Ana')
  expect(gost.odgovori[0].tekst).toContain('Prijavite se')
  expect(gost.odgovori[0].prilog).toEqual({ tip: 'login_required' })
})

test('svaki odgovor pretrage počinje aktivnim kriterijumima', () => {
  const s1 = k(POCETNO_STANJE, { intent: 'search', filter: { tipovi: ['malo svetla'] } })
  expect(s1.odgovori[0].tekst.startsWith('Tražim: tip malo svetla.')).toBe(true)
  const s2 = k(s1.stanje, { intent: 'search', filter: { naziv: 'lavanda' } })
  expect(s2.odgovori[0].tekst.startsWith('Tražim: tip malo svetla, naziv lavanda.')).toBe(true)
  const s3 = k(s2.stanje, { intent: 'search', filter: { cenaDo: 1000, datumOd: '2026-01-01', datumDo: '2026-12-31' } })
  expect(s3.odgovori[0].tekst).toContain('cena do 1.000 RSD, godina 2026')
})

test('nula pogodaka: „nazad” je prvi brzi odgovor i uklanja poslednji kriterijum', () => {
  const s1 = k(POCETNO_STANJE, { intent: 'search', filter: { tipovi: ['sobna'] } })
  const s0 = k(s1.stanje, { intent: 'search', filter: { naziv: 'lavanda' } })
  expect(s0.stanje.pogoci).toEqual([])
  expect(s0.odgovori[0].brzi![0]).toBe('nazad')
  expect(s0.odgovori[0].tekst).toContain('Recite „nazad” da uklonim poslednji kriterijum.')
  const nazad = k(s0.stanje, { intent: 'back' })
  expect(nazad.stanje.korak).toBe('pretraga')
  expect(nazad.stanje.filter).toEqual({ tipovi: ['sobna'] })
  expect(nazad.stanje.pogoci).toEqual([1, 3])
  expect(nazad.odgovori[0].prilog).toMatchObject({ tip: 'plant_list' })
  expect(nazad.odgovori[0].tekst.startsWith('Tražim: tip sobna. Uklonio sam poslednji kriterijum.')).toBe(true)
  expect(k(nazad.stanje, { intent: 'back' }).stanje).toEqual(POCETNO_STANJE)
})

test('pretraga usred rezervacije kaže da prekida rezervaciju i briše nacrt', () => {
  const r = k(NA_POTVRDI, { intent: 'search', filter: { cenaDo: 1000 } })
  expect(r.odgovori[0].tekst.startsWith('Prekidam rezervaciju i tražim: cena do 1.000 RSD.')).toBe(true)
  expect(r.stanje.korak).toBe('pretraga')
  expect(r.stanje.nacrt).toEqual({})
  expect(r.stanje.filter).toEqual({ cenaDo: 1000 })
  expect(k(NA_POTVRDI, { intent: 'search', filter: {} }).odgovori[0].tekst).toContain('Prekidam rezervaciju')
})

test('sažetak recenzije: najnovija recenzija u navodnicima, skraćena; bez ocena', () => {
  const sans = k(POCETNO_STANJE, { intent: 'search', filter: { naziv: 'sansevierija' } }).odgovori[0].tekst
  expect(sans).toContain('Poslednja recenzija: „Lepa biljka.”')
  const duga: typeof A = {
    ...A,
    recenzije: [{ autor: 'X', datum: '2027-01-01', ocena: 5, tekst: 'Cveta već tri meseca bez prestanka i svi u kancelariji su oduševljeni njome.' }],
  }
  const t = sledeciKorak(POCETNO_STANJE, { intent: 'search', filter: { naziv: 'sansevierija' } }, [duga], true).odgovori[0].tekst
  expect(t).toMatch(/Poslednja recenzija: „Cveta već tri meseca bez prestanka i svi u kancelariji su…”/)
  const kaktus = k(POCETNO_STANJE, { intent: 'search', filter: { naziv: 'kaktus' } }).odgovori[0].tekst
  expect(kaktus).not.toContain('Poslednja recenzija')
  expect(kaktus.match(/još nema ocena/g)).toHaveLength(1)
})

test('pozdrav usred naručivanja nudi brze odgovore tekućeg koraka sa „nazad”', () => {
  let n = k(POCETNO_STANJE, { intent: 'order', biljkaId: 2 })
  n = k(n.stanje, { intent: 'quantity', kolicina: 2 })
  const z = k(n.stanje, { intent: 'greet' })
  expect(z.stanje).toEqual(n.stanje)
  expect(z.odgovori[0].brzi).toContain('nazad')
  expect(z.odgovori[0].brzi).toContain('ispočetka')
})

test('„nazad” iz izbora biljke vraća ranije pogotke pretrage; bez pretrage ide na početak', () => {
  const s1 = k(POCETNO_STANJE, { intent: 'search', filter: { tipovi: ['sobna'] } })
  const n = k(s1.stanje, { intent: 'order' })
  expect(n.stanje.korak).toBe('nar_biljka')
  const nazad = k(n.stanje, { intent: 'back' })
  expect(nazad.stanje.korak).toBe('pretraga')
  expect(nazad.stanje.pogoci).toEqual([1, 3])
  expect(nazad.odgovori.at(-1)!.prilog).toMatchObject({ tip: 'plant_list' })
  const bez = k(k(POCETNO_STANJE, { intent: 'order' }).stanje, { intent: 'back' })
  expect(bez.stanje).toEqual(POCETNO_STANJE)
})

test('obrnut opseg cene: odgovor objašnjava da je opseg obrnut', () => {
  const r = k(POCETNO_STANJE, { intent: 'search', filter: { cenaOd: 500, cenaDo: 300 } })
  expect(r.stanje.pogoci).toEqual([])
  expect(r.odgovori[0].tekst).toContain('Opseg cene je obrnut')
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite dijalog agenta sudo, funkciju sledeciKorak: pretragu, tok naručivanja (biljka,
 * količina, preuzimanje, potvrda), „nazad” i prijavu gosta. AI ih je napisao u Zadatku 8, prvo
 * testove pa kod, a pregled je dodao slučajeve za „nazad”, pozdrav usred naručivanja i obrnut
 * opseg. Treba da razumem stanje kao mali automat: isti ulaz u drugom koraku daje drugi ishod.
 * Vredi objasniti test da svaki odgovor ima brzi odgovor. Pre odbrane želim da proverim da
 * sledeciKorak nikad sam ne pravi rezervaciju.
 */

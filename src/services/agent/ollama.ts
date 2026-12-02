/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/48-zadatak13-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 8 iz plana; pregleda ga AI
 *     pregledač. Zadatak 13: upit sadrži jezik interfejsa, nazive biljaka na oba jezika i srpske
 *     ključeve tipova i grupa; validacija odgovora nepromenjena.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Biljka, Filter } from '../../models/modeli.ts'
import type { Namera, StanjeAgenta } from '../../models/agent.ts'
import type { Jezik } from '../../i18n/index.ts'
import { sveCiljneGrupe, sviTipovi } from '../PlantService.ts'
import { sviNazivi } from '../biljkeNaJeziku.ts'

const ROK_MS = 8000

// Namere bez parametara: dovoljno je da je ime poznato.
const BEZ_PARAMETARA = ['greet', 'help', 'about_user', 'back', 'restart', 'more', 'confirm', 'deny', 'nlu_fallback'] as const

// Spisak namera za upit; isti tekst kasnije koristi i proveru odgovora.
const OPIS_NAMERA = [
  '{"intent":"greet"}, {"intent":"help"}, {"intent":"about_user"}, {"intent":"back"}, {"intent":"restart"}, {"intent":"more"}',
  '{"intent":"search","filter":{ naziv, opis, tipovi (niz teksta), ciljnaGrupa, datumOd, datumDo ("YYYY-MM-DD"), cenaOd, cenaDo, minOcena (brojevi), tekstRecenzije }}',
  '{"intent":"order","biljkaId":<id, neobavezno>}',
  '{"intent":"quantity","kolicina":<ceo broj 1-99>}',
  '{"intent":"pickup","preuzimanje":"dostava" ili "licno"}',
  '{"intent":"confirm"}, {"intent":"deny"}, {"intent":"nlu_fallback"} (ako poruka nije razumljiva)',
].join('\n')

// Upit kao na vežbama: poruka, jezik interfejsa, korak razgovora, dozvoljene namere sa parametrima i spisak biljaka
// sa nazivima na oba jezika (korisnik može da ukuca bilo koji).
function napraviUpit(poruka: string, stanje: StanjeAgenta, biljke: Biljka[], jezik: Jezik): string {
  const spisak = biljke.map((b) => `${b.id}: ${sviNazivi(b).join(' / ')}`).join('\n')
  return [
    'Ti si prepoznavač namere za agenta online prodavnice biljaka. Poruke mogu biti na srpskom ili na engleskom.',
    `Jezik interfejsa: ${jezik}`,
    'Odgovori ISKLJUČIVO jednim JSON objektom, bez dodatnog teksta. Dozvoljene namere:',
    OPIS_NAMERA,
    `Vrednosti tipovi i ciljnaGrupa su uvek srpski ključevi. Tipovi: ${sviTipovi(biljke).join(', ')}. Ciljne grupe: ${sveCiljneGrupe(biljke).join(', ')}.`,
    `Trenutni korak razgovora: ${stanje.korak}`,
    'Biljke (id: nazivi na srpskom / engleskom):',
    spisak,
    `Poruka korisnika: ${JSON.stringify(poruka)}`,
  ].join('\n')
}

function jeObjekat(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x)
}

// Prepisuje samo poznate ključeve ispravnog tipa; sve ostalo se odbacuje.
function ocistiFilter(x: Record<string, unknown>): Filter {
  const filter: Filter = {}
  for (const kljuc of ['naziv', 'opis', 'ciljnaGrupa', 'datumOd', 'datumDo', 'tekstRecenzije'] as const) {
    if (typeof x[kljuc] === 'string') filter[kljuc] = x[kljuc]
  }
  for (const kljuc of ['cenaOd', 'cenaDo', 'minOcena'] as const) {
    if (typeof x[kljuc] === 'number' && Number.isFinite(x[kljuc])) filter[kljuc] = x[kljuc]
  }
  if (Array.isArray(x.tipovi)) {
    const tipovi = x.tipovi.filter((t): t is string => typeof t === 'string')
    if (tipovi.length > 0) filter.tipovi = tipovi
  }
  return filter
}

// Proverava šta je model vratio. Bilo šta što nije ispravna namera je greška.
function proveriNameru(x: unknown, biljke: Biljka[]): Namera {
  if (!jeObjekat(x) || typeof x.intent !== 'string') throw new Error('Odgovor nije namera')
  const intent = x.intent
  for (const ime of BEZ_PARAMETARA) {
    if (intent === ime) return { intent: ime }
  }
  switch (intent) {
    case 'search':
      if (!jeObjekat(x.filter)) throw new Error('filter nije objekat')
      return { intent, filter: ocistiFilter(x.filter) }
    case 'order': {
      if (x.biljkaId === undefined) return { intent }
      const id = x.biljkaId
      if (typeof id !== 'number' || !biljke.some((b) => b.id === id)) throw new Error('biljkaId ne postoji')
      return { intent, biljkaId: id }
    }
    case 'quantity': {
      const n = x.kolicina
      if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 99) throw new Error('količina nije ceo broj 1–99')
      return { intent, kolicina: n }
    }
    case 'pickup':
      if (x.preuzimanje !== 'dostava' && x.preuzimanje !== 'licno') throw new Error('preuzimanje nije dozvoljeno')
      return { intent, preuzimanje: x.preuzimanje }
    default:
      throw new Error(`Nepoznata namera: ${intent}`)
  }
}

// Jedino mesto u aplikaciji sa fetch. Baca grešku ako nema odgovora za 8 s, ako status nije 200
// ili ako odgovor nije ispravna namera; pozivalac tada nastavlja sa pravilima.
export async function prepoznajOllamom(
  poruka: string,
  stanje: StanjeAgenta,
  biljke: Biljka[],
  adresa: string,
  model: string,
  jezik: Jezik = 'sr',
): Promise<Namera> {
  const kontrola = new AbortController()
  const odbrojavanje = setTimeout(() => kontrola.abort(), ROK_MS)
  try {
    const odgovor = await fetch(`${adresa.replace(/\/+$/, '')}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt: napraviUpit(poruka, stanje, biljke, jezik), stream: false, format: 'json' }),
      signal: kontrola.signal,
    })
    if (odgovor.status !== 200) throw new Error(`Status ${odgovor.status}`)
    const telo: unknown = await odgovor.json()
    if (!jeObjekat(telo) || typeof telo.response !== 'string') throw new Error('Telo nema polje response')
    return proveriNameru(JSON.parse(telo.response), biljke)
  } finally {
    clearTimeout(odbrojavanje)
  }
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je jedino mesto u aplikaciji koje zove fetch: šalje poruku Ollami i vraća nameru. AI ga je
 * napisao u Zadatku 8, a u Zadatku 13 upit sadrži jezik interfejsa i nazive biljaka na oba jezika.
 * Treba da razumem proveriNameru: odgovor modela je nepoverljiv ulaz, pa se svaki nepoznat intent
 * ili id biljke odbacuje greškom, a pozivalac tada nastavlja sa pravilima. Postoji rok od 8 sekundi
 * preko AbortController-a. Pre odbrane treba da proverim kako se testira sa lažnim fetch-om.
 */

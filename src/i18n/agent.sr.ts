/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/48-zadatak13-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 13: svi tekstovi koje sudo piše
 *     (iz korak.ts i ChatService.ts) sabrani u rečnik; srpske rečenice su iste kao ranije. Engleski
 *     parnjak je agent.en.ts, istog tipa. Pregleda ga AI pregledač.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { mnozinaBiljakaAkuzativ } from '../services/mnozina.ts'

// Rečnik tekstova agenta (srpski). Tip AgentRecnik = typeof agentSr: engleski rečnik (agent.en.ts) mora imati iste ključeve.
// Tekstovi sa parametrima su funkcije. Nazive tipova, grupa i ranga cene uzima korak.ts iz glavnog rečnika (i18n/sr.ts).
export const agentSr = {
  pozdrav:
    'Zdravo, ja sam sudo. Mogu da pronađem biljku po nazivu, opisu, tipu, ciljnoj grupi, datumu proizvodnje, ceni ili recenzijama, i da vam je rezervišem. Šta želite?',

  // Brzi odgovori. Svaki mora da se prepozna u pravila.ts, na srpskom ili engleskom.
  brzi: {
    nadji: 'Nađi biljku',
    naruci: 'Naruči biljku',
    pomoc: 'Pomoć',
    jos: 'Još predloga',
    nazad: 'nazad',
    ispocetka: 'ispočetka',
    do1000: 'do 1000',
    zaPocetnike: 'za početnike',
    dostava: 'Dostava',
    licno: 'Lično',
    da: 'Da',
    ne: 'Ne',
  },
  // Pitanje „po čemu tražim”: po jedan brzi odgovor za svaki od sedam kriterijuma.
  brziKriterijumi: ['za početnike', 'sobna', 'do 1000', 'ocena bar 4', '2026', 'opis zalivanje', 'recenzija poklon', 'naziv lavanda'],

  // Blok o biljci.
  biljka: {
    tip: 'Tip',
    za: 'Za',
    proizvedeno: 'Proizvedeno',
    cena: (iznos: string, rang: string) => `Cena: ${iznos} (${rang} rang)`,
    ocena: 'Ocena',
    poslednjaRecenzija: 'Poslednja recenzija',
    navodnici: (tekst: string) => `„${tekst}”`,
  },

  // Pitanja po koracima.
  pitanje: {
    pocetak: 'Šta želite: da nađem biljku ili da vam je rezervišem?',
    pretragaSuzi: 'Možete da suzite pretragu (npr. „do 1000”) ili da izaberete biljku za rezervaciju.',
    pretragaPrazna: 'Navedite po čemu da tražim, npr. „do 1000” ili „za početnike”.',
    biljka: 'Koju biljku želite da rezervišete?',
    kolicina: (naziv?: string) => `Koliko komada${naziv ? ` biljke „${naziv}”` : ''} želite (1–99)?`,
    preuzimanje: 'Kako želite da preuzmete biljku: dostava ili lično?',
    potvrda: (sazetak: string) => `${sazetak} Potvrđujete li?`,
  },
  sazetak: {
    nepotpuna: 'Rezervacija nije potpuna.',
    dostava: 'dostava',
    licno: 'lično preuzimanje',
    rezervacija: (kolicina: number, naziv: string, nacin: string, ukupno: string) => `Rezervacija: ${kolicina} × ${naziv}, ${nacin}, ukupno ${ukupno}.`,
  },

  // Pretraga.
  kriterijum: {
    naziv: 'naziv',
    opis: 'opis',
    tip: 'tip',
    ciljnaGrupa: 'ciljna grupa',
    datum: 'datum proizvodnje',
    cena: 'cena',
    ocena: 'ocena',
    recenzija: 'recenzija',
  },
  filter: {
    naziv: (v: string) => `naziv ${v}`,
    opis: (v: string) => `opis ${v}`,
    tipovi: (v: string[]) => `tip ${v.join(' ili ')}`,
    ciljnaGrupa: (v: string) => `ciljna grupa ${v}`,
    cenaOd: (v: string) => `cena od ${v}`,
    cenaDo: (v: string) => `cena do ${v}`,
    minOcena: (v: number) => `ocena najmanje ${v}`,
    recenzija: (v: string) => `recenzija „${v}”`,
    godina: (v: string) => `godina ${v}`,
    datumOd: (v: string) => `proizvedeno od ${v}`,
    datumDo: (v: string) => `proizvedeno do ${v}`,
  },
  trazim: 'Tražim: ',
  prekidamITrazim: 'Prekidam rezervaciju i tražim: ',
  prekidam: 'Prekidam rezervaciju. ',
  uklonioKriterijum: ' Uklonio sam poslednji kriterijum.',
  nemaPogodaka: (oznaka: string) =>
    `Nema biljke koja ispunjava sve kriterijume. Najnoviji kriterijum je „${oznaka}”. Recite „nazad” da uklonim poslednji kriterijum.`,
  nasao: (n: number) => `Našao sam ${mnozinaBiljakaAkuzativ(n)}.`,
  prikazujem: (n: number) => `Prikazujem prve ${n}:`,
  poCemu:
    'Po čemu da tražim? Možete da navedete naziv, opis (npr. „opis zalivanje”), tip, ciljnu grupu, godinu proizvodnje, cenu, ocenu ili reč iz recenzije.',
  biljkeOd: (od: number, doo: number, ukupno: number) => `Biljke ${od}–${doo} od ${ukupno}:`,
  nemaVise: 'Nema više predloga. ',

  // Naručivanje.
  kolicinaKadNaruceno: 'Količinu biramo kad naručujete. ',
  kolicinaOpseg: 'Količina mora biti ceo broj od 1 do 99. ',
  preuzimanjeKadNaruceno: 'Preuzimanje biramo kad naručujete. ',
  nemaPotvrde: 'Nema ničega da se potvrdi. ',
  gostPrijava: 'Za rezervaciju morate da se prijavite. Posle prijave nastavljamo razgovor.',
  rezervisano: (kolicina: number, naziv: string) => `Rezervisano: ${kolicina} × ${naziv}. Stavka je u korpi sa statusom „rezervisano”.`,
  vecNaPocetku: 'Već ste na početku. ',

  // Ostalo.
  pomoc:
    'Mogu da tražim biljke po nazivu, opisu, tipu, ciljnoj grupi, datumu proizvodnje, ceni, oceni i recenzijama (npr. „sobna do 1000”). Mogu i da vodim rezervaciju: biljka, količina, preuzimanje, potvrda. Rečju „nazad” vraćate se korak unazad, a „ispočetka” počinje iznova. Panel otvarate i zatvarate dugmetom sudo ili prečicom Ctrl+K.',
  prijavljenKao: (ime: string) => `Prijavljeni ste kao ${ime}.`,
  prijavljen: 'Prijavljeni ste.',
  profilNapomena: ' Svoje podatke (ime, email, adresu, omiljene vrste) vidite i menjate na stranici Profil.',
  gost: 'Niste prijavljeni. Prijavite se ili se registrujte da biste rezervisali biljke i videli korpu.',
  pocinjemoIznova: 'Počinjemo ispočetka. ',
  uRedu: 'U redu. ',
  nisamRazumeo: 'Nisam razumeo. ',
  ollamaGreska: 'Ollama nije odgovorila ispravno; nastavljam sa ugrađenim pravilima.',
}

export type AgentRecnik = typeof agentSr

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su svi tekstovi koje sudo piše sabrani u jedan objekat, umesto da budu razbacani po korak.ts
 * i ChatService.ts. AI ih je premestio u Zadatku 13, a srpske rečenice su ostale iste kao ranije.
 * Treba da razumem da je tip AgentRecnik izveden sa typeof agentSr, pa je srpski rečnik izvor tipa,
 * i da su tekstovi sa parametrima funkcije. Brzi odgovori moraju da se prepoznaju u pravila.ts, što
 * treba da proverim posle svake izmene teksta.
 */

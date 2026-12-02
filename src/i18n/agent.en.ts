/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/48-zadatak13-izvrsilac.md, ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 13: engleski parnjak
 *     agent.sr.ts, istog tipa (AgentRecnik); pregleda ga AI pregledač. Drugi završni pregled: cena
 *     u odgovoru uzima ceo naziv ranga iz glavnog rečnika („mid range”).
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { AgentRecnik } from './agent.sr.ts'

// Engleski rečnik tekstova agenta. Isti ključevi kao agent.sr.ts (tip AgentRecnik).
export const agentEn: AgentRecnik = {
  pozdrav:
    'Hi, I am sudo. I can find a plant by name, description, type, target group, production date, price or reviews, and reserve it for you. What would you like?',

  brzi: {
    nadji: 'Find a plant',
    naruci: 'Order a plant',
    pomoc: 'Help',
    jos: 'More suggestions',
    nazad: 'back',
    ispocetka: 'start over',
    do1000: 'under 1000',
    zaPocetnike: 'for beginners',
    dostava: 'Delivery',
    licno: 'In person',
    da: 'Yes',
    ne: 'No',
  },
  brziKriterijumi: ['for beginners', 'indoor', 'under 1000', 'rating at least 4', '2026', 'description watering', 'review gift', 'name lavender'],

  biljka: {
    tip: 'Type',
    za: 'For',
    proizvedeno: 'Produced',
    cena: (iznos, rang) => `Price: ${iznos} (${rang})`,
    ocena: 'Rating',
    poslednjaRecenzija: 'Latest review',
    navodnici: (tekst) => `“${tekst}”`,
  },

  pitanje: {
    pocetak: 'What would you like: shall I find a plant or reserve one for you?',
    pretragaSuzi: 'You can narrow the search (e.g. “under 1000”) or pick a plant to reserve.',
    pretragaPrazna: 'Tell me what to search by, e.g. “under 1000” or “for beginners”.',
    biljka: 'Which plant would you like to reserve?',
    kolicina: (naziv) => `How many pieces${naziv ? ` of “${naziv}”` : ''} would you like (1–99)?`,
    preuzimanje: 'How would you like to receive the plant: delivery or in person?',
    potvrda: (sazetak) => `${sazetak} Do you confirm?`,
  },
  sazetak: {
    nepotpuna: 'The reservation is incomplete.',
    dostava: 'delivery',
    licno: 'in-person pickup',
    rezervacija: (kolicina, naziv, nacin, ukupno) => `Reservation: ${kolicina} × ${naziv}, ${nacin}, total ${ukupno}.`,
  },

  kriterijum: {
    naziv: 'name',
    opis: 'description',
    tip: 'type',
    ciljnaGrupa: 'target group',
    datum: 'production date',
    cena: 'price',
    ocena: 'rating',
    recenzija: 'review',
  },
  filter: {
    naziv: (v) => `name ${v}`,
    opis: (v) => `description ${v}`,
    tipovi: (v) => `type ${v.join(' or ')}`,
    ciljnaGrupa: (v) => `target group ${v}`,
    cenaOd: (v) => `price from ${v}`,
    cenaDo: (v) => `price up to ${v}`,
    minOcena: (v) => `rating at least ${v}`,
    recenzija: (v) => `review “${v}”`,
    godina: (v) => `year ${v}`,
    datumOd: (v) => `produced from ${v}`,
    datumDo: (v) => `produced until ${v}`,
  },
  trazim: 'Searching: ',
  prekidamITrazim: 'Cancelling the reservation and searching: ',
  prekidam: 'Cancelling the reservation. ',
  uklonioKriterijum: ' I removed the last criterion.',
  nemaPogodaka: (oznaka) =>
    `No plant meets all the criteria. The latest criterion is “${oznaka}”. Say “back” to remove the last criterion.`,
  nasao: (n) => `I found ${n} ${n === 1 ? 'plant' : 'plants'}.`,
  prikazujem: (n) => `Showing the first ${n}:`,
  poCemu:
    'What should I search by? You can give a name, a description (e.g. “description watering”), a type, a target group, a production year, a price, a rating or a word from the reviews.',
  biljkeOd: (od, doo, ukupno) => `Plants ${od}–${doo} of ${ukupno}:`,
  nemaVise: 'There are no more suggestions. ',

  kolicinaKadNaruceno: 'We choose the quantity when you order. ',
  kolicinaOpseg: 'The quantity must be a whole number from 1 to 99. ',
  preuzimanjeKadNaruceno: 'We choose the pickup when you order. ',
  nemaPotvrde: 'There is nothing to confirm. ',
  gostPrijava: 'You need to sign in to reserve. We will continue the conversation after you sign in.',
  rezervisano: (kolicina, naziv) => `Reserved: ${kolicina} × ${naziv}. The item is in the cart with the status “reserved”.`,
  vecNaPocetku: 'You are already at the start. ',

  pomoc:
    'I can search plants by name, description, type, target group, production date, price, rating and reviews (e.g. “indoor under 1000”). I can also guide you through a reservation: plant, quantity, pickup, confirmation. Say “back” to go one step back and “start over” to begin again. Open and close the panel with the sudo button or the Ctrl+K shortcut.',
  prijavljenKao: (ime) => `You are signed in as ${ime}.`,
  prijavljen: 'You are signed in.',
  profilNapomena: ' You can see and edit your details (name, email, address, favourite types) on the Profile page.',
  gost: 'You are not signed in. Sign in or register to reserve plants and see your cart.',
  pocinjemoIznova: 'Starting over. ',
  uRedu: 'OK. ',
  nisamRazumeo: 'I did not understand. ',
  ollamaGreska: 'Ollama did not respond properly; continuing with the built-in rules.',
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je engleski rečnik tekstova koje sudo piše, parnjak srpskom rečniku. AI ga je napravio u
 * Zadatku 13, a u drugom završnom pregledu cena u odgovoru počela je da uzima ceo naziv ranga iz
 * glavnog rečnika („mid range”). Treba da razumem zašto je tip AgentRecnik: TypeScript ne
 * dozvoljava da engleskom rečniku fali neki ključ iz srpskog. Tekstovi sa parametrima su funkcije.
 * Pre odbrane treba da probam agenta na engleskom i uporedim odgovore sa srpskim.
 */

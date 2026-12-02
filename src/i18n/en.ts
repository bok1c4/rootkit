/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/46-zadatak12-izvrsilac.md, ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 12 (srpska i engleska verzija):
 *     engleski prevod rečnika iz sr.ts; pregleda ga AI pregledač. Drugi završni pregled: engleske
 *     navodnike za recenziju u korpi; rang cene se svuda piše „low/mid/high range”.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Recnik } from './sr.ts'

// Engleski rečnik. Tip Recnik dolazi iz srpskog rečnika, pa TypeScript ne dozvoljava da neki ključ fali.
// Množina je engleska: 1 → jednina, ostalo → množina.
const kolicinski = (n: number, jedan: string, vise: string) => `${n} ${n === 1 ? jedan : vise}`

export const en: Recnik = {
  htmlLang: 'en',

  prekidac: {
    grupa: 'Jezik / Language',
    srNaziv: 'Srpski',
    enNaziv: 'English',
  },

  oznakeTipova: {
    sobna: 'indoor',
    tropsko: 'tropical',
    'malo svetla': 'low light',
    'retko zalivanje': 'rarely watered',
    'suv vazduh': 'dry air',
    baštenska: 'garden',
    sezonska: 'seasonal',
    'rezano cveće': 'cut flowers',
  },
  oznakeGrupa: {
    početnik: 'beginner',
    'soba bez sunca': 'sunless room',
    kancelarija: 'office',
    poklon: 'gift',
    iskusan: 'experienced',
  },
  statusi: {
    rezervisano: 'reserved',
    pristiglo: 'arrived',
    otkazano: 'cancelled',
  },
  rang: {
    niži: 'low range',
    srednji: 'mid range',
    viši: 'high range',
  },
  statusBroj: (status, n) => {
    if (status === 'rezervisano') return `${n} reserved`
    if (status === 'pristiglo') return `${n} arrived`
    return `${n} cancelled`
  },
  praznaKorpaOpis: 'empty cart',

  naslovi: {
    pocetna: 'Home',
    katalog: 'Catalogue',
    korpa: 'Cart',
    prijava: 'Sign in',
    registracija: 'Register',
    profil: 'Profile',
    biljkaNepronadjena: 'Plant not found',
  },

  zaglavlje: {
    brzaOznaka: 'Quick search by name',
    brzaMesto: 'Search plants by name…',
    navigacija: 'Main navigation',
    katalog: 'Catalogue',
    korpa: 'Cart',
    profil: 'Profile',
    prijava: 'Sign in',
    sudoNaslov: 'sudo, assistant',
    sudoNovaPoruka: 'sudo: new message',
    sudoCitac: (opis) => `, assistant — ${opis}`,
    stavki: (n) => kolicinski(n, 'reserved item', 'reserved items'),
  },

  indikator: {
    spreman: 'ready',
    razmislja: 'thinking',
    nova: 'new message',
    ollama: 'Ollama on',
  },

  podnozje: {
    tekst: 'Rootkit: a plant shop prototype',
    vrati: 'Reset demo data',
    naslov: 'Reset demo data?',
    pitanje: 'All changes will be deleted: the accounts, reservations and ratings you entered. The demo accounts come back with their reservations.',
    vraceno: 'Demo data has been restored. Nobody is signed in.',
  },

  potvrda: {
    potvrdi: 'Confirm',
    otkazi: 'Cancel',
  },

  obavestenja: {
    zatvori: 'Close notification',
    otvoriKorpu: 'Open cart',
    dodato: (naziv, d) =>
      d.povecava ? `Quantity increased: ${naziv} × ${d.ukupno} in the cart` : `Reserved: ${naziv} × ${d.ukupno}`,
    nijeDodata: (naziv, postojeca) =>
      `Reservation not added: you already have ${naziv} × ${postojeca}, and the total can be 99 at most.`,
    otkazano: (naziv) => `Cancelled: ${naziv}`,
    obrisano: (naziv) => `Removed from the cart: ${naziv}`,
    pristiglo: (naziv) => `Marked as arrived: ${naziv}`,
    izmenjeno: (naziv, kolicina) => `Updated: ${naziv} × ${kolicina}`,
    ocenaSacuvana: (naziv, ocena) => `Rating saved: ${naziv} · ${ocena} / 5`,
    prijavljeni: 'You are signed in.',
    odjavljeni: 'You are signed out.',
    profilSacuvan: 'Profile saved.',
    nalogNapravljen: (ime) => `Account created. Welcome, ${ime}.`,
  },

  greske: {
    imeObavezno: 'Enter your first name.',
    prezimeObavezno: 'Enter your last name.',
    adresaObavezna: 'Enter an address, for example "1 Main Street, Belgrade".',
    emailPrazan: 'Enter an email in the form name@domain.com.',
    emailOblik: 'The email is not valid. Enter it in the form name@domain.com.',
    telefonPrazan: 'Enter a phone number, for example 064 123 4567.',
    telefonOblik: 'The phone number needs at least 6 digits (spaces, +, / and - are allowed).',
    vrsteObavezne: 'Choose at least one favourite type.',
    korisnickoImePrazno: 'Enter a username.',
    korisnickoImeZauzeto: 'That username is taken. Choose another one.',
    lozinkaPrazna: 'Enter a password of at least 6 characters.',
    lozinkaKratka: 'The password is too short. Enter at least 6 characters.',
    korisnikNijePronadjen: 'User not found. Please sign in again.',
    korisnickoImeSeNeMenja: 'The username cannot be changed.',
    profilPrijava: 'Sign in to edit your profile.',
    kolicinaOpseg: 'Enter a whole number from 1 to 99.',
  },

  pocetna: {
    naslov: 'Rootkit: plants for your desk',
    uvod: 'Rootkit is a plant shop for people who sit at a computer: programmers, gamers and anyone whose desk or room does not get enough sun. Every plant is presented like a hardware component: with a model number, a spec table (light, watering, temperature, height) and a maintenance guide, so you choose by the conditions you really have.',
    pregledaj: 'Browse the catalogue',
    pitajSudo: 'Ask sudo',
    najbolje: 'Best rated plants',
  },

  katalog: {
    naslov: 'Catalogue',
    podnaslov: 'All the plants in the shop. Search by one criterion or by several at once.',
    rezultatiOznaka: 'Search results',
    aktivniFilteri: 'Active filters',
    ukloniFilter: (tekst) => `Remove filter: ${tekst}`,
    obrisiSve: 'Clear all',
    pronadjeno: (n) => `Found: ${kolicinski(n, 'plant', 'plants')}`,
    prazanNaslov: 'No plant matches all the given criteria',
    prazanSavet: (poslednja) =>
      `Try removing one of them${poslednja ? `, for example "${poslednja}",` : ''} or loosening it. You can also clear all filters.`,
    obrisiSveFiltere: 'Clear all filters',
  },

  filteri: {
    oznaka: 'Plant search',
    naslov: 'Search',
    naziv: 'Name',
    nazivHint: 'Part of a name, for example "sans".',
    opis: 'Description, planting and care',
    opisHint: 'A word from the description, planting guide or care guide, for example "pot".',
    tip: 'Type',
    tipHint: 'Choose one or more; a plant may have any of the chosen types.',
    grupa: 'Target group',
    sve: 'all',
    grupaHint: 'Who the plant is for, for example "beginner".',
    datum: 'Production date',
    od: 'From',
    do: 'To',
    datumHint: 'Plants produced in this period; a single limit is fine too.',
    cena: 'Price (RSD)',
    cenaHint: 'Price in dinars, for example from 500 to 2000.',
    recenzije: 'Reviews',
    minOcena: 'Minimum average rating',
    bilaKoja: 'any',
    iliVise: (n) => `${n} or more`,
    tekstRecenzije: 'Text in reviews',
    recHint: 'The plant\'s average rating and a word that some review contains, for example "gift".',
    primeni: 'Apply',
    primeniHint: 'Type, target group, date and rating apply as soon as you choose them; for text and price press "Apply" or Enter.',
    oznake: {
      naziv: 'Name',
      opis: 'Description',
      tip: 'Type',
      grupa: 'Target group',
      datumOd: 'Date from',
      datumDo: 'Date to',
      cenaOd: 'Price from',
      cenaDo: 'Price to',
      minOcena: 'Minimum rating',
      recenzija: 'In reviews',
    },
    opsegCene: (od, doo) =>
      `The price range is reversed: "from" (${od}) is higher than "to" (${doo}). Swap the two values or fix one of them.`,
    opsegDatuma: (od, doo) =>
      `The date range is reversed: "from" (${od}) is after "to" (${doo}). Swap the two dates or fix one of them.`,
  },

  ocena: {
    nema: 'no ratings yet',
    vasaOcena: 'Your rating',
    od5: ' out of 5',
    prosek: (v) => `${v.toFixed(1)} / 5`,
    broj: (n) => `(${kolicinski(n, 'rating', 'ratings')})`,
  },

  kartica: {
    model: 'MODEL',
    rang: 'rank',
    rezervisi: 'Reserve',
    detalji: 'Details',
  },

  biljka: {
    nepronadjenaTekst: (id) => `There is no plant with the id "${id}" in the catalogue.`,
    nazadNaKatalog: 'Back to the catalogue',
    putanja: 'Breadcrumb',
    katalog: 'Catalogue',
    crtez: (naziv) => `Drawing of the plant: ${naziv}`,
    model: 'MODEL',
    proizvedeno: 'PRODUCED',
    tip: 'Type:',
    ciljnaGrupa: 'Target group:',
    rangCene: 'price rank',
    rezervisi: 'Reserve',
    pitajSudo: 'Ask sudo',
    specifikacija: 'Specification',
    svetlo: 'Light',
    zalivanje: 'Watering',
    temperatura: 'Temperature',
    visina: 'Height',
    datumProizvodnje: 'Production date',
    uputstvo: 'Maintenance guide',
    sadnja: 'Planting.',
    nega: 'Care.',
    recenzijeKupaca: 'Customer reviews',
    nemaRecenzija: 'This plant has no reviews yet.',
    tekstSvetla: {
      1: 'almost no light (a windowless room, artificial light)',
      2: 'low light (away from the window or a shady corner)',
      3: 'moderate light (near a window, no direct sun)',
      4: 'plenty of light (a bright window, a few hours of sun)',
      5: 'lots of direct sun (a south-facing window or open space)',
    },
    tekstVode: {
      1: 'every 2–3 weeks',
      2: 'once every two weeks',
      3: 'once a week',
      4: 'twice a week',
      5: 'every day',
    },
    merac: (naziv, nivo, tekst) => `${naziv}: ${nivo} out of 5 — ${tekst}`,
  },

  korpa: {
    naslovStranice: 'Cart',
    naslov: 'Reservation cart',
    praznaNaslov: 'Your cart is empty.',
    praznaTekst: 'You have not reserved any plant yet.',
    praznaLink: 'Browse the catalogue',
    praznaKraj: ' and reserve your first plant.',
    grupe: {
      rezervisano: 'Reserved',
      pristiglo: 'Arrived',
      otkazano: 'Cancelled',
    },
    praznaGrupa: {
      rezervisano: 'No reserved items.',
      pristiglo: 'No arrived items.',
      otkazano: 'No cancelled items.',
    },
    ukupno: 'Total for reserved items',
    ukupnoHint: 'Only reserved items count towards the total; arrived and cancelled items are not included.',
  },

  stavka: {
    navodnici: (tekst) => `“${tekst}”`,
    sadnja: 'Planting.',
    nega: 'Care.',
    prikaziSve: 'Show all',
    prikaziManje: 'Show less',
    tip: 'Type',
    ciljnaGrupa: 'Target group',
    datum: 'Production date',
    cena: 'Price',
    kolicina: 'Quantity',
    iznos: 'Item total',
    preuzimanje: 'Pickup',
    dostavaNa: (adresa) => `Delivery to: ${adresa}`,
    licnoU: 'Pickup in the shop',
    napomena: 'Note',
    nema: 'none',
    vasaOcena: 'Your rating',
    josNiste: 'not rated yet',
    oceni: 'Rate',
    mogucaKad: 'possible once the plant arrives',
    izmeni: 'Edit',
    otkazi: 'Cancel',
    demoNaslov: 'For demonstration only',
    demoTekst: 'The prototype has no real delivery; this simulates that the plant has arrived, so you can rate or delete it.',
    demoDugme: 'demo: mark as arrived',
    obrisi: 'Delete',
    otkazivanjeNaslov: 'Cancel reservation',
    otkazivanjePitanje: (naziv, kolicina) =>
      `Cancel the reservation: ${naziv} × ${kolicina}? The item becomes "cancelled" and does not count towards the total.`,
    otkazivanjePotvrda: 'Cancel reservation',
    otkazivanjeZadrzi: 'Keep it',
    brisanjeNaslov: 'Delete item',
    brisanjePitanje: (naziv, kolicina) =>
      `Remove from the cart: ${naziv} × ${kolicina}? You can undo it afterwards.`,
    brisanjePotvrda: 'Delete',
    brisanjeOdustani: 'Never mind',
    ponisti: 'Undo',
  },

  preuzimanje: {
    naslov: 'Pickup',
    dostava: 'Delivery',
    licno: 'Pickup in the shop',
    licnoObjasnjenje: 'You pick the plant up in person at the shop.',
    adresaZaDostavu: (adresa) => `Delivery address (from your profile): ${adresa}`,
    adresaPosleprijave: 'The delivery address is taken from your profile after you sign in.',
  },

  dijalozi: {
    kolicina: 'Quantity',
    napomena: 'Note (optional)',
    odustani: 'Cancel',
    rezervacijaNaslov: (naziv) => `Reservation: ${naziv}`,
    rezervisi: 'Reserve',
    zbirGreska: (postojeca, najvise) =>
      `You already have ${postojeca} in the cart; the total can be 99 at most. Enter ${najvise} at most.`,
    vecUKorpi: (postojeca) =>
      `This plant is already in the cart (× ${postojeca}). The quantity will increase; the pickup method and note stay as in the cart, which is why they are disabled here. You can change them by editing the item in the cart.`,
    izmenaNaslov: (naziv) => `Edit reservation: ${naziv}`,
    sacuvajIzmene: 'Save changes',
    ocenaNaslov: (naziv) => `Rating: ${naziv}`,
    komentar: 'Comment (optional)',
    ocenaHint: 'Choose a rating from 1 to 5 to be able to save it.',
    sacuvajOcenu: 'Save rating',
  },

  prijava: {
    naslov: 'Sign in',
    objasnjenja: {
      rezervacija: 'Sign in to complete your reservation.',
      korpa: 'Sign in to see your cart.',
      profil: 'Sign in to see your profile.',
    },
    demoNaslov: 'Demo accounts',
    popuni: 'Fill in',
    popuniNalog: (korisnickoIme) => `Fill in account ${korisnickoIme}`,
    pogresno: 'Wrong username or password',
    korisnickoIme: 'Username',
    lozinka: 'Password',
    unesiteIme: 'Enter a username.',
    unesiteLozinku: 'Enter a password.',
    prijaviSe: 'Sign in',
    nemateNalog: 'No account yet?',
    registrujteSe: 'Register',
  },

  registracija: {
    naslov: 'Register',
    objasnjenja: {
      rezervacija: 'Register to complete your reservation.',
      korpa: 'Register to see your cart.',
      profil: 'Register to see your profile.',
    },
    saPoljaObavezna: 'All fields are required.',
    dugme: 'Register',
    imateNalog: 'Already have an account?',
    prijaviteSe: 'Sign in',
  },

  profil: {
    naslov: 'Profile',
    ime: 'First name',
    prezime: 'Last name',
    email: 'Email',
    telefon: 'Phone',
    adresa: 'Address',
    omiljeneVrste: 'Favourite types',
    korisnickoIme: 'Username',
    lozinka: 'Password',
    izmeni: 'Edit',
    odjaviSe: 'Sign out',
    sacuvaj: 'Save',
    korisnickoImeSamoCitanje: 'Username (cannot be changed)',
    odustani: 'Cancel',
  },

  agent: {
    oznaka: 'sudo, assistant',
    podesavanja: 'Settings',
    zatvori: 'Close sudo',
    poruka: 'Message for sudo',
    posalji: 'Send',
    razmislja: 'sudo is thinking…',
    citac: { korisnik: 'You: ', sudo: 'sudo: ', sistem: 'System: ' },
    otvoriBiljku: 'open plant',
    otvoriKorpu: 'Open cart',
    prijaviSe: 'Sign in',
    praznUnos: '(empty input)',
    greska: 'Something went wrong. Please try again.',
    nastavljam: 'You are signed in. Continuing from the confirmation.',
    narudzbaNijePrijavljen: 'Reservation not added: you are not signed in.',
    narudzbaUspela: (tekst) => `${tekst}. The item is in the cart with the status "reserved".`,
    podesavanjaOznaka: 'Agent settings',
    koristiOllamu: 'Use Ollama',
    ollamaObjasnjenje: 'When on, messages that sudo cannot understand with its rules are sent to the server below.',
    ollamaBezModela: ' The switch is off until you enter a model.',
    adresaServera: 'Server address',
    model: 'Model',
  },
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je engleski rečnik interfejsa, prevod rečnika iz sr.ts. AI ga je preveo u Zadatku 12, a u
 * drugom završnom pregledu ispravljeni su navodnici za recenziju u korpi i rang cene se svuda piše
 * „low/mid/high range”. Treba da razumem da je ovaj objekat tipiziran kao Recnik iz srpskog
 * rečnika, pa prevod ne može da izostavi ključ, i zašto je množina ručna funkcija kolicinski. Pre
 * odbrane treba da pređem ekrane na engleskom i potražim tekst koji je ostao na srpskom.
 */

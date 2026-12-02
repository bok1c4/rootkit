/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/46-zadatak12-izvrsilac.md, ai-log/48-zadatak13-izvrsilac.md,
 *     ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 12 (srpska i engleska verzija):
 *     srpski tekstovi interfejsa iz komponenti i pogleda sabrani u jedan rečnik; pregleda ga AI
 *     pregledač. Zadatak 13, sitne ispravke Zadatka 12: mnozina.ts premešten u src/services; jezik
 *     dokumenta je sr-Latn; temperatura i visina tri biljke su neutralne za jezik;
 *     TEKST_SVETLA/TEKST_VODE uklonjeni iz PlantService. Drugi završni pregled: navodnici oko
 *     recenzije u korpi iz rečnika; podnožje: „Vraćaju se demo nalozi”.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { mnozinaBiljaka, mnozinaOcena, mnozinaStavki, oblik } from '../services/mnozina.ts'
import type { Nivo, Status } from '../models/modeli.ts'

// Rečnik srpskog jezika. Tip Recnik = typeof sr: engleski rečnik (en.ts) mora imati tačno iste ključeve.
// Tekstovi sa brojem ili parametrom su funkcije. Ključevi tipova, ciljnih grupa i statusa u podacima ostaju srpski;
// ovde se samo prevode za prikaz.
export const sr = {
  htmlLang: 'sr-Latn',

  prekidac: {
    grupa: 'Jezik / Language',
    srNaziv: 'Srpski',
    enNaziv: 'English',
  },

  // Ključevi iz podataka → tekst za prikaz.
  oznakeTipova: {
    sobna: 'sobna',
    tropsko: 'tropsko',
    'malo svetla': 'malo svetla',
    'retko zalivanje': 'retko zalivanje',
    'suv vazduh': 'suv vazduh',
    baštenska: 'baštenska',
    sezonska: 'sezonska',
    'rezano cveće': 'rezano cveće',
  } as Record<string, string>,
  oznakeGrupa: {
    početnik: 'početnik',
    'soba bez sunca': 'soba bez sunca',
    kancelarija: 'kancelarija',
    poklon: 'poklon',
    iskusan: 'iskusan',
  } as Record<string, string>,
  statusi: {
    rezervisano: 'rezervisano',
    pristiglo: 'pristiglo',
    otkazano: 'otkazano',
  } as Record<Status, string>,
  rang: {
    niži: 'niži',
    srednji: 'srednji',
    viši: 'viši',
  } as Record<string, string>,
  // Status uz broj: „1 rezervisana”, „2 pristigle”, „5 pristiglih” (opis korpe na stranici prijave).
  statusBroj: (status: Status, n: number): string => {
    if (status === 'rezervisano') return `${n} ${oblik(n, 'rezervisana', 'rezervisane', 'rezervisanih')}`
    if (status === 'pristiglo') return `${n} ${oblik(n, 'pristigla', 'pristigle', 'pristiglih')}`
    return `${n} ${oblik(n, 'otkazana', 'otkazane', 'otkazanih')}`
  },
  praznaKorpaOpis: 'prazna korpa',

  naslovi: {
    pocetna: 'Početna',
    katalog: 'Katalog',
    korpa: 'Korpa',
    prijava: 'Prijava',
    registracija: 'Registracija',
    profil: 'Profil',
    biljkaNepronadjena: 'Biljka nije pronađena',
  },

  zaglavlje: {
    brzaOznaka: 'Brza pretraga po nazivu',
    brzaMesto: 'Pretraži biljke po nazivu…',
    navigacija: 'Glavna navigacija',
    katalog: 'Katalog',
    korpa: 'Korpa',
    profil: 'Profil',
    prijava: 'Prijava',
    sudoNaslov: 'sudo, asistent',
    sudoNovaPoruka: 'sudo: nova poruka',
    sudoCitac: (opis: string) => `, asistent — ${opis}`,
    stavki: (n: number) => mnozinaStavki(n),
  },

  indikator: {
    spreman: 'spreman',
    razmislja: 'razmišlja',
    nova: 'nova poruka',
    ollama: 'Ollama uključena',
  },

  podnozje: {
    tekst: 'Rootkit: prototip prodavnice biljaka',
    vrati: 'Vrati demo podatke',
    naslov: 'Vratiti demo podatke?',
    pitanje: 'Sve promene biće obrisane: nalozi, rezervacije i ocene koje ste uneli. Vraćaju se demo nalozi sa svojim rezervacijama.',
    vraceno: 'Demo podaci su vraćeni. Niko nije prijavljen.',
  },

  potvrda: {
    potvrdi: 'Potvrdi',
    otkazi: 'Otkaži',
  },

  obavestenja: {
    zatvori: 'Zatvori obaveštenje',
    otvoriKorpu: 'Otvori korpu',
    dodato: (naziv: string, d: { povecava: boolean; ukupno: number }) =>
      d.povecava ? `Količina povećana: ${naziv} × ${d.ukupno} u korpi` : `Rezervisano: ${naziv} × ${d.ukupno}`,
    nijeDodata: (naziv: string, postojeca: number) =>
      `Rezervacija nije dodata: ${naziv} već imate × ${postojeca}, a ukupno može najviše 99.`,
    otkazano: (naziv: string) => `Otkazano: ${naziv}`,
    obrisano: (naziv: string) => `Obrisano iz korpe: ${naziv}`,
    pristiglo: (naziv: string) => `Označeno kao pristiglo: ${naziv}`,
    izmenjeno: (naziv: string, kolicina: number) => `Izmenjeno: ${naziv} × ${kolicina}`,
    ocenaSacuvana: (naziv: string, ocena: number) => `Ocena sačuvana: ${naziv} · ${ocena} / 5`,
    prijavljeni: 'Prijavljeni ste.',
    odjavljeni: 'Odjavljeni ste.',
    profilSacuvan: 'Profil je sačuvan.',
    nalogNapravljen: (ime: string) => `Nalog je napravljen. Dobrodošli, ${ime}.`,
  },

  // Ključ greške iz servisa → rečenica.
  greske: {
    imeObavezno: 'Unesite ime.',
    prezimeObavezno: 'Unesite prezime.',
    adresaObavezna: 'Unesite adresu, na primer „Ulica 1, Beograd”.',
    emailPrazan: 'Unesite email u obliku ime@domen.rs.',
    emailOblik: 'Email nije ispravan. Unesite ga u obliku ime@domen.rs.',
    telefonPrazan: 'Unesite telefon, na primer 064 123 4567.',
    telefonOblik: 'Telefon mora imati najmanje 6 cifara (dozvoljeni su razmaci, +, / i -).',
    vrsteObavezne: 'Izaberite bar jednu omiljenu vrstu.',
    korisnickoImePrazno: 'Unesite korisničko ime.',
    korisnickoImeZauzeto: 'To korisničko ime je zauzeto. Izaberite drugo.',
    lozinkaPrazna: 'Unesite lozinku od najmanje 6 znakova.',
    lozinkaKratka: 'Lozinka je prekratka. Unesite najmanje 6 znakova.',
    korisnikNijePronadjen: 'Korisnik nije pronađen. Prijavite se ponovo.',
    korisnickoImeSeNeMenja: 'Korisničko ime se ne može menjati.',
    profilPrijava: 'Prijavite se da biste menjali profil.',
    kolicinaOpseg: 'Unesite ceo broj od 1 do 99.',
  },

  pocetna: {
    naslov: 'Rootkit: biljke za tvoj sto',
    uvod: 'Rootkit je prodavnica biljaka za ljude koji sede za računarom: programere, gejmere i sve čiji je sto i soba bez dovoljno sunca. Svaka biljka je predstavljena kao hardverska komponenta: sa šifrom modela, tabelom specifikacije (svetlo, zalivanje, temperatura, visina) i uputstvom za održavanje, pa biraš prema uslovima koje zaista imaš.',
    pregledaj: 'Pregledaj katalog',
    pitajSudo: 'Pitaj sudo',
    najbolje: 'Najbolje ocenjene biljke',
  },

  katalog: {
    naslov: 'Katalog',
    podnaslov: 'Sve biljke prodavnice. Pretražujte po jednom ili po više kriterijuma odjednom.',
    rezultatiOznaka: 'Rezultati pretrage',
    aktivniFilteri: 'Aktivni filteri',
    ukloniFilter: (tekst: string) => `Ukloni filter: ${tekst}`,
    obrisiSve: 'Obriši sve',
    pronadjeno: (n: number) => `Pronađeno: ${mnozinaBiljaka(n)}`,
    prazanNaslov: 'Nijedna biljka ne zadovoljava sve zadate kriterijume',
    prazanSavet: (poslednja: string | undefined) =>
      `Pokušajte da uklonite jedan od njih${poslednja ? `, na primer „${poslednja}”,` : ''} ili da ga ublažite. Možete i da obrišete sve filtere.`,
    obrisiSveFiltere: 'Obriši sve filtere',
  },

  filteri: {
    oznaka: 'Pretraga biljaka',
    naslov: 'Pretraga',
    naziv: 'Naziv',
    nazivHint: 'Deo naziva, na primer „sans”.',
    opis: 'Opis, sadnja i nega',
    opisHint: 'Reč iz opisa, uputstva za sadnju ili nege, na primer „saksija”.',
    tip: 'Tip',
    tipHint: 'Izaberite jedan ili više; biljka sme da ima bilo koji od izabranih.',
    grupa: 'Ciljna grupa',
    sve: 'sve',
    grupaHint: 'Za koga je biljka, na primer „početnik”.',
    datum: 'Datum proizvodnje',
    od: 'Od',
    do: 'Do',
    datumHint: 'Biljke proizvedene u ovom razdoblju; može i samo jedna granica.',
    cena: 'Cena (RSD)',
    cenaHint: 'Cena u dinarima, na primer od 500 do 2000.',
    recenzije: 'Recenzije',
    minOcena: 'Najmanja prosečna ocena',
    bilaKoja: 'bilo koja',
    iliVise: (n: number) => `${n} ili više`,
    tekstRecenzije: 'Tekst u recenzijama',
    recHint: 'Prosečna ocena biljke i reč koju neka recenzija sadrži, na primer „poklon”.',
    primeni: 'Primeni',
    primeniHint: 'Tip, ciljna grupa, datum i ocena se primenjuju čim ih izaberete; za tekst i cenu pritisnite „Primeni” ili Enter.',
    // oznake aktivnih filtera
    oznake: {
      naziv: 'Naziv',
      opis: 'Opis',
      tip: 'Tip',
      grupa: 'Ciljna grupa',
      datumOd: 'Datum od',
      datumDo: 'Datum do',
      cenaOd: 'Cena od',
      cenaDo: 'Cena do',
      minOcena: 'Najmanja ocena',
      recenzija: 'U recenzijama',
    },
    opsegCene: (od: string, doo: string) =>
      `Opseg cene je obrnut: „od” (${od}) je veće od „do” (${doo}). Zamenite te dve vrednosti ili ispravite jednu od njih.`,
    opsegDatuma: (od: string, doo: string) =>
      `Opseg datuma je obrnut: „od” (${od}) je posle „do” (${doo}). Zamenite ta dva datuma ili ispravite jedan od njih.`,
  },

  ocena: {
    nema: 'još nema ocena',
    vasaOcena: 'Vaša ocena',
    od5: ' od 5',
    prosek: (v: number) => `${v.toFixed(1).replace('.', ',')} / 5`,
    broj: (n: number) => `(${n} ${mnozinaOcena(n)})`,
  },

  kartica: {
    model: 'MODEL',
    rang: 'rang',
    rezervisi: 'Rezerviši',
    detalji: 'Detalji',
  },

  biljka: {
    nepronadjenaTekst: (id: string | undefined) => `Biljka sa oznakom „${id}” ne postoji u katalogu.`,
    nazadNaKatalog: 'Nazad na katalog',
    putanja: 'Putanja',
    katalog: 'Katalog',
    crtez: (naziv: string) => `Crtež biljke: ${naziv}`,
    model: 'MODEL',
    proizvedeno: 'PROIZVEDENO',
    tip: 'Tip:',
    ciljnaGrupa: 'Ciljna grupa:',
    rangCene: 'rang cene',
    rezervisi: 'Rezerviši',
    pitajSudo: 'Pitaj sudo',
    specifikacija: 'Specifikacija',
    svetlo: 'Svetlo',
    zalivanje: 'Zalivanje',
    temperatura: 'Temperatura',
    visina: 'Visina',
    datumProizvodnje: 'Datum proizvodnje',
    uputstvo: 'Uputstvo za održavanje',
    sadnja: 'Sadnja.',
    nega: 'Nega.',
    recenzijeKupaca: 'Recenzije kupaca',
    nemaRecenzija: 'Ova biljka još nema recenzija.',
    tekstSvetla: {
      1: 'skoro bez svetla (soba bez prozora, uz veštačko svetlo)',
      2: 'malo svetla (dalje od prozora ili senovit ugao)',
      3: 'umereno svetlo (blizu prozora, bez direktnog sunca)',
      4: 'dosta svetla (svetao prozor, nekoliko sati sunca)',
      5: 'puno direktnog sunca (južni prozor ili otvoren prostor)',
    } as Record<Nivo, string>,
    tekstVode: {
      1: 'na 2–3 nedelje',
      2: 'jednom u dve nedelje',
      3: 'jednom nedeljno',
      4: 'dvaput nedeljno',
      5: 'svaki dan',
    } as Record<Nivo, string>,
    merac: (naziv: string, nivo: number, tekst: string) => `${naziv}: ${nivo} od 5 — ${tekst}`,
  },

  korpa: {
    naslovStranice: 'Korpa',
    naslov: 'Korpa rezervacija',
    praznaNaslov: 'Korpa je prazna.',
    praznaTekst: 'Još niste rezervisali nijednu biljku.',
    praznaLink: 'Pogledajte katalog',
    praznaKraj: ' i rezervišite prvu biljku.',
    grupe: {
      rezervisano: 'Rezervisano',
      pristiglo: 'Pristiglo',
      otkazano: 'Otkazano',
    } as Record<Status, string>,
    praznaGrupa: {
      rezervisano: 'Nema rezervisanih stavki.',
      pristiglo: 'Nema pristiglih stavki.',
      otkazano: 'Nema otkazanih stavki.',
    } as Record<Status, string>,
    ukupno: 'Ukupno za rezervisano',
    ukupnoHint: 'U zbir ulaze samo rezervisane stavke; pristigle i otkazane stavke se ne računaju.',
  },

  stavka: {
    navodnici: (tekst: string) => `„${tekst}”`,
    sadnja: 'Sadnja.',
    nega: 'Nega.',
    prikaziSve: 'Prikaži sve',
    prikaziManje: 'Prikaži manje',
    tip: 'Tip',
    ciljnaGrupa: 'Ciljna grupa',
    datum: 'Datum proizvodnje',
    cena: 'Cena',
    kolicina: 'Količina',
    iznos: 'Iznos stavke',
    preuzimanje: 'Preuzimanje',
    dostavaNa: (adresa: string) => `Dostava na adresu: ${adresa}`,
    licnoU: 'Lično preuzimanje u prodavnici',
    napomena: 'Napomena',
    nema: 'nema',
    vasaOcena: 'Vaša ocena',
    josNiste: 'još niste ocenili',
    oceni: 'Oceni',
    mogucaKad: 'moguća kad biljka stigne',
    izmeni: 'Izmeni',
    otkazi: 'Otkaži',
    demoNaslov: 'Samo za demonstraciju',
    demoTekst: 'Prototip nema pravu dostavu; ovim simulirate da je biljka stigla, da biste mogli da je ocenite ili obrišete.',
    demoDugme: 'demo: označi kao pristiglo',
    obrisi: 'Obriši',
    otkazivanjeNaslov: 'Otkazivanje rezervacije',
    otkazivanjePitanje: (naziv: string, kolicina: number) =>
      `Da li da otkažem rezervaciju: ${naziv} × ${kolicina}? Stavka prelazi u „otkazano” i ne ulazi u zbir.`,
    otkazivanjePotvrda: 'Otkaži rezervaciju',
    otkazivanjeZadrzi: 'Zadrži',
    brisanjeNaslov: 'Brisanje stavke',
    brisanjePitanje: (naziv: string, kolicina: number) =>
      `Da li da obrišem iz korpe: ${naziv} × ${kolicina}? Posle brisanja možete da poništite.`,
    brisanjePotvrda: 'Obriši',
    brisanjeOdustani: 'Odustani',
    ponisti: 'Poništi',
  },

  preuzimanje: {
    naslov: 'Preuzimanje',
    dostava: 'Dostava',
    licno: 'Lično preuzimanje',
    licnoObjasnjenje: 'Biljku preuzimate lično u prodavnici.',
    adresaZaDostavu: (adresa: string) => `Adresa za dostavu (iz profila): ${adresa}`,
    adresaPosleprijave: 'Adresa za dostavu se uzima iz profila posle prijave.',
  },

  dijalozi: {
    kolicina: 'Količina',
    napomena: 'Napomena (nije obavezna)',
    odustani: 'Odustani',
    rezervacijaNaslov: (naziv: string) => `Rezervacija: ${naziv}`,
    rezervisi: 'Rezerviši',
    zbirGreska: (postojeca: number, najvise: number) =>
      `U korpi već imate ${postojeca}; ukupno može najviše 99. Unesite najviše ${najvise}.`,
    vecUKorpi: (postojeca: number) =>
      `Ova biljka je već u korpi (× ${postojeca}). Količina će se povećati; način preuzimanja i napomena ostaju kao u korpi, zato su ovde isključeni. Možete ih promeniti izmenom stavke u korpi.`,
    izmenaNaslov: (naziv: string) => `Izmena rezervacije: ${naziv}`,
    sacuvajIzmene: 'Sačuvaj izmene',
    ocenaNaslov: (naziv: string) => `Ocena: ${naziv}`,
    komentar: 'Komentar (nije obavezan)',
    ocenaHint: 'Izaberite ocenu od 1 do 5 da biste mogli da je sačuvate.',
    sacuvajOcenu: 'Sačuvaj ocenu',
  },

  prijava: {
    naslov: 'Prijava',
    objasnjenja: {
      rezervacija: 'Prijavite se da dovršite rezervaciju.',
      korpa: 'Prijavite se da vidite korpu.',
      profil: 'Prijavite se da vidite profil.',
    },
    demoNaslov: 'Demo nalozi',
    popuni: 'Popuni',
    popuniNalog: (korisnickoIme: string) => `Popuni nalog ${korisnickoIme}`,
    pogresno: 'Pogrešno korisničko ime ili lozinka',
    korisnickoIme: 'Korisničko ime',
    lozinka: 'Lozinka',
    unesiteIme: 'Unesite korisničko ime.',
    unesiteLozinku: 'Unesite lozinku.',
    prijaviSe: 'Prijavi se',
    nemateNalog: 'Nemate nalog?',
    registrujteSe: 'Registrujte se',
  },

  registracija: {
    naslov: 'Registracija',
    objasnjenja: {
      rezervacija: 'Registrujte se da dovršite rezervaciju.',
      korpa: 'Registrujte se da vidite korpu.',
      profil: 'Registrujte se da vidite profil.',
    },
    saPoljaObavezna: 'Sva polja su obavezna.',
    dugme: 'Registruj se',
    imateNalog: 'Već imate nalog?',
    prijaviteSe: 'Prijavite se',
  },

  profil: {
    naslov: 'Profil',
    ime: 'Ime',
    prezime: 'Prezime',
    email: 'Email',
    telefon: 'Telefon',
    adresa: 'Adresa',
    omiljeneVrste: 'Omiljene vrste',
    korisnickoIme: 'Korisničko ime',
    lozinka: 'Lozinka',
    izmeni: 'Izmeni',
    odjaviSe: 'Odjavi se',
    sacuvaj: 'Sačuvaj',
    korisnickoImeSamoCitanje: 'Korisničko ime (ne može se menjati)',
    odustani: 'Odustani',
  },

  agent: {
    oznaka: 'sudo, asistent',
    podesavanja: 'Podešavanja',
    zatvori: 'Zatvori sudo',
    poruka: 'Poruka za sudo',
    posalji: 'Pošalji',
    razmislja: 'sudo razmišlja…',
    citac: { korisnik: 'Vi: ', sudo: 'sudo: ', sistem: 'Sistem: ' },
    otvoriBiljku: 'otvori biljku',
    otvoriKorpu: 'Otvori korpu',
    prijaviSe: 'Prijavi se',
    praznUnos: '(prazan unos)',
    greska: 'Došlo je do greške. Pokušajte ponovo.',
    nastavljam: 'Prijavljeni ste. Nastavljam od potvrde.',
    narudzbaNijePrijavljen: 'Rezervacija nije dodata: niste prijavljeni.',
    narudzbaUspela: (tekst: string) => `${tekst}. Stavka je u korpi sa statusom „rezervisano”.`,
    podesavanjaOznaka: 'Podešavanja agenta',
    koristiOllamu: 'Koristi Ollamu',
    ollamaObjasnjenje: 'Kad je uključeno, poruke koje sudo ne razume pravilima šalju se na server ispod.',
    ollamaBezModela: ' Prekidač je isključen dok ne upišete model.',
    adresaServera: 'Adresa servera',
    model: 'Model',
  },
}

export type Recnik = typeof sr

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je srpski rečnik celog interfejsa: naslovi, oznake, poruke grešaka i obaveštenja, sabrani u
 * jedan objekat iz komponenti i pogleda. AI ga je napravio u Zadatku 12, a kasnije ispravljeno je
 * da navodnici oko recenzije u korpi dolaze iz rečnika. Treba da razumem da je Recnik tip izveden
 * iz ovog objekta (typeof sr), pa je on izvor ključeva za engleski. Pre odbrane treba da probam da
 * dodam jedan novi tekst u oba rečnika i vidim šta kompajler traži.
 */

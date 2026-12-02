# Spisak refleksija — podsetnik za autora

Ovaj spisak je samo podsetnik. **Ne predaje se**, ostaje na grani `razvoj`. Ne sadrži nijednu refleksiju; pisanje je tvoj posao.

## 1. Šta sporazum traži

- Na kraju **svakog fajla sa kodom** stoji prazan komentar `REFLEKSIJA (autor, 50–100 reči):`. Autor (ti) u njega upisuje **50–100 reči** sopstvenim tekstom.
- Prazan komentar se zamenjuje tekstom **unutar istog komentara** (`/* REFLEKSIJA (autor, 50–100 reči): ... */`, u HTML-u `<!-- ... -->`). Ne brišeš ga i ne pomeraš blok `AI USE DISCLOSURE` sa vrha.
- Pored toga, u `AI-KORISCENJE.md` §5 ide jedna zajednička refleksija od **100–200 reči**.
- Preporuka: pitaj profesora da li je dovoljna jedna refleksija po celini (npr. po oblasti iz spiska ispod) umesto po jedna za svaki od 92 fajla. Sporazum je nacrt v1.0, pa tumačenje treba potvrditi.

## 2. Kako može da izgleda (struktura, ne tekst)

Refleksija odgovara na četiri pitanja:

1. **Šta ovaj fajl radi u aplikaciji?** Jedna rečenica. Činjenice: `ODBRANA.md` (§1 povezuje svaku stavku zadatka sa fajlom i funkcijom) i kolona „Šta radi” ispod.
2. **Šta je napisao AI, a šta je promenjeno posle pregleda?** Činjenice: stavke (3) i (4) u bloku `AI USE DISCLOSURE` na vrhu samog fajla; kolona „Iz pregleda” ispod je njihov sažetak.
3. **Šta sam razumeo ili naučio čitajući/menjajući ovaj fajl?** Lično. Npr. neki koncept: čista funkcija, `useReducer`, kontekst, `<dialog>`, pristupačnost, testovi sa `toBe`, prepoznavanje namera.
4. **Šta bih uradio drugačije ili šta mi nije jasno?** Lično. Šta ćeš ponovo da pročitaš pre odbrane.

Oblik sa praznim mestima:

```
/* REFLEKSIJA (autor, 50–100 reči):
   [Šta fajl radi — 1 rečenica.] [Šta je AI napravio i šta je ispravljeno — 1–2 rečenice.]
   [Šta sam naučio — 1–2 rečenice.] [Šta bih drugačije / šta proveravam pre odbrane — 1 rečenica.] */
```

**Dobro:**
- konkretno: pominje bar jednu stvar iz tog fajla (funkciju, pravilo, grešku koju je pregled našao);
- sopstvenim rečima, onako kako bi to objasnio na odbrani;
- priznaje šta ti nije jasno ili šta bi menjao.

**Loše:**
- opšte fraze koje bi važile za svaki fajl („AI mi je pomogao da brže radim”);
- prepisane stavke (3)/(4) iz bloka na vrhu;
- tekst koji je napisao AI.

## 3. Spisak fajlova

Izvor: `git ls-files`, svi fajlovi koji sadrže `REFLEKSIJA (autor, 50–100 reči)`, bez Markdown fajlova. Izostavljena su i dva pomoćna fajla u `.sdd/work/` (`opsta-ogranicenja-plan.txt`, `pregled.sh`) jer taj izraz samo pominju u tekstu, nisu fajlovi sa kodom aplikacije. „Iz pregleda” je skraćeno iz stavki (3)/(4); tačan tekst je u samom fajlu.

### Stranice (`src/views`)

| Fajl | Šta radi | Iz pregleda | Napisano |
|---|---|---|---|
| [BiljkaStrana.tsx](src/views/BiljkaStrana.tsx) | Stranica jedne biljke: specifikacija, recenzije, rezervacija, „Pitaj sudo”. | pristupačnost: naslovi h2, `th` u specifikaciji; jedinstven `key` recenzije | [ ] |
| [Katalog.tsx](src/views/Katalog.tsx) | Katalog biljaka; filter se čita iz adrese i primenjuje. | logika obrnutih opsega premeštena u `filterUrl.ts`; dodat h2 ispred rezultata | [ ] |
| [Korpa.tsx](src/views/Korpa.tsx) | Korpa: rezervacije grupisane po statusu, sa akcijama. | ispravljeno: broj u naslovu grupe, fokus posle akcije i posle brisanja poslednje stavke (završni talas) | [ ] |
| [Pocetna.tsx](src/views/Pocetna.tsx) | Početna stranica: najbolje ocenjene biljke i ulaz u katalog i agenta. | — | [ ] |
| [Prijava.tsx](src/views/Prijava.tsx) | Forma za prijavu i lista demo naloga. | ispravljeno: namera se gubila bez router state-a; greška polja (`aria-invalid`, fokus); lista naloga iz stanja | [ ] |
| [Profil.tsx](src/views/Profil.tsx) | Prikaz i izmena profila prijavljenog korisnika, odjava. | — | [ ] |
| [Registracija.tsx](src/views/Registracija.tsx) | Forma za registraciju novog korisnika. | ispravljeno: namera se gubila bez router state-a; objašnjenje u rečima registracije | [ ] |

### Komponente (`src/components`, bez `agent/`)

| Fajl | Šta radi | Iz pregleda | Napisano |
|---|---|---|---|
| [CrtezBiljke.tsx](src/components/CrtezBiljke.tsx) | Sopstveni SVG crtež svake biljke. | ispravljeno: crtež se birao sa `id % 6`, sad mapa id → oblik; nije: loza prelazi preko saksije | [ ] |
| [DijalogIzmene.tsx](src/components/DijalogIzmene.tsx) | Dijalog za izmenu količine, preuzimanja i napomene rezervacije. | izdvojeno: `useModalniDijalog` i `PoljePreuzimanja` | [ ] |
| [DijalogOcene.tsx](src/components/DijalogOcene.tsx) | Dijalog za ocenjivanje stigle biljke. | izdvojeno: `useModalniDijalog` | [ ] |
| [DijalogRezervacije.tsx](src/components/DijalogRezervacije.tsx) | Dijalog za rezervaciju; gost se šalje na prijavu. | ispravljeno: pravilo „99 po stavci” bilo duplirano; razlog u zapamćenoj nameri; nije: klik na pozadinu ne zatvara | [ ] |
| [Filteri.tsx](src/components/Filteri.tsx) | Forma filtera koja piše kriterijume u adresu. | ispravljeno: duplirana funkcija za broj, sad iz `filterUrl.ts`; kućice i datumi se primenjuju odmah | [ ] |
| [FormaKorisnika.tsx](src/components/FormaKorisnika.tsx) | Zajednička forma za registraciju i profil, sa greškama po polju. | — | [ ] |
| [KarticaBiljke.tsx](src/components/KarticaBiljke.tsx) | Kartica biljke u katalogu. | — | [ ] |
| [Merac.tsx](src/components/Merac.tsx) | Merač nivoa (svetlo, voda) za čitač ekrana i oko. | — | [ ] |
| [Obavestenja.tsx](src/components/Obavestenja.tsx) | Obaveštenja (toast) od 6 s sa opcionom akcijom „Poništi”. | ispravljeno: tajmer staje pod mišem i fokusom; nije: pauzirano obaveštenje ostaje dok je fokus u njemu | [ ] |
| [Ocena.tsx](src/components/Ocena.tsx) | Prikaz ocene listovima. | — | [ ] |
| [Podnozje.tsx](src/components/Podnozje.tsx) | Podnožje sa dugmetom „Vrati demo podatke” i potvrdom. | — | [ ] |
| [PoljePreuzimanja.tsx](src/components/PoljePreuzimanja.tsx) | Polje za izbor dostave ili ličnog preuzimanja. | izdvojeno iz ponovljenog koda dijaloga; može se onemogućiti uz razlog | [ ] |
| [Potvrda.tsx](src/components/Potvrda.tsx) | Dijalog za potvrdu radnje preko `<dialog>`. | modalno ponašanje preuzeto iz `useModalniDijalog` | [ ] |
| [StatusOznaka.tsx](src/components/StatusOznaka.tsx) | Oznaka statusa rezervacije (znak plus tekst). | — | [ ] |
| [StavkaKorpe.tsx](src/components/StavkaKorpe.tsx) | Jedan red korpe sa akcijama i ocenom. | ispravljeno: red „Vaša ocena”, fokus posle akcija, „Poništi” vraća baš tu stavku; nije: zastavica `cekaFokusOcene` | [ ] |
| [Zaglavlje.tsx](src/components/Zaglavlje.tsx) | Zaglavlje: navigacija, brza pretraga, dugme sudo, prekidač jezika. | indikator agenta pomeren ispred dugmeta sudo (R36) | [ ] |
| [Zasticeno.tsx](src/components/Zasticeno.tsx) | Omotač koji gosta šalje na prijavu i pamti nameru. | ispravljeno: odjava sa profila ostavljala nameru; prazna zaštićena stranica posle odjave | [ ] |
| [useModalniDijalog.ts](src/components/useModalniDijalog.ts) | Kuka za otvaranje i zatvaranje `<dialog>` kao modalnog. | izdvojeno jer se isti kod ponavljao u više fajlova | [ ] |
| [useNaslov.ts](src/components/useNaslov.ts) | Kuka koja postavlja naslov kartice pregledača. | dodato jer je naslov bio isti na svim ekranima | [ ] |
| [useNastavak.ts](src/components/useNastavak.ts) | Kuka koja posle prijave izvršava zapamćenu rezervaciju jednom. | ispravljeno: rezervacija se gubila bez router state-a; nije: stara namera bi se izvršila pri kasnijoj prijavi | [ ] |

### Agent

| Fajl | Šta radi | Iz pregleda | Napisano |
|---|---|---|---|
| [Indikator.tsx](src/components/agent/Indikator.tsx) | Znak stanja agenta (spreman, razmišlja, nova poruka). | ispravljeno: bio jedva vidljiv unutar dugmeta; stanja „razmišlja” i „nova” pokrivena testovima, ne pregledačem | [ ] |
| [Panel.tsx](src/components/agent/Panel.tsx) | Panel razgovora sa sudo agentom. | ispravljeno: pozdrav dvaput u StrictMode-u; Escape zatvarao panel sa cele stranice | [ ] |
| [Podesavanja.tsx](src/components/agent/Podesavanja.tsx) | Podešavanja Ollame (uključenje, adresa servera). | nije ispravljeno: adresa servera se ne trimuje | [ ] |
| [Poruka.tsx](src/components/agent/Poruka.tsx) | Prikaz jedne poruke agenta sa karticama i brzim odgovorima. | ispravljeno: „Otvori korpu” samo kad rezervacija uspe; nije: `uvod()` poredi tekst blokova | [ ] |
| [agent.css](src/components/agent/agent.css) | Stilovi panela agenta (pravac A iz mockupa). | ispravljeno: panel ispod 1200 px prekrivao sadržaj | [ ] |
| [indikatorStanje.ts](src/components/agent/indikatorStanje.ts) | Čista funkcija koja bira stanje indikatora i njegov tekst. | — | [ ] |
| [korak.ts](src/services/agent/korak.ts) | Korak dijaloga: iz namere pravi novo stanje i odgovore. | ispravljeno: ime korisnika, „nazad” je brisao celu pretragu; poznato: opšte reči („back”, „name”) mogu da se poklope | [ ] |
| [ollama.ts](src/services/agent/ollama.ts) | Poziv Ollame (fetch) za prepoznavanje namere uz proveru odgovora. | upit nosi jezik i nazive biljaka; validacija odgovora nepromenjena | [ ] |
| [pravila.ts](src/services/agent/pravila.ts) | Prepoznavanje namere pravilima, na srpskom i engleskom. | ispravljeno: „kup” pogađao „kupus”; „od 2025” je datum, ne cena; nije: opšte reči se poklapaju sa običnim | [ ] |
| [ChatService.ts](src/services/ChatService.ts) | `handleUserInput`: pravila, pa Ollama, pa korak dijaloga. | ispravljeno: ime korisnika nije stizalo do agenta; Ollama je mogla da potvrdi rezervaciju | [ ] |
| [Agent.tsx](src/stanje/Agent.tsx) | Kontekst agenta: poruke, otvoren panel, izvršenje `create_order` jednom. | ispravljeno: fokus posle zatvaranja; nije: ref se piše tokom renderovanja | [ ] |
| [agent.ts](src/models/agent.ts) | Tipovi agenta: `Namera`, stanje, odgovor. | ispravljeno: „nazad” je brisao celu pretragu, dodato `prethodniFilteri` | [ ] |

### Stanje (`src/stanje`, ostalo)

| Fajl | Šta radi | Iz pregleda | Napisano |
|---|---|---|---|
| [Jezik.tsx](src/stanje/Jezik.tsx) | Kontekst izabranog jezika (srpski, engleski) i rečnik `t`. | — | [ ] |
| [Stanje.tsx](src/stanje/Stanje.tsx) | Glavni kontekst aplikacije (`useReducer`) sa čuvanjem u `localStorage`. | reducer izdvojen u `services/stanje.ts` radi testiranja; funkcije stabilizovane; nije: izvođenje „Ime P.” | [ ] |

### Servisi (`src/services`, bez testova)

| Fajl | Šta radi | Iz pregleda | Napisano |
|---|---|---|---|
| [PlantService.ts](src/services/PlantService.ts) | Filtriranje biljaka, prosečna ocena, rang cene. | ispravljeno: tipovi se porede preko `normalizuj`, `localeCompare` sa `sr-Latn` | [ ] |
| [UserService.ts](src/services/UserService.ts) | Validacija, prijava, registracija i izmena profila. | ispravljeno: korisničko ime se ne može menjati; trim polja; nije: email „a@@b.c” prolazi | [ ] |
| [biljkeNaJeziku.ts](src/services/biljkeNaJeziku.ts) | Vraća biljke sa tekstovima na izabranom jeziku. | — | [ ] |
| [demoNalozi.ts](src/services/demoNalozi.ts) | Dopunjava sačuvane podatke demo nalozima i opisuje korpu. | — | [ ] |
| [filterUrl.ts](src/services/filterUrl.ts) | Pretvara filter u adresu i nazad, lista aktivne čipove, obrnute opsege. | ispravljeno: negativne cene, necela ocena i duplikati tipova su bili prihvaćeni | [ ] |
| [format.ts](src/services/format.ts) | Formatiranje cene i datuma, skraćivanje teksta. | — | [ ] |
| [mnozina.ts](src/services/mnozina.ts) | Oblici množine za srpski. | — | [ ] |
| [namera.ts](src/services/namera.ts) | Pamti nameru gosta u `sessionStorage`. | ispravljeno: čuva razlog, stroža provera količine; nije: `procitaj` i `uzmi` dupliraju čitanje | [ ] |
| [probneBiljke.ts](src/services/probneBiljke.ts) | Probne biljke za testove. | — | [ ] |
| [rezervacije.ts](src/services/rezervacije.ts) | Pravila rezervacija: šta se sme menjati, brisati, oceniti; ukupno. | ispravljeno: izmena kopira samo tri polja; pravilo „99 po stavci” izdvojeno | [ ] |
| [skladiste.ts](src/services/skladiste.ts) | Čuvanje i učitavanje iz `localStorage` uz proveru oblika podataka. | ispravljeno: elementi poput `[null]` rušili aplikaciju; nije: `sacuvaj` nije atomski | [ ] |
| [stanje.ts](src/services/stanje.ts) | Čist reducer stanja aplikacije. | izdvojen iz `Stanje.tsx` radi testa; „Poništi” vraća baš obrisanu stavku | [ ] |
| [tekst.ts](src/services/tekst.ts) | `normalizuj`: mala slova bez dijakritika. | regularni izraz zapisan escape sekvencama | [ ] |

### Podaci i modeli

| Fajl | Šta radi | Iz pregleda | Napisano |
|---|---|---|---|
| [biljke.en.ts](src/data/biljke.en.ts) | Engleski prevod tekstova biljaka. | — | [ ] |
| [biljke.ts](src/data/biljke.ts) | Katalog od 12 biljaka sa izmišljenim opisima i recenzijama. | ispravljeno: nega usklađena sa nivoom vode; ocene recenzija menjane da proseci variraju | [ ] |
| [demo.ts](src/data/demo.ts) | Demo korisnici i njihove rezervacije. | — | [ ] |
| [modeli.ts](src/models/modeli.ts) | Osnovni tipovi: `Status`, `Preuzimanje`, `Recenzija`, `Biljka`, `Korisnik`… | — | [ ] |

### Jezici (`src/i18n`)

| Fajl | Šta radi | Iz pregleda | Napisano |
|---|---|---|---|
| [agent.en.ts](src/i18n/agent.en.ts) | Engleski tekstovi koje sudo piše. | — | [ ] |
| [agent.sr.ts](src/i18n/agent.sr.ts) | Srpski tekstovi koje sudo piše (iz `korak.ts` i `ChatService.ts`). | srpske rečenice iste kao ranije | [ ] |
| [en.ts](src/i18n/en.ts) | Engleski rečnik interfejsa. | — | [ ] |
| [index.ts](src/i18n/index.ts) | Tip `Jezik`, spisak jezika, mapa rečnika. | — | [ ] |
| [sr.ts](src/i18n/sr.ts) | Srpski rečnik interfejsa. | — | [ ] |

### Testovi (`*.test.ts`)

| Fajl | Šta radi | Iz pregleda | Napisano |
|---|---|---|---|
| [CrtezBiljke.test.ts](src/components/CrtezBiljke.test.ts) | testira: svaka biljka iz kataloga ima svoj crtež | — | [ ] |
| [indikatorStanje.test.ts](src/components/agent/indikatorStanje.test.ts) | testira: stanja indikatora, i na engleskom | — | [ ] |
| [demo.test.ts](src/data/demo.test.ts) | testira: demo korisnike i njihove rezervacije | — | [ ] |
| [dim.test.ts](src/dim.test.ts) | zamenski test koji plan traži | zadržan odlukom R14 dok ne stignu pravi testovi | [ ] |
| [recnik.test.ts](src/i18n/recnik.test.ts) | testira: rečnici imaju iste ključeve | — | [ ] |
| [PlantService.test.ts](src/services/PlantService.test.ts) | testira: filtriranje, ocene, rang cene, katalog | pooštreni testovi nivoa i kataloga | [ ] |
| [UserService.test.ts](src/services/UserService.test.ts) | testira: validaciju, prijavu, registraciju, profil | dodati testovi za trim i zabranu izmene imena | [ ] |
| [jezik.test.ts](src/services/agent/jezik.test.ts) | testira: agenta na engleskom, promenu jezika, pravilo za godinu (R34) | — | [ ] |
| [korak.test.ts](src/services/agent/korak.test.ts) | testira: korake dijaloga, „nazad”, naručivanje | testovi za nalaze pregleda | [ ] |
| [ollama.test.ts](src/services/agent/ollama.test.ts) | testira: poziv Ollame sa lažnim `fetch` | nijedan pravi server se ne kontaktira | [ ] |
| [pravila.test.ts](src/services/agent/pravila.test.ts) | testira: prepoznavanje namera pravilima | testovi za godinu kao datum i obrnut opseg | [ ] |
| [biljkeNaJeziku.test.ts](src/services/biljkeNaJeziku.test.ts) | testira: prevod biljaka po jeziku | — | [ ] |
| [demoNalozi.test.ts](src/services/demoNalozi.test.ts) | testira: dopunu demo nalozima i opis korpe | — | [ ] |
| [filterUrl.test.ts](src/services/filterUrl.test.ts) | testira: filter u adresi i nazad, obrnute opsege | testovi za negativne cene, duplikate tipova | [ ] |
| [format.test.ts](src/services/format.test.ts) | testira: format cene, datuma, skraćivanje | — | [ ] |
| [mnozina.test.ts](src/services/mnozina.test.ts) | testira: oblike množine | — | [ ] |
| [namera.test.ts](src/services/namera.test.ts) | testira: pamćenje namere u `sessionStorage` | testovi za razlog i količinu van opsega | [ ] |
| [rezervacije.test.ts](src/services/rezervacije.test.ts) | testira: pravila rezervacija | test da izmena ne prepisuje status i id | [ ] |
| [skladiste.test.ts](src/services/skladiste.test.ts) | testira: učitavanje i čuvanje, loš oblik podataka | testovi za pogrešan oblik i nepostojećeg aktivnog korisnika | [ ] |
| [stanje.test.ts](src/services/stanje.test.ts) | testira: reducer, uključujući dva brisanja i „Poništi” | — | [ ] |

### Ostalo

| Fajl | Šta radi | Iz pregleda | Napisano |
|---|---|---|---|
| [main.tsx](src/main.tsx) | Ulazna tačka: provajderi i render aplikacije. | — | [ ] |
| [App.tsx](src/App.tsx) | Rute i raspored sa panelom agenta. | ispravljeno: napuštanje prijave briše zapamćenu nameru | [ ] |
| [styles.css](src/styles.css) | Ručni CSS cele aplikacije (pravac B iz mockupa). | ispravljeno: polje „Do” izlazilo iz filtera; indikator bio jedva vidljiv | [ ] |
| [index.html](index.html) | HTML ulaz aplikacije. | ispravljeno: naslov je bio isti na svim ekranima | [ ] |
| [vite.config.ts](vite.config.ts) | Podešavanje Vite-a (React, port 5173; osnova `/rootkit/` za gradnju i preview). | ispravljeno: osnova za GitHub Pages (R39) | [ ] |
| [favicon.svg](public/favicon.svg) | Ikonica: zelena pločica sa znakom terminala. | — | [ ] |
| [404.mjs](scripts/404.mjs) | Posle gradnje kopira `index.html` u `404.html` (GitHub Pages rezerva za dubinske linkove). | dodato posle drugog završnog pregleda | [ ] |
| [snimci.mjs](scripts/snimci.mjs) | Pravi snimke ekrana i PDF preko Chrome-a. | ograničenje: zavisi od ključeva rečnika, Node-a sa `.ts` i putanje do Chrome-a | [ ] |
| [dokumentacija.html](docs/dokumentacija.html) | Stranica dokumentacije koja se štampa u PDF. | ograničenje: ime, prezime i indeks upisuje autor | [ ] |

## 4. Zbir

| Grupa | Broj fajlova |
|---|---|
| Stranice | 7 |
| Komponente | 20 |
| Agent | 12 |
| Stanje | 2 |
| Servisi | 13 |
| Podaci i modeli | 4 |
| Jezici | 5 |
| Testovi | 20 |
| Ostalo | 9 |
| **Ukupno** | **92** |

Podsetnik: pored refleksija u fajlovima, u `AI-KORISCENJE.md` §5 ide još jedna refleksija od **100–200 reči**.

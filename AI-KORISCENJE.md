# Rootkit: korišćenje veštačke inteligencije

Dokument uz semestralni projekat iz predmeta Interakcija čovek–računar (2026), po „Sporazumu o korišćenju VI” (Odeljak D, „Format prijave”). Delovi 1–4 popunjeni su iz dnevnika rada (`.sdd/progress.md`), fajlova u `ai-log/` i dizajna (`DIZAJN.md`). Deo 5 piše autor.

Gde su ti izvori: projekat ima dve grane. Na grani `main` stoji samo proizvod (kod, dokumentacija, ovaj dokument i `PROCES.md`); `ai-log/`, `.sdd/`, `PLAN.md`, `DIZAJN.md`, `ODBRANA.md` i `PORTFOLIO.md` postoje samo na grani `razvoj`, pa linkovi ispod koji vode u `ai-log/` rade na grani `razvoj`. Kako je projekat napravljen opisano je u `PROCES.md`.

Cela implementacija (kod, testovi, podaci o biljkama na srpskom i engleskom, crteži, tekstovi poruka, ovaj dokument i dokumentacija) napisana je uz AI agente; autor je odredio temu i pravac, odobrio dizajn i plan i proverava rezultat. Sporazum označava generisanje „čitavog koncepta projekta” kao ograničenu upotrebu, pa je ovde navedeno šta je tačno radio AI, a šta autor (deo 4).

## 1. Korišćeni AI alati

Svi modeli rade kroz isti alat, Claude Code.

> Anthropic. (2026). *Claude Code* (Claude Opus 5.5, Claude Sonnet 5.5 i Claude Fable 5.2) [AI pomoćnik za programiranje]. https://claude.com/claude-code

Blok `AI USE DISCLOSURE` u fajlovima sa kodom navodi dva modela koja su kod pisala i pregledala zadatke (Opus 5.5 i Sonnet 5.5, odluka R13). Fable 5.2 je radio samo završni pregled i ne piše kod, pa nije u tim blokovima.

| Model | Za šta je korišćen |
|---|---|
| Claude Opus 5.5 | **Glavna sesija:** razgovor o dizajnu, pisanje `DIZAJN.md` i plana (`PLAN.md`). **Projektna sesija (kontrolor):** vođenje izrade: slanje zadataka podagentima, odluke po nalazima pregleda (R1–R36), provere u pregledaču posle svakog zadatka, dnevnik `.sdd/progress.md` |
| Claude Sonnet 5.5 | izvršioci (pišu kod po zadatku, ispravke posle pregleda) i pregledači zadataka (po jedan pregled posle svakog zadatka i ponovni pregledi posle ispravki), uključujući Zadatak 14 (ovaj dokument) |
| Claude Fable 5.2 | završni pregled celog projekta (upit [ai-log/39](ai-log/39-zavrsni-pregled.md)) na stanju `89c0f55`; za ispravke i ponovni pregled posle njega vidi odeljak 3 |

Alati koji nisu VI: Vite, React, TypeScript, Vitest i oxlint (šablon `react-ts` i test okvir), Google Chrome (prikaz, snimci ekrana i štampa u PDF). Fajlovi koje je Vite šablon doneo i koje AI nije menjao (`tsconfig*.json`, `.oxlintrc.json`, `package-lock.json`) smatraju se izlazom šablona, a ne AI izlazom (odluka R4).

**Izuzeci od pravila „svaki fajl sa kodom ima blok `AI USE DISCLOSURE`”:**
- JSON fajlovi (ne mogu da nose komentar): `package.json`, `package-lock.json`, `tsconfig*.json`, `.oxlintrc.json`.
- `mockup-izgled.html`: napravljen u glavnoj sesiji (tri pravca izgleda), nalazi se samo na grani `razvoj`; to je dokument dizajna, a ne deo aplikacije.
- Pomoćne skripte u `.sdd/work/` (`izvrsilac.sh`, `pregled.sh`, `ponovni.sh`, `poruka.sh`): alat kontrolora za slanje upita, samo na grani `razvoj`.

## 2. Svaki upit i interakcija

### 2.1 Razgovor o dizajnu (glavna sesija)

Pre prvog upita podagentu vođen je razgovor autora sa Claude Opus 5.5 u glavnoj sesiji, koji je završen odobrenim `DIZAJN.md` (status: odobreno 2. 12. 2026). Razgovor nije sačuvan kao poseban fajl; njegov ishod je sažet ovako (detalji u odeljku „Razmatrani pristupi” u `DIZAJN.md`):

- **Zadatak i pravila.** Pročitani su tekst teme semestralnog projekta, „Ispit_informacije2026” i „Sporazum o korišćenju VI”; iz njih su izvedeni ciljevi, tabela „Zadatak → ekran” i heuristike H1–H10.
- **Tehnologija.** AI je izneo četiri mogućnosti: React + Vite + TypeScript, Vue 3, Angular 20 i čist HTML/CSS/JS. Autor je izabrao React (zadatak dozvoljava „Angular, React, Vue ili druga”).
- **Agent.** Tri pristupa: (1) oblik sa vežbi (`ChatService.handleUserInput`, namera kao JSON) sa prepoznavanjem pravilima i Ollamom po izboru, (2) samo Ollama, (3) samo stablo dijaloga. AI je predložio prvi, autor ga je odobrio.
- **Izgled.** AI je napravio tri pravca u `mockup-izgled.html`: A Terminal, B Tehnički list, C Moderna tamna. Autor je izabrao B za stranice; terminalski panel agenta iz pravca A predložio je AI, autor je odobrio.
- **Ideja prodavnice.** Publiku (ljudi koji sede za računarom) i tehnološki pravac dao je autor. Spajanje sa biljkama kao „hardverskim komponentama”, imena Rootkit i sudo predložio je AI, autor je izabrao.

### 2.2 Upiti podagentima (`ai-log/`)

Svaki upit poslat podagentu sačuvan je doslovno pre slanja (odluka R2). Spisak je napravljen iz sadržaja foldera `ai-log/` (50 fajlova, 01–50); folder postoji samo na grani `razvoj`, pa linkovi vode tamo.

| Br. | Zadatak | Uloga | Fajl |
|---|---|---|---|
| 01 | Zadatak 1 | izvršilac (piše kod) | [01-zadatak1-izvrsilac.md](ai-log/01-zadatak1-izvrsilac.md) |
| 02 | Zadatak 1 | pregledač zadatka | [02-zadatak1-pregledac.md](ai-log/02-zadatak1-pregledac.md) |
| 03 | Zadatak 2 | izvršilac (piše kod) | [03-zadatak2-izvrsilac.md](ai-log/03-zadatak2-izvrsilac.md) |
| 04 | Zadatak 2 | pregledač zadatka | [04-zadatak2-pregledac.md](ai-log/04-zadatak2-pregledac.md) |
| 05 | Zadatak 3 | izvršilac (piše kod) | [05-zadatak3-izvrsilac.md](ai-log/05-zadatak3-izvrsilac.md) |
| 06 | Zadatak 3 | pregledač zadatka | [06-zadatak3-pregledac.md](ai-log/06-zadatak3-pregledac.md) |
| 07 | Zadatak 3 | izvršilac (ispravka posle pregleda) 1 | [07-zadatak3-ispravka1.md](ai-log/07-zadatak3-ispravka1.md) |
| 08 | Zadatak 3 | pregledač (ponovni pregled) 1 | [08-zadatak3-ponovni-pregled1.md](ai-log/08-zadatak3-ponovni-pregled1.md) |
| 09 | Zadatak 4 | izvršilac (piše kod) | [09-zadatak4-izvrsilac.md](ai-log/09-zadatak4-izvrsilac.md) |
| 10 | Zadatak 4 | pregledač zadatka | [10-zadatak4-pregledac.md](ai-log/10-zadatak4-pregledac.md) |
| 11 | Zadatak 4 | izvršilac (ispravka posle pregleda) 1 | [11-zadatak4-ispravka1.md](ai-log/11-zadatak4-ispravka1.md) |
| 12 | Zadatak 4 | pregledač (ponovni pregled) 1 | [12-zadatak4-ponovni-pregled1.md](ai-log/12-zadatak4-ponovni-pregled1.md) |
| 13 | Zadatak 5 | izvršilac (piše kod) | [13-zadatak5-izvrsilac.md](ai-log/13-zadatak5-izvrsilac.md) |
| 14 | Zadatak 5 | pregledač zadatka | [14-zadatak5-pregledac.md](ai-log/14-zadatak5-pregledac.md) |
| 15 | Zadatak 6 | izvršilac (piše kod) | [15-zadatak6-izvrsilac.md](ai-log/15-zadatak6-izvrsilac.md) |
| 16 | Zadatak 6 | pregledač zadatka | [16-zadatak6-pregledac.md](ai-log/16-zadatak6-pregledac.md) |
| 17 | Zadatak 6 | izvršilac (ispravka posle pregleda) 1 | [17-zadatak6-ispravka1.md](ai-log/17-zadatak6-ispravka1.md) |
| 18 | Zadatak 6 | pregledač (ponovni pregled) 1 | [18-zadatak6-ponovni-pregled1.md](ai-log/18-zadatak6-ponovni-pregled1.md) |
| 19 | Zadatak 6 | izvršilac (ispravka posle pregleda) 2 | [19-zadatak6-ispravka2.md](ai-log/19-zadatak6-ispravka2.md) |
| 20 | Zadatak 6 | pregledač (ponovni pregled) 2 | [20-zadatak6-ponovni-pregled2.md](ai-log/20-zadatak6-ponovni-pregled2.md) |
| 21 | Zadatak 7 | izvršilac (piše kod) | [21-zadatak7-izvrsilac.md](ai-log/21-zadatak7-izvrsilac.md) |
| 22 | Zadatak 7 | pregledač zadatka | [22-zadatak7-pregledac.md](ai-log/22-zadatak7-pregledac.md) |
| 23 | Zadatak 7 | izvršilac (ispravka posle pregleda) 1 | [23-zadatak7-ispravka1.md](ai-log/23-zadatak7-ispravka1.md) |
| 24 | Zadatak 7 | pregledač (ponovni pregled) 1 | [24-zadatak7-ponovni-pregled1.md](ai-log/24-zadatak7-ponovni-pregled1.md) |
| 25 | Zadatak 8 | izvršilac (piše kod) | [25-zadatak8-izvrsilac.md](ai-log/25-zadatak8-izvrsilac.md) |
| 26 | Zadatak 8 | pregledač zadatka | [26-zadatak8-pregledac.md](ai-log/26-zadatak8-pregledac.md) |
| 27 | Zadatak 8 | izvršilac (ispravka posle pregleda) 1 | [27-zadatak8-ispravka1.md](ai-log/27-zadatak8-ispravka1.md) |
| 28 | Zadatak 8 | pregledač (ponovni pregled) 1 | [28-zadatak8-ponovni-pregled1.md](ai-log/28-zadatak8-ponovni-pregled1.md) |
| 29 | Zadatak 8 | izvršilac (ispravka posle pregleda) 2 | [29-zadatak8-ispravka2.md](ai-log/29-zadatak8-ispravka2.md) |
| 30 | Zadatak 8 | pregledač (ponovni pregled) 2 | [30-zadatak8-ponovni-pregled2.md](ai-log/30-zadatak8-ponovni-pregled2.md) |
| 31 | Zadatak 9 | izvršilac (piše kod) | [31-zadatak9-izvrsilac.md](ai-log/31-zadatak9-izvrsilac.md) |
| 32 | Zadatak 9 | pregledač zadatka | [32-zadatak9-pregledac.md](ai-log/32-zadatak9-pregledac.md) |
| 33 | Zadatak 9 | izvršilac (ispravka posle pregleda) 1 | [33-zadatak9-ispravka1.md](ai-log/33-zadatak9-ispravka1.md) |
| 34 | Zadatak 9 | pregledač (ponovni pregled) 1 | [34-zadatak9-ponovni-pregled1.md](ai-log/34-zadatak9-ponovni-pregled1.md) |
| 35 | Zadatak 10 | izvršilac (piše kod) | [35-zadatak10-izvrsilac.md](ai-log/35-zadatak10-izvrsilac.md) |
| 36 | Zadatak 10 | pregledač zadatka | [36-zadatak10-pregledac.md](ai-log/36-zadatak10-pregledac.md) |
| 37 | Zadatak 10 | izvršilac (ispravka posle pregleda) 1 | [37-zadatak10-ispravka1.md](ai-log/37-zadatak10-ispravka1.md) |
| 38 | Zadatak 10 | pregledač (ponovni pregled) 1 | [38-zadatak10-ponovni-pregled1.md](ai-log/38-zadatak10-ponovni-pregled1.md) |
| 39 | završni pregled | pregledač (Claude Fable 5.2): pregled celog projekta | [39-zavrsni-pregled.md](ai-log/39-zavrsni-pregled.md) |
| 40 | završni pregled | izvršilac (ispravke posle završnog pregleda) | [40-zavrsni-ispravke.md](ai-log/40-zavrsni-ispravke.md) |
| 41 | završni pregled | pregledač (ponovni pregled ispravki) | [41-zavrsni-ponovni-pregled.md](ai-log/41-zavrsni-ponovni-pregled.md) |
| 42 | Zadatak 11 | izvršilac (piše kod) | [42-zadatak11-izvrsilac.md](ai-log/42-zadatak11-izvrsilac.md) |
| 43 | Zadatak 11 | pregledač zadatka | [43-zadatak11-pregledac.md](ai-log/43-zadatak11-pregledac.md) |
| 44 | Zadatak 11 | izvršilac (ispravka posle pregleda) 1 | [44-zadatak11-ispravka1.md](ai-log/44-zadatak11-ispravka1.md) |
| 45 | Zadatak 11 | pregledač (ponovni pregled) 1 | [45-zadatak11-ponovni-pregled1.md](ai-log/45-zadatak11-ponovni-pregled1.md) |
| 46 | Zadatak 12 | izvršilac (piše kod) | [46-zadatak12-izvrsilac.md](ai-log/46-zadatak12-izvrsilac.md) |
| 47 | Zadatak 12 | pregledač zadatka | [47-zadatak12-pregledac.md](ai-log/47-zadatak12-pregledac.md) |
| 48 | Zadatak 13 | izvršilac (piše kod) | [48-zadatak13-izvrsilac.md](ai-log/48-zadatak13-izvrsilac.md) |
| 49 | Zadatak 13 | pregledač zadatka | [49-zadatak13-pregledac.md](ai-log/49-zadatak13-pregledac.md) |
| 50 | Zadatak 14 | izvršilac (piše kod) | [50-zadatak14-izvrsilac.md](ai-log/50-zadatak14-izvrsilac.md) |

Upit 50 je ovaj završni zadatak (dokumentacija, snimci, PDF, `PROCES.md`, dopune dokumenata).

Zadaci: 1 skelet aplikacije; 2 modeli, katalog od 12 biljaka i pretraga; 3 korisnici, rezervacije i skladište; 4 zajedničko stanje i komponente; 5 početna, katalog, stranica biljke; 6 prijava, registracija, profil; 7 korpa; 8 logika agenta; 9 panel agenta; 10 dokumentacija; 11 više demo naloga, sudo otvoren po podrazumevanju, indikator agenta; 12 srpska i engleska verzija interfejsa i podataka; 13 sudo na srpskom i engleskom; 14 završna dokumentacija, snimci i PDF.

### 2.3 Zahtevi autora tokom izrade (2. 12. 2026)

Posle prvih deset zadataka autor je tokom završnog pregleda i posle njega postavio dodatne zahteve. Za svaki je navedeno šta je tražio autor, a šta je predložio AI.

| Zahtev autora | Šta je predložio AI |
|---|---|
| Više demo korisnika (ranije samo jedan) | AI je predložio tri dodatna naloga sa različitim omiljenim vrstama i korpama (`marko`, `jelena`, `stefan` sa praznom korpom), pravilo za lozinku (ime + 123) i dopunu starih sačuvanih podataka (R36) |
| Panel sudo otvoren po podrazumevanju | AI je predložio da se zatvaranje pamti po kartici (`sessionStorage`), da fokus ne ide u panel pri učitavanju i da se pozdrav ne duplira u StrictMode-u |
| Ikona koja pokazuje stanje agenta „pored sudo” | AI je osmislio stanja (spreman, razmišlja, nova poruka, Ollama), boje sa kontrastom, pristupačno ime i ponašanje uz `prefers-reduced-motion`; posle provere u pregledaču ikona je pomerena pored dugmeta (R36) |
| Srpska i engleska verzija svega, uz agenta koji razume engleski | Autor je od ponuđenih obima izabrao „sve”: interfejs, poruke, tekstove i recenzije biljaka, odgovore agenta i engleski unos. AI je predložio rečnike sa istim ključevima, ključeve tipova koji ostaju srpski, pravila za godinu (R34) i podelu na dva zadatka (12 i 13) |
| Razdvajanje procesa i proizvoda u granama („kako god je najbolje”) | AI je predložio granu `razvoj` (cela istorija i proces) i čistu granu `main` (samo proizvod), R33 |
| Pitanje „kako smo mi zapravo napravili ovaj projekat” | AI je predložio dokument `PROCES.md` sa tokom rada i brojkama iz dnevnika |

## 3. Kako su izlazi procenjeni i izmenjeni

Posle svakog zadatka radio je poseban AI pregledač (spec, kvalitet koda), a kontrolor je zatim sam proveravao ponašanje u pregledaču. Nalazi su se sortirali na Critical, Important i Minor; Important se ispravlja u rundi ispravki sa novim pregledom, a Minor se ili ispravlja ili beleži kao odloženo. Pravila koja pregled posebno proverava (iz plana): rezervacija bez prijave ne sme da se izgubi ni udvostruči; pokvaren `localStorage` ne sme da ruši aplikaciju; besmislen opseg i prazna pretraga daju poruku; agent ostaje u toku na nerazumljiv unos; neispravna Ollama ne zaustavlja aplikaciju. Testovi se pišu pre koda (crveno, pa zeleno) tamo gde plan daje testove. Izlaz svakog zadatka proveren je komandama `npm test` i `npm run build`.

### Po zadacima

- **Zadatak 1 (skelet).** Pregled: usklađeno sa specifikacijom, kvalitet odobren; jedan Important (zamenski test `dim.test.ts` koji plan nalaže, odluka R14). Provera u pregledaču: svih sedam ruta ima zaglavlje, podnožje i naslov, nepoznata putanja vodi na početnu, na 900 px nema vodoravnog klizanja. Sitni nalazi (stilovi, `strictPort`, favicon) preneti u kasnije zadatke.
- **Zadatak 2 (modeli, katalog, pretraga).** Bez Critical/Important; provereno da svaki fajl ima novu liniju alata (R13) i da izveštaj pokazuje crveno pa zeleno (8/8). Sitni nalazi ispravljeni u Zadatku 3: nega Havortije i Tulipana nije se slagala sa nivoom vode, datum recenzije Mamilarije, regularni izraz za dijakritike, poređenje tipova bez normalizacije, slabi testovi kataloga.
- **Zadatak 3 (korisnici, rezervacije, skladište).** Pregled traži ispravke: 2 Important (korisničko ime čuvano sa razmacima; promena korisničkog imena u profilu kvari vezu sa rezervacijama i prijavom) i 5 Minor. Jedna runda ispravki (4 ispravljeno, 0 otvoreno): trim polja, zabrana izmene korisničkog imena (R19), provera oblika elemenata sačuvanih nizova (R20, jer plan traži da pokvaren `localStorage` ne sme da ruši aplikaciju).
- **Zadatak 4 (stanje, zajedničke komponente).** Provera u pregledaču: pokvaren ključ `rootkit_rezervacije` ne ruši aplikaciju, broj u korpi i zaglavlje prate prijavu, dijalog „Vrati demo podatke” vraća fokus. Pregled traži ispravke: 2 Important (stilovi bez završnog komentara za refleksiju; reducer bez testova i van `services`) i 7 Minor. Jedna runda (5 ispravljeno): reducer izdvojen u `services/stanje.ts` sa testovima, stabilni identiteti funkcija konteksta, tajmer obaveštenja staje dok je pod mišem ili fokusom (R21).
- **Zadatak 5 (početna, katalog, biljka).** Pregled: usklađeno, kvalitet odobren, 9 Minor. Provera u pregledaču: svih sedam kriterijuma radi sam i u kombinaciji preko adrese, „nazad” vraća prethodnu pretragu, obrnut opseg cene daje poruku, rezervacija iz dijaloga daje obaveštenje i povećava broj u korpi, na 900 px nema vodoravnog klizanja. Sitni nalazi (duplirana funkcija `broj`, logika obrnutih opsega u prikazu, negativne cene iz adrese, duplikati tipova) ispravljeni u Zadatku 7.
- **Zadatak 6 (prijava, registracija, profil).** Provera u pregledaču potvrdila je grešku: odjava sa profila vodi na prijavu sa objašnjenjem i ostavlja zapamćenu nameru. Pregled traži ispravke: 2 Important (namera se gubi kad se na prijavu stigne bez router state-a; redosled odjave). Dve runde ispravki: namera se čuva u `sessionStorage`, zajednička čista funkcija za pravilo dodavanja posle prijave (R23); u drugoj rundi nađena je prazna zaštićena stranica posle „Vrati demo podatke”, ispravljeno. Ponovne provere u pregledaču: gost → rezervacija → prijava → povratak sa tačno jednom rezervacijom; registracija sa greškama pored polja.
- **Zadatak 7 (korpa).** Provera u pregledaču: tri grupe sa brojevima, izmena količine menja zbir, ocena je isključena dok se ne izabere vrednost, „Poništi” vraća obrisanu stavku, otkazivanje menja zbir. Nađeno: posle potvrde fokus pada na `body`. Pregled: spec ❌ (ocena nije prikazana za neocenjene stavke), 1 Important (kod modalnih dijaloga ponovljen četiri puta). Jedna runda (4 ispravljeno): `useModalniDijalog`, `PoljePreuzimanja`, red „Vaša ocena” za svaku stavku, fokus na naslov grupe (R25). Ponovna provera u pregledaču potvrdila ispravke.
- **Zadatak 8 (logika agenta).** Provera kontrolora skriptom nad pravim katalogom: pozdrav, pretraga po svih sedam kriterijuma, naručivanje do kraja, nerazumljiv unos, „nazad” i „ispočetka”. Nađeno: „za sobu bez sunca” nije prepoznato, kriterijumi se tiho sabiraju, „nazad” briše celu pretragu, sudo ne ume da kaže ime korisnika. Pregled: odobreno uz 1 Important (plan-mandatno: `about_user` ne ume da kaže ime) i 9 Minor. Dve runde ispravki: nova opciona ime/„prethodniFilteri” polja (R26), „Tražim: …” u odgovoru, višerečni izrazi, „kup” više ne pogađa „kupus” (druga runda: tekst „nazad” i dupli red bez ocena).
- **Zadatak 9 (panel agenta).** Provera u pregledaču: Ctrl+K, pretraga sa karticama i vezom, naručivanje gosta sa nastavkom posle prijave tačno jednom, podešavanja Ollame, Escape. Nađeno: na 900 px panel prekriva stranicu; posle prijave iz panela korisnik završava na `/profil`. Pregled traži ispravke: 3 Important (stilovi bez završnog komentara za refleksiju, fokus posle zatvaranja pada na `body`, panel prekriva sadržaj ispod 1200 px). Jedna runda (5 ispravljeno); kontrolor je sam pokrenuo `npm test` (13 fajlova, 140 testova) i `npm run build`, jer je izveštaj ispravke ponavljao stare brojeve. Ponovna provera na 900 px: sadržaj se završava tamo gde počinje panel.
- **Zadatak 10 (dokumentacija).** Snimci ekrana prave se skriptom `scripts/snimci.mjs`; svaki PNG je pogledan i ponovljen ako je bio loš. PDF ima 21 stranicu (naslovna i 20 ekrana), proveren brojanjem stranica i slika po stranici. Prolaz kroz tabelu „Zadatak → ekran” i heuristike H1–H10 zapisan je u `ODBRANA.md`. Pri snimanju je uočeno da polje „Do” za datum izlazi iz okvira filtera; pregled zadatka je to potvrdio kao Important, pa je u ispravci ispravljeno (kolone `minmax(0, 1fr)`), uz dugmad na Profilu i naslov kartice po stranici (`useNaslov`); snimci i PDF su ponovo napravljeni. Pregled je tražio i da ovaj dokument ne tvrdi završni pregled koji se još nije desio, pa je taj red označen kao u toku (odluka R29: ispravke koda nađene prolazom ulaze u tu rundu).
- **Završni pregled (Fable 5.2, upit 39).** Na stanju `89c0f55`: ocena „sa ispravkama”, 0 Critical, 6 Important (crteži biljaka po `id % 6` ne odgovaraju biljkama; sve recenzije 4–5 pa filter ocene ništa ne sužava; brzi odgovor „kancelarija” daje 0 pogodaka; spisak upita u ovom dokumentu staje na 35 i pominje R1–R28; dva recepta u `ODBRANA.md` nepotpuna; mockup, favicon i skripte bez bloka), oko 17 Minor i trijaža odloženih sitnih nalaza. Ispravke (upit 40, commit-i `0161c38..1e1f7ae`; 153 testa po izveštaju) i ponovni pregled (upit 41): svi nalazi ispravljeni, bez novih Critical/Important; preostali nalazi o dokumentima ušli su u Zadatak 14 (R30). Provera kontrolora u pregledaču: crteži se slažu sa biljkama, filter ocene daje 12/9/0 za ocene 3/4/5, brzi odgovori rade, potvrda i fokus u korpi.
- **Zadatak 11 (demo nalozi, sudo otvoren, indikator).** Provera u pregledaču: panel je otvoren pri učitavanju, zatvaranje se pamti; lista sa četiri naloga. Nađeno: pozdrav se pojavljuje dvaput (efekat nije idempotentan u StrictMode-u), indikator jedva vidljiv (tamni potezi na zelenom dugmetu), lista naloga bez imena i pogrešan opis korpe. Pregled: 1 Important (lista naloga iz statičkih podataka, stariji podaci prikazuju naloge koji ne mogu da se prijave). Jedna runda (5 ispravljeno): migracija starih podataka u `ucitaj()`, lista iz stanja, indikator pored dugmeta sa vidljivim bojama, jedan pozdrav, Escape zatvara panel samo kad je fokus u panelu (R36). Ponovna provera u pregledaču potvrdila ispravke; stanja „razmišlja” i „nova poruka” nisu viđena u pregledaču (pravila odgovaraju odmah), pokrivena su testovima.
- **Zadatak 12 (srpski i engleski, interfejs i podaci).** Provera u pregledaču: prekidač menja jezik i `lang`, naslovi i tekstovi na svim stranicama prelaze na engleski bez srpskih reči (pretraga regularnim izrazom), isti filter u adresi radi na oba jezika. Nađeno: temperatura i visina tri biljke ostale na srpskom. Pregled: usklađeno, bez Critical/Important; sitni nalazi (neiskorišćeni izvozi, `mnozina.ts` u pogrešnom folderu, `lang` u `index.html`) ispravljeni u poseban commit pre Zadatka 13.
- **Zadatak 13 (sudo na dva jezika).** Provera kontrolora skriptom nad pravim katalogom (engleski i srpski tok do rezervacije) i u pregledaču: odgovori su na jeziku interfejsa, promena jezika usred razgovora ostavlja stare poruke kakve su bile. Nađeno: link „otvori biljku” u staroj engleskoj poruci ostaje srpski. Pregled: usklađeno, bez Critical/Important, sitni nalazi (jezik poruke u `lang`, filter imena na oba jezika, duplikat `nazadIIspocetka`, zastareo opis u zaglavlju `korak.ts`, slaba provera u `ollama.test.ts`) preneti u Zadatak 14.
- **Zadatak 14 (završna dokumentacija).** Zasebni izvršilac je ispravio sitne nalaze Zadatka 13 (`filtrirajBiljke` premešten u `PlantService` sa testom, `lang` i tekst veze po jeziku poruke), u svaki blok `AI USE DISCLOSURE` dodao napomenu „(grana razvoj)”, prilagodio `scripts/snimci.mjs` rečnicima oba jezika, napravio 22 snimka (20 srpskih i 2 engleska) i 3 engleska snimka za portfolio, proverio čistu konzolu na svim stranicama oba jezika (0 grešaka) i ponovo napravio `Dokumentacija.pdf` (23 strane, po jedna slika na svakoj posle naslovne). Dopunjeni su `ODBRANA.md`, `README.md`, `PORTFOLIO.md`, ovaj dokument i dodat `PROCES.md`. Pregled ovog zadatka radi se posle izveštaja i nije upisan.

### Odluke kontrolora (R1–R36)

- **R1** `git init` i prvi commit dokumenata dizajna pre Zadatka 1, da paketi za pregled postoje od početka.
- **R2** Upiti se numerišu uzastopno kroz ceo projekat i čuvaju se pre slanja.
- **R3** Blok `AI USE DISCLOSURE` ide na svaki fajl sa kodom (`.ts`, `.tsx`, `.css`, `.js`, `.mjs`, `.html`); JSON je izuzet; stavke (3) i (4) se osvežavaju u Zadatku 10.
- **R4** Neizmenjeni fajlovi Vite šablona navode se kao izlaz šablona, ne AI izlaz.
- **R5** Probne biljke u testovima imaju id 1, 2 i 3, jer tako na njih upućuju testovi Zadataka 3 i 8.
- **R6** `mnozinaOcena` je u `src/components/mnozina.ts` (čista funkcija), jer plan imenuje samo test.
- **R7** `namera.ts` sme da koristi `sessionStorage` (izuzetak od pravila o čistim servisima, plan to izričito navodi).
- **R8** Zadatak 5 pravi dijalog rezervacije samo za prijavljene, a put za goste popunjava Zadatak 6.
- **R9** `prepoznajOllamom` baca grešku (vreme, status, neispravan JSON, nepoznata namera), a `ChatService` je hvata i vraća se na pravila.
- **R10** Razgovor agenta se resetuje kad `vratiDemo` poveća `demoEpoha`.
- **R11** Snimci ekrana prave se Node skriptom bez novih paketa preko Chrome DevTools protokola; PDF štampom u Chrome-u.
- **R12** Testovi rade u Vitest okruženju `node`; skladište se zamenjuje u testu; bez jsdom i testing-library (nisu na spisku dozvoljenih zavisnosti).
- **R13** Stavka (1) bloka navodi stvarno korišćene modele (Opus 5.5 i Sonnet 5.5), jer Sonnet podagenti pišu i pregledaju kod.
- **R14** Zamenski test `src/dim.test.ts` ostaje (plan ga traži).
- **R15** `oxlint` i skripta `lint` prihvaćeni kao izlaz šablona.
- **R16** Fajlovi kojima je u Zadatku 2 menjana samo linija alata ne dobijaju putanju novog upita u stavci (2).
- **R17** `probneBiljke.ts` (zajedničke probne biljke za testove) prihvaćen umesto dupliranja u testovima.
- **R18** Rečenica „(običnim jezikom: …)” u svakom opisu ostaje, jer dizajn traži običan naziv uz žargon.
- **R19** Korisničko ime se ne menja u profilu (vezano je za rezervacije i prijavu).
- **R20** Provera oblika elemenata sačuvanih nizova ušla je u rundu ispravki Zadatka 3, jer plan traži da pokvaren `localStorage` ne sme da ruši aplikaciju.
- **R21** Tri sitna nalaza ušla su u ispravke Zadatka 4: stabilni identiteti funkcija konteksta, korisnik posle registracije čita se iz sačuvanog, tajmer obaveštenja staje dok je pod mišem ili fokusom.
- **R22** Funkcije konteksta čitaju stanje preko ref-a, pa radnja posle prijave (rezervacija gosta, nastavak agenta) ide u efekat tek kad je aktivni korisnik postavljen.
- **R23** Zajednička čista funkcija za pravilo dodavanja posle prijave (sa testovima), stroža provera količine i fokus greške prijave ušli su u ispravke Zadatka 6.
- **R24** Detalji prepoznavanja agenta koje plan ostavlja otvorenim (reči na granici reči, godina nije cena, „nađi” bez kriterijuma traži kriterijum, „nazad” vraća jedan korak) dati su u zadatku 8.
- **R25** Gubitak fokusa posle premeštanja stavke ušao je u ispravke Zadatka 7; sopstvena ocena se prikazuje kao „Vaša ocena: N / 5”.
- **R26** `sledeciKorak` dobija neobavezan peti parametar `imeKorisnika`, stanje agenta pamti prethodne filtere, odgovori navode aktivne kriterijume, a Ollama ne sme da proizvede potvrdu, količinu ni preuzimanje.
- **R27** `.gitattributes` (`* text=auto eol=lf`) i normalizacija završetaka redova, jer su Windows alati stalno unosili CRLF.
- **R28** Oznake commit poruka sa Sonnet 5.5 na podagentskim commit-ima prihvaćene kao tačne; povratak na stranicu posle prijave iz panela i veza „Otvori korpu” samo kad rezervacija uspe ušli su u ispravke Zadatka 9.
- **R29** Ispravke koda nađene prolazom Zadatka 10 (polje datuma, dugmad profila, naslov stranice) ulaze u rundu ispravki Zadatka 10, a posle njih se snimci i PDF prave ponovo.
- **R30** Redosled posle završnog pregleda: (1) jedan talas ispravki koda i podataka bez dokumenata, (2) Zadatak 11, (3) Zadatak 12, (4) Zadatak 13 pa Zadatak 14 pravi sve dokumente, snimke i PDF jednom, da se ne rade dvaput.
- **R31** R19 ostaje (korisničko ime se ne menja); `ODBRANA.md` navodi razlog.
- **R32** Iz završnog pregleda ispravljeni su: automatska potvrda agenta samo posle prijave koja je tražena pri potvrdi, „Poništi” vezan za sopstveno brisanje, razmak uz polje za potvrdu, filteri koji nisu tekst primenjuju se odmah, pozdrav usred naručivanja, „nazad” iz izbora biljke vraća rezultate, „od/do 2025” kao godina, objašnjenje obrnutog opsega cene, onemogućena polja u dijalogu rezervacije, posebna poruka za praznu prijavu, „sezona” → „sezonska” i trijažne stavke (fokus posle brisanja poslednje stavke, datumi jedan ispod drugog, zastarela namera prijave).
- **R33** Grana `master` preimenovana u `razvoj` (cela istorija i proces); na kraju se pravi čista `main` bez procesnih fajlova, po jedan commit po izdanju, sa porukom koja imenuje commit sa `razvoj`. Disclosure stavka (2) navodi granu. Ništa se ne objavljuje.
- **R34** Posle završnog talasa „do 2000” je postalo datum (godina), a verovatnije je cena; Zadatak 13 sužava pravilo: godina je samo 2020–2035 i nikad ispred „din/dinara/rsd”.
- **R35** Srpska i engleska verzija je dodatni zadatak po zahtevu autora (zamenjuje ograničenje plana „jezik interfejsa je srpski”): rečnici sa istim ključevima (Zadatak 12), agent razume oba jezika uvek i odgovara na jeziku interfejsa (Zadatak 13).
- **R36** Stariji sačuvani podaci se dopunjuju u `ucitaj()` (nedostajući demo nalozi i njihove rezervacije), lista naloga na prijavi čita se iz stanja, indikator se pomera pored dugmeta (autor: „pored sudo”) sa vidljivim bojama, dupli pozdrav i ispravka da Escape zatvara panel samo kad je fokus u panelu ušli su u ispravke Zadatka 11.

## 4. Koji delovi dizajna su oblikovani uz AI i u kojoj meri

Po odeljku „Poreklo ideja” u `DIZAJN.md`, uz dopune o izvođenju.

| Deo | Ko je šta radio | Meri AI uticaja |
|---|---|---|
| Tema | zadata (prototip prodavnice biljaka) | nije AI |
| Publika (ljudi koji sede za računarom: programeri, gejmeri) | autor | nije AI |
| Tehnološki pravac (React + Vite + TypeScript) | AI iznosi mogućnosti, autor bira | AI predlog, autorova odluka |
| Spajanje sa biljkama, „biljka kao komponenta”, imena Rootkit i sudo | predlog AI, izbor autora | AI je izmislio koncept; sporazum to označava kao ograničenu upotrebu (⚠) |
| Tri vizuelna pravca i izbor B | AI crta tri pravca, autor bira | AI izrada pravaca, autorov izbor |
| Terminalski panel agenta | predlog AI, odobrio autor | AI predlog |
| Oblik agenta (pravila + Ollama po izboru) | predlog AI, odobrio autor | AI predlog |
| Spisak i tekstovi 12 biljaka, recenzije, crteži | AI (dizajn to izričito prepušta piscu koda) | u celini AI; recenzije i opisi su izmišljeni za prototip |
| Tačne boje, razmaci, raspored fajlova i komponenti, tekstovi poruka, ključne reči agenta | AI (prepušteno piscu koda) | u celini AI |
| Odluke o tumačenju zadatka (rang cene, zbir samo za „rezervisano”, status „otkazano”, dugme „demo: označi kao pristiglo”) | AI predlaže u dizajnu, autor odobrava | AI predlog označen kao odluka u dizajnu |
| Srpska i engleska verzija (rečnici, engleski tekstovi biljaka i recenzija, engleska pravila agenta) | autor traži i bira obim, AI piše | zahtev autora; prevod i tekstovi u celini AI |
| Demo nalozi, indikator agenta, panel otvoren po podrazumevanju | autor traži, AI osmišljava i piše | zahtev autora; izvođenje AI |
| Sav kod i testovi | AI izvršioci uz pregled AI pregledača | u celini AI; autor ga čita i objašnjava preko `ODBRANA.md` |

Ekrani na srpskom i engleskom, četiri demo naloga i indikator agenta nastali su po zahtevima autora iz odeljka 2.3; ko je šta predložio navedeno je tamo.

Autorstvo po sporazumu (str. 7) znači da autor mora moći da pročita, razume, objasni i izmeni rezultat. Za to služi `ODBRANA.md`: stavka zadatka → fajl i funkcija, objašnjenje agenta, šest izmena koje profesor može da zatraži i gde se prave.

## 5. Refleksija (autor, 100–200 reči)


# IČR semestralni projekat — Rootkit (dizajn)

Datum: 2. 12. 2026. Status: odobreno 2. 12. 2026. (agent: oblik sa vežbi uz Ollamu kao dodatak; panel agenta je tamni terminal).

Izvor zahteva: `_teams/Interakcija covek-racunar/Class Materials/Ispit i tema semestralnog projekta/2026/ICR tema za semestralni projekat 2026.pdf`. Gde se ovaj dokument i zadatak razlikuju, važi zadatak.

## Šta pravimo i zašto

Prototip korisničkog interfejsa digitalne prodavnice biljaka (60 poena, radi se samostalno). Prodavnica se zove **Rootkit** i namenjena je ljudima koji sede za računarom: programerima i gejmerima. Biljke se biraju prema uslovima na radnom stolu, a svaka je predstavljena kao komponenta sa specifikacijom. Agent se zove **sudo**, simbol mu je `>_`.

Ocenjuje se upotrebljivost interfejsa (heuristike H1–H10 sa predavanja), ne pozadinska logika. Zato je glavni kriterijum: svaka funkcija iz zadatka je vidljiva, razumljiva i daje povratnu informaciju.

## Ciljevi

- Pokriti svaku stavku zadatka (tabela „Zadatak → ekran” ispod).
- Prototip koji radi bez servera i baze: podaci su u pregledaču.
- Kod koji autor ume da objasni (`ODBRANA.md`: gde je koja stavka zadatka u kodu i kako radi) i prijava korišćenja AI po sporazumu (odeljak „AI”).
- PDF dokumentacija: jedna stranica po ekranu, ispod slike opis funkcije.

## Šta ne pravimo

- Server, bazu, pravo plaćanje, slanje mejlova, pravu isporuku.
- Rasa, i Ollama kao obavezan deo: agent mora da radi bez ikakvog servera (zadatak dozvoljava „unapred definisano stablo dijaloga”). Ollama je samo dodatak koji se uključuje.
- Prikaz za telefon kao poseban dizajn. Uređaj je laptop; stranice se ne smeju raspasti na užem prozoru, ali se ne optimizuju za telefon.
- Proizvode koji nisu biljke (senzori, Raspberry Pi).

## Šta bi bio neuspeh

- Stavka zadatka koja postoji u kodu, a korisnik je ne može naći bez objašnjenja.
- Kod predat bez prijave korišćenja AI. Sporazum: neprijavljivanje „smatra se kršenjem politike akademskog integriteta”.
- Tema „biljka kao komponenta” koja otežava razumevanje (žargon bez običnog naziva pored).

## Razmatrani pristupi

**Tehnologija**
1. **React + Vite + TypeScript — izabrano (korisnik).** „Ispit_informacije2026.pdf” izričito dozvoljava „Angular, React, Vue ili druga”. Alat (Vite, TypeScript) je isti kao na ovogodišnjim vežbama, samo je okvir drugi.
2. Vue 3 + Vite — tako su rađene ovogodišnje vežbe (`pkresoja/interakcija-covek-racunar-2026`); pitanja na odbrani bi najviše ličila na taj kod.
3. Angular 20 — prošlogodišnje vežbe; šablon u Teams folderu „Вежбе - 2025-26” je odatle.
4. Čist HTML/CSS/JS — bez instalacije, ali se navigacija i zajedničko stanje pišu ručno.

**Agent**
1. **Oblik kao na vežbama, prepoznavanje pravilima, Ollama po izboru — izabrano (predlog AI, korisnik odobrio).** Na vežbama `ChatService.handleUserInput` šalje poruku Ollami, koja vraća nameru kao JSON, a kod aplikacije prikazuje rezultat. Mi zadržavamo isti oblik, ali nameru podrazumevano prepoznaju naša pravila (stablo dijaloga), pa prototip radi bez servera i isto svaki put. Ollama je zamenljiv prepoznavač koji se uključuje u podešavanju.
2. Samo Ollama — kao na vežbama, ali zavisi od servera i daje nepredvidive odgovore na odbrani.
3. Samo stablo dijaloga, bez oblika sa vežbi — radi, ali kod ne liči na ono što je rađeno na času.

**Izgled** (uzor: `mockup-izgled.html`)
1. **B, Tehnički list — izabrano (korisnik).** Svetla podloga, specifikacija kao tabela, biljka na milimetarskom papiru.
2. A, Terminal — najjači karakter, slabija čitljivost dugog teksta.
3. C, Moderna tamna — čitljiva, ali opšta.

Stranice su u stilu B, a **panel agenta je tamni terminal iz pravca A** (zeleno na crnom, `sudo>` ispred poruka) — predlog AI, korisnik odobrio.

## Ograničenja

- Projekat se pravi sa `npm create vite@latest` (šablon `react-ts`). Zavisnosti: `react`, `react-dom`, `react-router-dom`; za testove `vitest`. Bez biblioteka za izgled (Bootstrap, Tailwind, gotove komponente); CSS se piše ručno. Svaka dodatna zavisnost traži odobrenje korisnika.
- Na računaru je Node 26.14.0 i npm 11. Ako instalacija ili pokretanje ne rade na toj verziji, projektna sesija staje i pita korisnika. Ne instalira ništa globalno sama.
- Raspored koda prati vežbe: `src/models/` (tipovi), `src/services/` (`PlantService`, `UserService`, `ChatService`), `src/views/` (stranice), `src/components/`. Servisi su obični moduli sa funkcijama nad `localStorage`; React komponente ih čitaju preko jednog konteksta sa `useReducer`, da se zaglavlje i korpa osvežavaju zajedno.
- Samo funkcijske komponente i hook-ovi; bez klasa.
- Jezik interfejsa i dokumentacije: srpski, latinica. Imena u kodu: srpski bez dijakritika, kao u ostalim projektima.
- Sve slike biljaka su sopstveni SVG crteži (kao na mockupu), bez tuđih fotografija.

## Podaci

```ts
Biljka { id, sifra, naziv, opis, sadnja, nega: string[], tipovi: string[], ciljneGrupe: string[],
         datumProizvodnje, cena, spec: { svetlo: 1..5, voda: 1..5, temperatura, visina }, recenzije: Recenzija[] }
Recenzija { autor, datum, ocena: 1..5, tekst }
Rezervacija { id, biljkaId, kolicina, preuzimanje: "dostava" | "licno", napomena,
              status: "rezervisano" | "pristiglo" | "otkazano", recenzija?: { ocena: 1..5, tekst }, datum }
Korisnik { ime, prezime, email, telefon, adresa, omiljeneVrste: string[], korisnickoIme, lozinka }
```

- **12 biljaka** unapred unetih (zadatak traži najmanje 10), svaka sa 2–4 recenzije. Tipovi mešaju obične (sobna, baštenska, rezano cveće, sezona, podneblje) i uslove na stolu (malo svetla, suv vazduh, retko zalivanje). Ciljne grupe: početnik, kancelarija, soba bez sunca, iskusan, poklon.
- Prosečna ocena i broj ocena se **računaju iz recenzija** biljke (brojevi na mockupu su samo ilustracija).
- `spec.svetlo` i `spec.voda` (1–5) se prikazuju kao merač i tekst po jednoj zajedničkoj tabeli (npr. voda 1 = „na 2–3 nedelje”, 5 = „svaki dan”); tabelu piše graditelj.
- Rang cene: niži (do 1.000 RSD), srednji (1.000–2.500), viši (preko 2.500). Zadatak kod agenta traži „(rang) cena”, pa agent ispisuje i cenu i rang — *odluka o tumačenju.*
- Omiljene vrste u profilu biraju se iz spiska svih tipova biljaka (više izbora, bar jedan pri registraciji).
- Prijava je korisničkim imenom i lozinkom. Lozinka se čuva u `localStorage` kao običan tekst, jer je ovo prototip bez servera.
- Jedan unapred unet **demo nalog** sa rezervacijama u sva tri statusa, da se sve funkcije vide odmah. Podaci za prijavu demo naloga stoje ispisani na stranici prijave.
- Biljke su lokalni podaci (`src/data/biljke.ts`); profesorov API sa vežbi daje filmove i ne koristi se. `PlantService` ima metode nalik `MovieService` sa vežbi (sve biljke, jedna po id-u, pretraga).
- Stanje (korisnici, prijava, rezervacije, nove recenzije) drže servisi i čuvaju ga u `localStorage`. Dugme „Vrati demo podatke” u podnožju briše sve i vraća početno stanje.

## Ekrani

| Putanja | Ekran | Šta se na njemu radi |
|---|---|---|
| `/` | Početna | istaknute biljke, ulaz u pretragu, poziv „Pitaj sudo” |
| `/katalog` | Katalog | lista svih biljaka i pretraga po sedam kriterijuma, svaki posebno |
| `/biljka/:id` | Biljka | sva polja iz zadatka, recenzije, „Rezerviši” |
| `/korpa` | Korpa rezervacija | stavke po statusu, ukupna cena, izmena, otkazivanje, brisanje, ocenjivanje |
| `/prijava` | Prijava | prijava, link ka registraciji |
| `/registracija` | Registracija | svi podaci profila, obavezni |
| `/profil` | Profil | pregled i izmena podataka, omiljene vrste, odjava |
| (panel) | sudo | otvara se sa svakog ekrana dugmetom u zaglavlju i prečicom |

Zaglavlje je isto na svim ekranima: logo, polje za brzu pretragu po nazivu, Katalog, Korpa (broj „rezervisanih” stavki, samo kad je korisnik prijavljen), Profil ili Prijava, dugme sudo. Putanja iznad sadržaja je kratka: „Katalog / naziv biljke”.

**Pretraga (katalog).** Sedam kontrola, svaka radi i sama: naziv (tekst), opis uključujući sadnju i negu (tekst), tip (izbor više oznaka), ciljna grupa (izbor), datum proizvodnje (od–do), cena (od–do), recenzije (najmanja prosečna ocena i tekst koji se traži u recenzijama). Više izabranih tipova znači „bilo koji od njih”; različiti kriterijumi se sabiraju („i jedno i drugo”). Svaka kartica u katalogu ima „Rezerviši”. Aktivni filteri se vide kao oznake koje se pojedinačno uklanjaju; „Obriši sve”. Prazan rezultat daje poruku i predlog šta da se promeni.

**Rezervisanje.** „Rezerviši” (sa kartice, sa stranice biljke) otvara mali dijalog: količina (podrazumevano 1), preuzimanje (podrazumevano dostava, uz prikaz adrese iz profila), napomena. Ako ista biljka već postoji u korpi kao „rezervisano”, povećava se količina te stavke i korisnik se o tome obaveštava.

**Stavka korpe prikazuje** sve iz zadatka: naziv, opis sa sadnjom i negom (skraćeno, sa „prikaži sve”), tip, ciljnu grupu, datum proizvodnje, cenu, status i ocenu; uz to količinu, preuzimanje i napomenu.

**Pravila korpe** (iz zadatka, sa dopunama označenim kao odluka):
- „rezervisano”: mogu se menjati količina, način preuzimanja i napomena; može se otkazati (prelazi u „otkazano”) — *odluka: zadatak navodi status „otkazano”, a ne kaže kako nastaje.*
- „pristiglo”: može se obrisati iz korpe i oceniti (1–5 i tekst), jednom po stavci; ocena se čuva u stavci i dodaje u recenzije biljke pod imenom iz profila („Ime P.”).
- „otkazano”: samo se prikazuje.
- Ukupna cena sabira stavke u statusu „rezervisano” (cena × količina) i tako je i označena: „Ukupno za rezervisano” — *odluka.*
- Pošto nema servera, uz svaku „rezervisanu” stavku stoji kontrola jasno označena kao „demo: označi kao pristiglo”, da se ocenjivanje i brisanje mogu pokazati — *odluka.*
- Brisanje i otkazivanje traže potvrdu; posle brisanja se nudi „Poništi”.

**Prijava.** Gost gleda katalog, biljke i recenzije. „Rezerviši” i „Korpa” bez prijave vode na prijavu sa objašnjenjem, a posle prijave vraćaju korisnika tamo gde je bio i dovršavaju rezervaciju. Posle rezervacije: obaveštenje sa linkom „Otvori korpu”.

**Ocene.** Pet listića uz broj i broj ocena („4,6 / 5 (23 ocene)”). Ista komponenta svuda.

## Agent sudo

- Panel sa desne strane, otvara se i zatvara bez gubitka razgovora. Razgovor se drži u memoriji: preživljava prelazak između ekrana i prijavu, a gubi se osvežavanjem stranice i na „Vrati demo podatke”.
- U odgovoru agenta cena se ispisuje sa rangom, npr. „1.290 RSD (srednji rang)”.
- Ulaz je `ChatService.handleUserInput(poruka)`, kao na vežbama. Radi u dva koraka: (1) **prepoznavač** pretvara poruku u nameru sa parametrima, npr. `{ intent: "search", kriterijum: "cena", do: 1000 }`; (2) čista funkcija `sledeciKorak(stanje, namera, biljke) → { stanje, odgovori }` odlučuje šta sudo kaže. Odgovor je podatak (tekst + prilog tipa `plant_list`, `single_plant`, `create_order`), a komponenta ga prikazuje; bez `v-html`/`dangerouslySetInnerHTML`.
- Namere: `greet`, `search` (sa kriterijumom), `order`, `help`, `about_user`, `back`, `restart`, `nlu_fallback`.
- Dva prepoznavača sa istim potpisom: **pravila** (ključne reči i brzi odgovori; podrazumevan) i **Ollama** (upit kao na vežbama: poruka, spisak namera i kratak spisak biljaka; odgovor JSON). Ollama se uključuje u podešavanju agenta i traži adresu servera; ako ne odgovori ili vrati neispravan JSON, sudo to kaže i vraća se na pravila. Adresa profesorovog servera se ne upisuje u kod.
- Tok: pozdrav → izbor („Nađi biljku”, „Naruči biljku”, „Pomoć”).
- **Pretraga kroz dijalog** po istih sedam kriterijuma: sudo pita po čemu se traži ili prepoznaje ključne reči u slobodnom tekstu (npr. „malo svetla”, „do 1000”, „za početnike”); ispod svake poruke su brzi odgovori, pa se sve može i bez kucanja.
- **Odgovor** za svaku nađenu biljku: naziv, kratak opis, tip, ciljna grupa, datum proizvodnje, cena, prosečna ocena i broj ocena, i link „otvori biljku” koji vodi na `/biljka/:id`. Više pogodaka: do tri, sa „Još predloga”.
- **Naručivanje kroz dijalog**: izbor biljke → količina → način preuzimanja → potvrda → rezervacija ulazi u korpu. Ako korisnik nije prijavljen, sudo to kaže i daje link na prijavu; razgovor se nastavlja posle prijave.
- Nerazumljiv unos: sudo kaže da nije razumeo i nudi iste brze odgovore; „nazad” i „ispočetka” rade u svakom koraku.

## Heuristike — kako ih dizajn pokriva

| | Heuristika | Gde se vidi |
|---|---|---|
| H1 | vidljivost stanja | broj u korpi, statusi u boji i tekstom, obaveštenja posle svake akcije, aktivni filteri |
| H2 | jezik korisnika | uz tehnički naziv uvek stoji običan („Zalivanje: na 2–3 nedelje”) |
| H3 | kontrola i sloboda | „Poništi” posle brisanja, „nazad”/„ispočetka” kod agenta, zatvaranje panela bez gubitka |
| H4 | doslednost | jedna komponenta za ocenu, oznaku statusa, dugme, obaveštenje |
| H5 | sprečavanje grešaka | provera polja pri unosu, potvrda za brisanje i otkazivanje, onemogućena dugmad sa razlogom |
| H6 | prepoznavanje umesto pamćenja | brzi odgovori agenta, oznake filtera, putanja do stranice |
| H7 | fleksibilnost | brza pretraga u zaglavlju, prečica za sudo, rezervacija i sa kartice i sa stranice biljke |
| H8 | minimalizam | specifikacija kao tabela, duži tekstovi u odeljcima |
| H9 | poruke o greškama | poruka kaže šta nije u redu i kako se ispravlja, pored polja |
| H10 | pomoć | „Pomoć” kod agenta i kratka objašnjenja uz filtere |

Pristupačnost: kontrast teksta najmanje 4,5:1, sve radi tastaturom, vidljiv fokus, oznake na poljima forme.

## AI — šta sporazum traži i kako se ispunjava

Izvor: `_teams/Interakcija covek-racunar/Class Materials/Sporazum o korišćenju VI.pdf` (kopija i u `Ispit i tema semestralnog projekta/2026/`). „Ispit_informacije2026.pdf”: korišćenje VI je „dozvoljeno isključivo pod uslovima definisanim u pravilima”, a pravila su u tom sporazumu. U arhivi je nacrt, verzija 1.0; konačna verzija se dogovara sa studentima, pa pre predaje proveriti da li se promenila.

- **Svaki fajl sa kodom** (str. 6, „Format prijave”): blok `AI USE DISCLOSURE` na vrhu sa alatom, upitom, načinom korišćenja i izmena izlaza i uočenim greškama; inline komentari na delovima koje je pisao AI; pasus refleksije od 50–100 reči na kraju fajla. Refleksiju piše autor.
- **Poseban dokument uz prototip** (`AI-KORISCENJE.md`): alati, svaki upit ili interakcija, kako su izlazi procenjeni i izmenjeni, koji delovi dizajna su oblikovani uz AI i koliko, refleksija o tome šta je naučeno. Refleksiju (100–200 reči, str. 6, „Zahtev za refleksiju”) piše autor.
- **Navod** po APA 7 (str. 6, „Standard citiranja”).
- **Autorstvo** (str. 7): autor mora moći da pročita, razume, objasni i izmeni rezultat. Za to služi `ODBRANA.md`.
- **Poreklo ideja**, da se navede pošteno: tema je zadata; publiku i tehnološki pravac dao je autor; spajanje sa biljkama, imena Rootkit i sudo, tri vizuelna pravca i terminalski panel agenta predložio je AI, a izabrao autor. Sporazum generisanje „čitavog koncepta projekta” uz AI označava kao ograničenu upotrebu (⚠), za koju preporučuje da se prijavi i obrazloži (str. 7, „Dobrovoljno prijavljivanje”).

## Šta se predaje

1. Izvorni kod (folder projekta, bez `node_modules`) i izgrađena verzija (`npm run build`, folder `dist/`).
2. `Dokumentacija.pdf`: jedan ekran po stranici, ispod slike opis funkcije (ne izgleda). Uključuje stanja: prazna korpa, greška u formi, potvrda brisanja, agent u pretrazi i u naručivanju.
3. `AI-KORISCENJE.md`, sa refleksijom autora.
4. Video do 5 minuta nije obavezan; ne pravi se u ovom planu.

## Provera

- Vitest testovi za čistu logiku: filtriranje po svakom kriterijumu, zbir korpe, pravila statusa, prepoznavač pravilima i `sledeciKorak` agenta.
- Ručna provera u pregledaču: svaki red tabele „Zadatak → ekran” prolazi se od početka do kraja, kao gost i kao prijavljen korisnik.

## Zadatak → ekran

| Stavka zadatka | Gde |
|---|---|
| najmanje 10 biljaka | podaci (12) |
| pretraga po 7 kriterijuma, odvojeno | Katalog |
| ručni pregled i izbor | Katalog, Početna |
| prikaz svih polja biljke i recenzija | Biljka |
| rezervacija, obaveštenje, ulazak u korpu | Biljka, Katalog, sudo |
| korpa sa svim podacima i ukupnom cenom | Korpa |
| izmena „rezervisano”, brisanje „pristiglo” | Korpa |
| ocena samo za „pristiglo” | Korpa |
| profil sa svim podacima, izmena | Profil |
| prijava ili registracija pre rezervacije i korpe | Prijava, Registracija |
| agent sa svakog ekrana, pozdrav, pretraga, link, naručivanje | sudo |

## Ostavljeno onome ko piše kod

Tačan spisak i tekstovi 12 biljaka, crteži, tačne boje i razmaci u okviru pravca B, raspored fajlova i komponenti, tekstovi poruka, ključne reči koje agent prepoznaje.

## Gde ide

`interakcija covek-racunar/Projekat/` — sopstveni git repo, React aplikacija u korenu foldera. Objavljivanje (GitHub, portfolio) samo na izričit zahtev korisnika; kad projekat bude gotov, dobija `PORTFOLIO.md`.

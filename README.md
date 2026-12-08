# rootkit

UI prototype of a plant shop for people at a desk, with a bilingual text agent (sudo). React, TypeScript.

`web` · `React` `TypeScript` `Vite` · [bok1c4.com](https://bok1c4.com/#work)

Prototip korisničkog interfejsa digitalne prodavnice biljaka za ljude koji sede za računarom (programere i gejmere). Svaka biljka je predstavljena kao hardverska komponenta, sa šifrom modela i tabelom specifikacije, a tekstualni agent **sudo** (`>_`) traži biljke i prima rezervacije. Semestralni projekat iz predmeta Interakcija čovek–računar, 2026.

Radi bez servera i baze: biljke su lokalni podaci, a nalozi, rezervacije i ocene čuvaju se u `localStorage` pregledača. Interfejs i agent rade na srpskom i engleskom (prekidač „SR / EN” u zaglavlju); agent razume oba jezika.

## Pokretanje

Potrebni su Node 26 i npm 11.

GitHub Pages: izgrađena verzija je pripremljena za projektnu stranicu pod `/rootkit/` (Vite `base`; posle gradnje se pravi i `dist/404.html`, kopija `index.html`, da dubinski linkovi poput `/rootkit/biljka/3` rade). Zato `npm run preview` služi aplikaciju na `http://localhost:4173/rootkit/`, a `npm run dev` ostaje na `http://localhost:5173/`. Objavljivanje još nije urađeno.

Izgrađena verzija (`dist/`) mora da se služi preko servera, na primer `npm run build`, pa `npm run preview`: aplikacija koristi `BrowserRouter`, pa dvoklik na `dist/index.html` (adresa `file://`) ne radi.

```
npm install
npm run dev        # razvojni server, http://localhost:5173
npm test           # Vitest: testovi čiste logike (220 testova u 20 fajlova)
npm run build      # provera tipova i izgrađena verzija u dist/ (plus dist/404.html)
npm run preview    # služi izgrađeni dist/ na http://localhost:4173/rootkit/
npm run snimci     # ponovo pravi snimke ekrana u docs/snimci/ (i en/) i proverava konzolu
```

`npm run snimci` sam gradi aplikaciju, pokreće `vite preview` na portu 4173 i instalirani Chrome bez prozora (`C:\Program Files\Google\Chrome\Application\chrome.exe`), pa ih na kraju zaustavlja. Ne koristi nijedan dodatni paket. Ako je Chrome na drugoj putanji, zadajte je promenljivom okruženja `CHROME_PUTANJA` (na primer `CHROME_PUTANJA="D:\Chrome\chrome.exe" npm run snimci`).

## Demo nalozi

Četiri naloga (lozinka je ime + `123`; svi su ispisani i na stranici prijave, dugme „Popuni” pored naloga):

| Korisničko ime | Lozinka | Korpa |
|---|---|---|
| `demo` | `demo123` | po jedna rezervacija u statusima „rezervisano”, „pristiglo” i „otkazano” |
| `marko` | `marko123` | rezervisano i pristiglo (neocenjeno) |
| `jelena` | `jelena123` | rezervisano i otkazano |
| `stefan` | `stefan123` | prazna korpa |

Dugme „Vrati demo podatke” u podnožju briše sve izmene i vraća sva četiri naloga.

## Jezik

Prekidač „SR / EN” u zaglavlju menja jezik interfejsa, podataka o biljkama i odgovora agenta; izbor se pamti u pregledaču. Agent razume srpski i engleski unos nezavisno od izbora. Poruke koje su već prikazane ostaju na jeziku na kom su napisane. Ograničenje: nazivi, tipovi, ciljne grupe i brojevi (cena, ocena, godina) rade na oba jezika, ali slobodne reči iz opisa i recenzija porede se samo sa tekstovima na jeziku interfejsa.

## Šta se gde radi

| Putanja | Ekran |
|---|---|
| `/` | Početna: najbolje ocenjene biljke |
| `/katalog` | Katalog i pretraga po sedam kriterijuma |
| `/biljka/:id` | Biljka: specifikacija, uputstvo, recenzije, „Rezerviši” |
| `/korpa` | Korpa rezervacija (samo prijavljeni) |
| `/prijava`, `/registracija` | Prijava i registracija |
| `/profil` | Profil i izmena podataka (samo prijavljeni) |
| (panel) | sudo: otvoren po podrazumevanju; dugme u zaglavlju ili Ctrl+K ga otvara i zatvara, a ikona pored dugmeta pokazuje stanje agenta |

## Struktura foldera

```
src/
  models/       tipovi (Biljka, Filter, Korisnik, Rezervacija, Namera…)
  data/         12 biljaka (srpski i engleski) i četiri demo naloga
  i18n/         rečnici sr/en za interfejs i za agenta
  services/     PlantService, UserService, ChatService, rezervacije, skladiste,
                filterUrl, stanje (reducer), namera; agent/ (pravila, korak, ollama)
  stanje/       React kontekst: Stanje (korisnici, rezervacije, obaveštenja), Agent (razgovor), Jezik
  views/        stranice
  components/   zajedničke komponente; agent/ (panel sudo)
scripts/        snimci.mjs (snimci ekrana, provera konzole), 404.mjs (rezervni 404.html za GitHub Pages)
docs/           dokumentacija.html i snimci/*.png (srpski) i snimci/en/*.png (engleski)
Dokumentacija.pdf   jedan ekran po stranici, ispod slike opis funkcije
```

## Grane i proces izrade

Repozitorijum ima dve grane. `razvoj` je cela stvarna istorija: sadrži i proces izrade, tj. `ai-log/` (doslovni upiti poslati AI agentima), `.sdd/` (dnevnik rada `progress.md`, upiti i izveštaji po zadacima), `PLAN.md`, `DIZAJN.md`, `ODBRANA.md`, `PORTFOLIO.md` i `mockup-izgled.html`. `main` je čista grana samo sa proizvodom (kod, dokumentacija, snimci, PDF, `AI-KORISCENJE.md` i `PROCES.md`). Kako je projekat nastao, korak po korak, opisano je u [PROCES.md](PROCES.md); linkovi u `AI-KORISCENJE.md` na `ai-log/` vode u granu `razvoj`.

Dokumenti uz kod: `DIZAJN.md` (dizajn), `PLAN.md` (plan izrade), `ODBRANA.md` (gde je šta u kodu, priprema za odbranu), `AI-KORISCENJE.md` (prijava korišćenja AI), `PROCES.md` (kako je projekat napravljen), `PORTFOLIO.md` (opis za portfolio, na engleskom), `mockup-izgled.html` (tri pravca izgleda); `DIZAJN.md`, `PLAN.md`, `ODBRANA.md`, `PORTFOLIO.md` i `mockup-izgled.html` postoje samo na grani `razvoj`.

## Korišćenje veštačke inteligencije

Kod, testovi, podaci i dokumentacija napisani su uz AI agente (Claude Code), a svaki fajl sa kodom počinje blokom `AI USE DISCLOSURE` i završava se praznim komentarom za refleksiju autora. Alati, spisak upita, način provere izlaza i udeo AI u dizajnu opisani su u [AI-KORISCENJE.md](AI-KORISCENJE.md).

## Agent i Ollama

Podrazumevano sudo razume poruke ugrađenim pravilima, pa radi bez ikakvog servera. Ollama je neobavezan dodatak: u panelu agenta, pod zupčanikom, upišite model i uključite „Koristi Ollamu” (podrazumevana adresa je `http://localhost:11434`). Ako server ne odgovori ili vrati neispravan odgovor, sudo to kaže i nastavlja sa pravilima.

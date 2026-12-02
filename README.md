# Rootkit

Prototip korisničkog interfejsa digitalne prodavnice biljaka za ljude koji sede za računarom (programere i gejmere). Svaka biljka je predstavljena kao hardverska komponenta, sa šifrom modela i tabelom specifikacije, a tekstualni agent **sudo** (`>_`) traži biljke i prima rezervacije. Semestralni projekat iz predmeta Interakcija čovek–računar, 2026.

Radi bez servera i baze: biljke su lokalni podaci, a nalozi, rezervacije i ocene čuvaju se u `localStorage` pregledača.

## Pokretanje

Potrebni su Node 26 i npm 11.

```
npm install
npm run dev        # razvojni server, http://localhost:5173
npm test           # Vitest: testovi čiste logike (140 testova)
npm run build      # provera tipova i izgrađena verzija u dist/
npm run snimci     # ponovo pravi snimke ekrana u docs/snimci/
```

`npm run snimci` sam gradi aplikaciju, pokreće `vite preview` na portu 4173 i instalirani Chrome bez prozora (`C:\Program Files\Google\Chrome\Application\chrome.exe`), pa ih na kraju zaustavlja. Ne koristi nijedan dodatni paket. Ako je Chrome na drugoj putanji, zadajte je promenljivom okruženja `CHROME_PUTANJA` (na primer `CHROME_PUTANJA="D:\Chrome\chrome.exe" npm run snimci`).

## Demo nalog

Korisničko ime `demo`, lozinka `demo123` (podaci su ispisani i na stranici prijave, dugme „Popuni”). Demo nalog ima po jednu rezervaciju u statusima „rezervisano”, „pristiglo” i „otkazano”. Dugme „Vrati demo podatke” u podnožju briše sve izmene.

## Šta se gde radi

| Putanja | Ekran |
|---|---|
| `/` | Početna: najbolje ocenjene biljke |
| `/katalog` | Katalog i pretraga po sedam kriterijuma |
| `/biljka/:id` | Biljka: specifikacija, uputstvo, recenzije, „Rezerviši” |
| `/korpa` | Korpa rezervacija (samo prijavljeni) |
| `/prijava`, `/registracija` | Prijava i registracija |
| `/profil` | Profil i izmena podataka (samo prijavljeni) |
| (panel) | sudo: dugme u zaglavlju ili Ctrl+K |

## Struktura foldera

```
src/
  models/       tipovi (Biljka, Filter, Korisnik, Rezervacija, Namera…)
  data/         12 biljaka i demo nalog
  services/     PlantService, UserService, ChatService, rezervacije, skladiste,
                filterUrl, stanje (reducer), namera; agent/ (pravila, korak, ollama)
  stanje/       React kontekst: Stanje (korisnici, rezervacije, obaveštenja), Agent (razgovor)
  views/        stranice
  components/   zajedničke komponente; agent/ (panel sudo)
scripts/        snimci.mjs (snimci ekrana)
docs/           dokumentacija.html i snimci/*.png
Dokumentacija.pdf   jedan ekran po stranici, ispod slike opis funkcije
```

Uz kod stoje i dokumenti: `DIZAJN.md` (dizajn), `PLAN.md` (plan izrade), `ODBRANA.md` (gde je šta u kodu, priprema za odbranu), `AI-KORISCENJE.md` (prijava korišćenja AI), `PORTFOLIO.md` (opis za portfolio, na engleskom), `mockup-izgled.html` (tri pravca izgleda). Folder `ai-log/` sadrži doslovne upite poslate AI agentima, a `.sdd/` dnevnik rada i izveštaje po zadacima.

## Korišćenje veštačke inteligencije

Kod, testovi, podaci i dokumentacija napisani su uz AI agente (Claude Code), a svaki fajl sa kodom počinje blokom `AI USE DISCLOSURE` i završava se praznim komentarom za refleksiju autora. Alati, spisak upita, način provere izlaza i udeo AI u dizajnu opisani su u [AI-KORISCENJE.md](AI-KORISCENJE.md).

## Agent i Ollama

Podrazumevano sudo razume poruke ugrađenim pravilima, pa radi bez ikakvog servera. Ollama je neobavezan dodatak: u panelu agenta, pod zupčanikom, upišite model i uključite „Koristi Ollamu” (podrazumevana adresa je `http://localhost:11434`). Ako server ne odgovori ili vrati neispravan odgovor, sudo to kaže i nastavlja sa pravilima.

# Izveštaj: ispravke posle drugog završnog pregleda (upit ai-log/56)

Grana `razvoj`, četiri commit-a (kod, Pages, snimci i PDF, dokumenti). Ništa nije objavljeno.

## Deo 1: kod
1. Okvir „Samo za demonstraciju” u korpi: `src/styles.css`, `.demo-stavka` ima `flex-direction: row; align-items: center`, a `> div` `flex: 1 1 auto`; lista demo naloga na prijavi (`.demo-okvir ul`) ne menja se. Provera: snimak 12 (nema praznog prostora).
2. Cene: `src/services/agent/pravila.ts`, u regularnim izrazima „do” i „od” dodato „jeftinije/jeftinija/manje/niže od”, „cheaper than” (cenaDo) i „skuplje/više od”, „more expensive than” (cenaOd); izvršavaju se pre golog „od N”. Testovi u `pravila.test.ts` (srpski i engleski, „more” ostaje namera `more`).
3. `src/views/Katalog.tsx` koristi `filtrirajBiljke`. Test za naziv na oba jezika već postoji (`PlantService.test.ts`, „filtrirajBiljke: naziv se traži na srpskom i engleskom”).
4. Slobodne reči (opis, recenzija) ostaju kako jesu; ograničenje je opisano u ODBRANA, README, PORTFOLIO i na strani 23 PDF-a.
5. `korak.ts`: tačka se dodaje samo ako opis filtera već ne završava tačkom.
6. `src/stanje/Agent.tsx`: automatska potvrda šalje `agentRecnici[jezik].brzi.da`.
7. `pravila.ts`: „ili više / or more / and up” iza ocene je deo ocene, novo pravilo „N stars/zvezdica”; „name/naziv” ne prihvata „is, for, of, and, about, the, a, an” kao naziv; `NADIMCI` (kaktus → Mamilarija, id 6). Testovi u `pravila.test.ts`.
8. `Agent.tsx`: efekat na promenu jezika zamenjuje pozdrav (i brze odgovore) kad je jedina poruka. React deo nije jedinično testiran (bez jsdom); logika je izvedena iz postojeće funkcije `pozdrav(jezik)`.
9. Navodnici recenzije iz rečnika (`stavka.navodnici` u `sr.ts` i `en.ts`, `StavkaKorpe.tsx`); podnožje „Vraćaju se demo nalozi”; EN rang „low/mid/high range” svuda (`en.ts`, `agent.en.ts`); promenljiva tajmera u `Obavestenja.tsx` preimenovana u `tajmer`.
10. `marko-2`: uklonjena recenzija iz demo rezervacije (jednostavnije od upisa u recenzije biljke, koje bi tražile i engleski tekst); `demo.test.ts` prilagođen (nijedna demo rezervacija nema recenziju). README i ODBRANA ažurirani.

## Deo 2: Pages (R39)
11. `vite.config.ts`: `base: command === 'build' || isPreview ? '/rootkit/' : '/'` (`isPreview` je potreban, jer `vite preview` ima `command: 'serve'`); `index.html` favicon `%BASE_URL%favicon.svg`; `main.tsx` `basename={import.meta.env.BASE_URL}`; `scripts/404.mjs` + `postbuild`; `scripts/snimci.mjs` osnova `/rootkit`.
12. Provera: `npm run build`, `dist/404.html` identičan sa `dist/index.html` (cmp); `vite preview --port 4199`: `/rootkit/`, `/rootkit/katalog?tip=sobna`, `/rootkit/biljka/3` vraćaju aplikaciju (naslov „Poto — Rootkit”), favicon i CSS sa `/rootkit/assets/…` 200 sa ispravnim tipovima, navigacija klikom radi (`/rootkit/biljka/1`). Konzola čista na svim stranicama (`npm run snimci`, 0 grešaka u oba jezika). Server zaustavljen.

## Deo 3: snimci i PDF
13. `npm run snimci` (22 + 3 snimka, konzola čista); pogledani 12 (nema praznog prostora) i 22-en. PDF ima 23 strane (naslovna + 22), po jedna slika na svakoj posle naslovne. `docs/dokumentacija.html`: `lang="sr-Latn"`, ograničenje na strani 22 (PDF strana 23). Naslovna strana zadržava „Ime i prezime, broj indeksa”.

## Deo 4: dokumenti
14. `AI-KORISCENJE.md`: svih 56 upita sa kolonom Model, red 57 „u toku”, R1–R39, ishod pregleda Zadatka 14, prvi i drugi završni pregled, linkovi označeni kao važeći samo na grani `razvoj`; §5 prazan.
15. `PROCES.md`: sve brojke osvežene (snapshot `cabda86`).
16. `ODBRANA.md`: recept 4 ispravljen (`bezPromene(stanje, biljke, jezik, a.radnoVreme)`, ključevi u `agent.sr.ts`/`agent.en.ts`); ostali recepti proveravani prema trenutnim potpisima (`promeni`, `oznaciPristiglo`, `oznakaKriterijuma`, `ocistiFilter`, `BEZ_PARAMETARA`, `JEZICI`); ograničenje oba jezika dodato u ODBRANA §2, README, PORTFOLIO, PDF.
17. `README.md` (napomena o Pages), `PORTFOLIO.md` (linkovi „posle objavljivanja”, brojke).
18. Blokovi: `Obavestenja.tsx`, `Jezik.tsx` (4), `Korpa.tsx` (4); svaki dodirnut fajl ima `ai-log/56-zavrsni-2-ispravke.md (grana razvoj)` u (2). `REFLEKSIJE-SPISAK.md` ažuriran (Korpa, vite.config, novi `scripts/404.mjs`, 92 fajla).

## Završne provere
- `npm test`: 20 fajlova, 220 testova prolazi (215 + 5 novih).
- `npm run build`: u redu (83 modula), `postbuild` pravi 404.html.
- `npm run lint`: 9 upozorenja (ista kao ranije, bez novih grešaka).
- Provera blokova: 91 praćenih fajlova sa kodom (bez `mockup-izgled.html`) ima četiri stavke bloka i završava se praznim komentarom za refleksiju.

## Napomene
- `.sdd/progress.md` je izmenjen u radnom folderu mimo ovog zadatka (kontrolor); nije commit-ovan.
- Prva provera preview servera pogodila je stari server na istom portu (pre dodavanja `isPreview`); ponovljena posle zaustavljanja.

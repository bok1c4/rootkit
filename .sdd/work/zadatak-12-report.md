# Zadatak 12: izvestaj (izvrsilac)

Status: DONE_WITH_CONCERNS

## Sta je napravljeno
- `src/i18n/sr.ts`, `en.ts` (tip `Recnik = typeof sr`, `en: Recnik`), `index.ts` (`Jezik`, `recnici`, `poruka`, `oznakaTipa`, `oznakaGrupe`, `poredjajPoOznaci`).
- `src/stanje/Jezik.tsx`: `JezikProvider` / `useJezik()` (`{ jezik, t, promeni }`), izbor u `localStorage` pod `rootkit_jezik` (`ucitajJezik` / `sacuvajJezik` u `skladiste.ts`, van `KLJUCEVI`, pa "Vrati demo podatke" ne menja jezik), `document.documentElement.lang` = `sr-Latn` / `en`.
- Prekidac SR / EN u zaglavlju (`role="group"`, `aria-label="Jezik / Language"`, `aria-pressed`, `lang` na dugmadima), stil `.jezik-prekidac`.
- Svi tekstovi u komponentama, pogledima, dijalozima, obavestenjima, podnozju i okviru panela sudo (dugmad, podesavanja, indikator, placeholder-oznaka, "sudo razmislja...", rezultat rezervacije, prazan unos, nastavak posle prijave) idu kroz `t`.
- Servisi: `validirajKorisnika`, `izmeniProfil`, `proveriKolicinu` i `Stanje.izmenaProfila` vracaju KLJUCEVE gresaka (`emailOblik`, `kolicinaOpseg`, ...), prikaz ih prevodi (`poruka(t, kljuc)`). `formatCene` / `formatDatuma` / `aktivniFilteri` / `obrnutiOpsezi` / `opisKorpe` / `tekstDodavanja` / `tekstStanja` primaju opcioni poslednji `jezik` (podrazumevano `sr`), pa potpisi i testovi iz plana ostaju vazeci. `opisKorpe` gramatika: "1 rezervisana, 2 pristigle, 5 pristiglih" (preko recnika i `oblik` iz `mnozina.ts`).
- Podaci: `src/data/biljke.en.ts` (naziv, opis, sadnja, nega, tekstovi recenzija za svih 12 biljaka), `src/services/biljkeNaJeziku.ts`; `Stanje.tsx` izlaze vec prevedene `biljke` (korisnicke recenzije ostaju na jeziku na kom su napisane). Tipovi i ciljne grupe ostaju srpski kljucevi u podacima, filteru i adresi, prikaz kroz `oznakeTipova` / `oznakeGrupe`; rang cene kroz `t.rang`. Spisak tipova/grupa se sortira po oznaci na izabranom jeziku.
- Sitni ostaci: `indikatorStanje.test.ts` zavrsava praznom REFLEKSIJOM; disclosure `Agent.tsx` (4) kaze da se `najnovije.current` i dalje pise tokom renderovanja; disclosure blokovi svih izmenjenih fajlova dopunjeni (2) i (3).

## Fajlovi
Novi: `src/i18n/{sr,en,index}.ts`, `src/i18n/recnik.test.ts`, `src/stanje/Jezik.tsx`, `src/data/biljke.en.ts`, `src/services/biljkeNaJeziku.ts` (+ `.test.ts`).
Izmenjeni: 46 fajlova (main, Stanje, Agent, skladiste, format, filterUrl, demoNalozi, rezervacije, UserService, PlantService, mnozina, indikatorStanje, sve komponente i pogledi, styles.css, testovi).
Commitovi: 40c8bfe (1/3 jezik, recnici, prekidac, servisi), 45facc3 (2/3 komponente i pogledi), 8c4b9f1 (3/3 engleski podaci). `CLAUDE.md` i `ai-log/46-...` ostali nekomitovani (kontrolor).

## TDD
RED (testovi napisani pre implementacije), `npm test`:
```
FAIL src/i18n/recnik.test.ts  Error: Cannot find module './index.ts'
FAIL src/services/biljkeNaJeziku.test.ts  Error: Cannot find module './biljkeNaJeziku.ts'
Failed Tests 12: demoNalozi (2), filterUrl (2), format (1), rezervacije (2), skladiste (3: ucitajJezik is not a function), UserService (1), indikatorStanje (1)
```
GREEN, `npm test` (pre: 17 fajlova / 169 testova):
```
 Test Files  19 passed (19)
      Tests  189 passed (189)
```
`npm run build`:
```
> tsc -b && vite build
✓ 81 modules transformed.
dist/index.html 1.10 kB | dist/assets/index-DjcpGavS.css 14.41 kB | dist/assets/index-BhAD-Jpg.js 389.90 kB
✓ built in 98ms
```
`npm run lint`: samo vec postojeci obrasci upozorenja (only-export-components, refs tokom renderovanja); jedno novo istog tipa za `Jezik.tsx` (hook izvezen uz provajder, isto kao Stanje.tsx / Agent.tsx).

## Provera u pregledacu (sopstveni headless Chrome preko CDP, `vite preview --port 4199`, zaustavljen)
- Svih 7 stranica (pocetna, katalog [+ obrnuti opsezi, prazan rezultat], biljka [+ nepostojeca], prijava, registracija, korpa, profil) na EN i SR, 1280 i 900 px, panel sudo otvoren: nema vodoravnog klizanja (scrollWidth == clientWidth); u EN nema srpskih reci/slova osim imena ljudi (Jovanovic, Petrovic...), u SR nema engleskih reci (agent-poruke iskljucene iz provere).
- Prekidac tastaturom: Tab na EN pa Enter, Space na SR prebacuje; `aria-pressed` i `lang` dokumenta prate izbor, izbor je u `rootkit_jezik`.
- Prelazak jezika zadrzava filter (adresa i oznake: "Type: indoor", "Price from: 500 RSD"), prijavu, korpu i razgovor sa sudo (broj poruka isti).
- "Reset demo data" ostavlja EN. Dijalog rezervacije na EN prikazuje poruku "Enter a whole number from 1 to 99." Konzola: bez gresaka i upozorenja.

## Samopregled i nalazi
- `.map(formatCene)` u starom testu prosledjivao je indeks kao `jezik` (TS je to uhvatio); test prepisan u `(c) => formatCene(c)`.
- `Merac` vise nema podrazumevani `naziv`, obavezan je.
- `useNastavak.ts` vise ne izvozi `OBJASNJENJA*` (prebaceno u recnik).

## Zabrinutosti
1. Agent (zadatak 13): `korak.ts`, `pravila.ts`, `ChatService` ("Ollama nije odgovorila ispravno...") i pozdrav ostaju srpski; agent dobija vec prevedene `biljke` iz konteksta, pa su u EN rezimu imena biljaka u karticama engleska a okvirni redovi ("Tip:", "Cena:") srpski, a pravila za prepoznavanje po nazivu rade na engleskom nazivu (npr. "sans" radi, "sansevierija" ne). To je ocekivano do zadatka 13.
2. Potpis `Merac` promenjen (obavezan `naziv`), jedini pozivalac je `BiljkaStrana`.
3. Trailer u commit porukama: `Co-Authored-By: Claude Sonnet 5.5` (po napomeni iz okruzenja), a `zajednicko.md` pominje Opus 5.5; po potrebi izmeniti.
4. Docs (`docs/`, ODBRANA.md, README) nisu dirani (zadatak 14); `scripts/snimci.mjs` zavisi od srpskih tekstova dugmadi, pa ga treba ponovo proveriti pre pokretanja (podrazumevani jezik je i dalje srpski).

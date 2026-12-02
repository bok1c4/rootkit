# Izveštaj: Zadatak 4 (zajedničko stanje i komponente)

## Šta je urađeno
- `src/stanje/Stanje.tsx`: `StanjeProvider` (jedan kontekst, `useReducer`), `useStanje()` (baca grešku van provajdera) sa tačno API-jem iz zadatka + `demoEpoha`. Reducer poziva samo čiste servise; `crypto.randomUUID()` i današnji datum (lokalno, YYYY-MM-DD) prave se u provajderu. `useEffect` poziva `sacuvaj` posle svake izmene. `biljke` = `BILJKE` + sačuvane recenzije (`useMemo`). `oceni` upisuje i recenziju „Ime P.”. `obrisi` pamti poslednju obrisanu stavku i njen indeks; `vratiObrisano` je vraća na isto mesto. `vratiDemo` poziva `vratiDemoPodatke()`, učitava ponovo i povećava `demoEpoha`.
- Dodatno (nije u API-ju iz zadatka): `useObavestenja()` za `Obavestenja.tsx` (zaseban kontekst, jer se obaveštenja ne čuvaju). Izmene/otkazivanje/brisanje/ocenjivanje rade samo nad rezervacijama prijavljenog korisnika.
- Komponente: `Ocena` (prikaz + izbor kao radio grupa u `fieldset`/`legend`), `StatusOznaka` (boja + znak + tekst), `Obavestenja` (kontejner `role="status"`, 6 s, dugme „Zatvori obaveštenje”, opciono akciono dugme), `Potvrda` (nativni `<dialog>` + `showModal()`, Escape = otkaži, fokus se vraća na dugme koje ju je otvorilo), `CrtezBiljke` (6 oblika po `id % 6`, milimetarski papir, `aria-hidden` ili `<title>`), `Merac` (`role="img"` sa tekstom „Svetlo: 2 od 5 — …”; opcioni prop `naziv`), `mnozina.ts` (`mnozinaOcena`, uz to `mnozinaStavki`).
- `Zaglavlje`: značka sa brojem „rezervisanih” stavki uz Korpu samo kad je neko prijavljen (sr-only tekst „3 rezervisane stavke”); „Profil (Ime)” ili „Prijava”. `Podnozje`: „Vrati demo podatke” otvara `Potvrda`, pa `vratiDemo()` i `obavesti(...)`. `main.tsx`: provajder. `App.tsx`: `<Obavestenja />` jednom u rasporedu.
- Odloženi sitni nalazi iz Zadatka 1: (a) `label` više nije globalno `block`; blok je samo `.polje > label` (stranice sa formama treba da stave polja u `.polje`), (b) `table.spec td:first-child`, (c) uklonjen `overflow-x:hidden`, zaglavlje ima `flex-wrap`, (d) nov favicon `>_`, (e) `strictPort: true`, `port: 5173`.

## Fajlovi
Novi: `src/stanje/Stanje.tsx`, `src/components/{Ocena,StatusOznaka,Obavestenja,Potvrda,CrtezBiljke,Merac}.tsx`, `mnozina.ts`, `mnozina.test.ts`. Izmenjeni: `Zaglavlje.tsx`, `Podnozje.tsx`, `App.tsx`, `main.tsx`, `styles.css`, `vite.config.ts`, `public/favicon.svg`.

## TDD
RED (`npm test` pre `mnozina.ts`): `FAIL src/components/mnozina.test.ts ... Error: Cannot find module './mnozina.ts'`, `Test Files 1 failed | 5 passed (6)`.
GREEN: `Test Files 6 passed (6)`, `Tests 38 passed (38)`.

## npm test / npm run build
- `npm test`: Test Files 6 passed (6), Tests 38 passed (38).
- `npm run build`: `tsc -b && vite build` bez grešaka, `43 modules transformed`, `built in 89ms`.
- `npx oxlint`: samo upozorenja react(only-export-components) za `useStanje`/`useObavestenja` u `Stanje.tsx` (utiču samo na brzo osvežavanje u razvoju).
- Dodatno: privremeni `renderToStaticMarkup` test (obrisan) potvrdio je izlaz `Ocena` („4,6 / 5 (23 ocene)”, „još nema ocena”), `Merac`, `StatusOznaka`. Kontrast statusa (izračunat): 7,8 / 7,9 / 7,8 : 1; obaveštenje bela na tamnoj: 16 : 1.

## Samopregled i napomene
- Nije proveravano u pregledaču (nema alata za to u ovom zadatku): ponašanje `<dialog>`, fokusa, tastature u `Ocena izbor` i tajmera obaveštenja treba da vidi kontrolor.
- `Obavestenja`: `role="status"` je na kontejneru koji je uvek u stranici (pouzdanije za čitače ekrana nego na svakoj stavki). Obaveštenje nestaje posle 6 s i kad ima akciju („Poništi”); tajmer se ne pauzira na hover.
- `Potvrda` se montira kad treba pitati (roditelj uslovno), ne prima `otvoreno` prop. Opciona `tekstPotvrde`/`tekstOtkazivanja`.
- Provajder ne memoizuje vrednost konteksta; potrošači se ponovo crtaju pri svakoj izmeni stanja (ovde je to jednostavnije i dovoljno).
- Posle `vratiDemo` efekat ponovo upisuje demo podatke u skladište (isti sadržaj kao demo).
- `izmenaProfila` bez prijavljenog korisnika vraća grešku na polju `korisnickoIme`.
- Zadaci 5–7: polja formi stavljati u `.polje` da bi labele bile iznad polja.

## Ispravka 1 (posle pregleda)
1. `styles.css`: dodata završna prazna REFLEKSIJA.
2. Reducer, tipovi događaja i stanja prebačeni u `src/services/stanje.ts` (čisto; id, datum i autor stižu u događaju). `Stanje.tsx` je tanak provajder. Novi `src/services/stanje.test.ts` (7 testova): tuđa rezervacija, brisanje ne-„pristiglo”, brisanje + `vratiObrisano` na isto mesto, ocena jednom/dvaput, pogrešna lozinka, registracija prijavljuje.
3. Sve funkcije konteksta su `useCallback`, vrednost je `useMemo`; funkcije čitaju najnovije stanje preko `useRef` (dodeljuje se u renderu). Obaveštenja ostaju u zasebnom kontekstu.
4. Posle registracije `aktivni` se uzima iz korisnika koji je `registruj` upisao (test sa „  mika  ” daje „mika”).
5. `Obavestenja.tsx`: tajmer staje na hover/fokus, kreće ispočetka na odlasku.
Komanda: `npx vitest run src/services/stanje.test.ts` → 7 passed. Na kraju `npm test` i `npm run build`:
```

 RUN  v5.1.2 C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat


 Test Files  7 passed (7)
      Tests  45 passed (45)
   Start at  01:22:50
   Duration  141ms (import 40%, transform 26%, tests 18%, worker 15%, environment 1%)
✓ 44 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.88 kB │ gzip:  0.59 kB
dist/assets/index-DfNvnX4D.css    5.65 kB │ gzip:  1.78 kB
dist/assets/index-BsoEOf6o.js   283.84 kB │ gzip: 90.50 kB

[32m✓ built in 84ms[39m
```

# Zadatak 5 — izveštaj izvršioca

## Šta je urađeno
- `src/services/filterUrl.ts`: `filterUAdresu`, `filterIzAdrese` (tipovi kao ponovljeni `tip=`), plus `aktivniFilteri(f)` (oznake aktivnih filtera sa filterom koji ostaje kad se oznaka ukloni).
- `src/services/format.ts`: `formatCene` ("1.290 RSD"), `formatDatuma` ("12. 9. 2026.").
- `mnozina.ts`: dodato `mnozinaBiljaka`.
- Komponente: `KarticaBiljke`, `Filteri` (nacrt u stanju, u adresu ide na „Primeni”/Enter), `DijalogRezervacije` (native `<dialog>`, `showModal`, fokus se vraća, Escape/„Odustani”, validacija količine 1–99, i zbira sa količinom već u korpi, adresa iz profila, funkcija `potvrdi()` sa `if (!aktivni)` granom za Zadatak 6).
- Pogledi: `Pocetna`, `Katalog` (`useSearchParams`, obrnuti opsezi cene i datuma daju poruku, prazan rezultat daje predlog), `BiljkaStrana` (nepostojeći/nenumerički id: poruka + link).
- `Zaglavlje`: brza pretraga vodi na `/katalog?naziv=…`.
- `styles.css`: stilovi za novo.

## TDD
RED (`npx vitest run src/services/filterUrl.test.ts` pre implementacije): „Test Files 1 failed … no tests” (modul `filterUrl.ts` ne postoji). Test za `aktivniFilteri` takođe prvo pao (3 failed). `format.test.ts` je napisan zajedno sa `format.ts` (RED nije posebno izvršen).
GREEN: filterUrl 7 testova prolazi (+3 za `aktivniFilteri`).

## npm test
Test Files 9 passed (9); Tests 59 passed (59)

## npm run build
`tsc -b && vite build` ✓ 52 modules, built in 92ms (js 309.47 kB, css 8.62 kB).
`npm run lint` (oxlint): ostala samo 3 upozorenja u `Stanje.tsx` iz ranijeg zadatka.

## Samopregled
- Nema `!`, klasa, `dangerouslySetInnerHTML`; novih paketa nema.
- Svi novi/izmenjeni fajlovi imaju disclosure i praznu REFLEKSIJU.
- Nije provereno u pregledaču (nije bilo dozvoljeno/potrebno); layout (900 px) i fokus treba da proveri kontrolor.

## Zabrinutosti
- Pri spajanju sa postojećom stavkom korpe reducer zadržava staro preuzimanje i napomenu; dijalog to piše korisniku.
- Gost: „Rezerviši” → `/prijava` bez pamćenja (Zadatak 6).
- „Pitaj sudo” je dugme bez funkcije (Zadatak 9).

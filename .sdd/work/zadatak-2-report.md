# Zadatak 2 – izveštaj

Status: DONE.

## Implementirano
- `src/models/modeli.ts` (tipovi iz brifa), `src/services/tekst.ts` (`normalizuj`), `src/data/biljke.ts` (12 biljaka: 2 baštenske, 1 rezano cveće; cene 590–2990, sva tri ranga), `src/services/PlantService.ts` (`BILJKE`, `prosecnaOcena`, `brojOcena`, `rangCene`, `biljkaPoId`, `filtriraj`, `sviTipovi`, `sveCiljneGrupe`, `TEKST_SVETLA`, `TEKST_VODE`), `src/services/probneBiljke.ts` (A=1, B=2, C=3), `src/services/PlantService.test.ts`.
- Stavka (1) bloka AI USE DISCLOSURE ažurirana u 15 fajlova iz Zadatka 1 (samo ta linija).

## TDD
RED: test pre implementacije pao: `Test Files 1 failed | 1 passed (2)` (uvoz `./PlantService.ts` ne postoji).
GREEN: `Test Files 2 passed (2)`, `Tests 8 passed (8)`.

## Build
`npm run build`: tsc -b prošao, `vite build` ✓ 32 modules, built in 86ms.

## Odluke
- Sortiranje tipova/grupa preko `localeCompare(..., 'sr')` (početnik pre poklon).
- Rezano cveće naziv: „Tulipani (rezano cveće)”.
- `.sdd/work/opsta-ograničenja-plan.txt` ima dijakritik u imenu (u dispatchu pisano bez).

## Samopregled / zabrinutosti
Opisi i recenzije su izmišljeni za prototip. Bez zabrinutosti.

# Zadatak 3 – izveštaj izvršioca

Status: DONE

## Šta je urađeno
- Commit 1 `12d9b7e` "Zadatak 2: sitne ispravke posle pregleda": Havortija nega -> "na 2–3 nedelje" (voda 1); Tulipani nega -> "svakog dana" (voda 5); Mamilarija recenzija -> "u decembru" (datum 2025-12-12); regex u `tekst.ts` kao `/[\u0300-\u036f]/g`; `PlantService.ts` (tipovi preko `normalizuj`, `'sr-Latn'`, bez `!`); `PlantService.test.ts` pooštren (nivoi 1–5, baštenska >=2, rezano cveće >=1, sva tri ranga, dozvoljene ciljne grupe, jedinstvene šifre). Disclosure blokovi dopunjeni.
- Commit 2: Zadatak 3 – `src/data/demo.ts`, `src/services/UserService.ts`, `rezervacije.ts`, `skladiste.ts` i tri test fajla.

## Fajlovi
Novi: `src/data/demo.ts`, `src/services/{UserService,rezervacije,skladiste}.ts`, `src/services/{UserService,rezervacije,skladiste}.test.ts`.
Izmenjeni: `src/data/biljke.ts`, `src/services/{tekst,PlantService}.ts`, `src/services/PlantService.test.ts`.

## TDD
RED (testovi napisani pre implementacije):
```
 FAIL  src/services/rezervacije.test.ts
 FAIL  src/services/skladiste.test.ts
 FAIL  src/services/UserService.test.ts
 Test Files  3 failed | 2 passed (5)
 (Error: Cannot find module '../data/demo.ts' / './rezervacije.ts' ...)
```
GREEN / `npm test`:
```
 Test Files  5 passed (5)
      Tests  30 passed (30)
```
`npm run build`: `tsc -b && vite build` -> `✓ 32 modules transformed ... ✓ built in 84ms`. `npm run lint` (oxlint): bez upozorenja.

## Samopregled
- Sve funkcije vraćaju nov niz; odbijene operacije vraćaju isti niz (`toBe` testovi).
- `rezervisi`: i spojena količina mora ostati <= 99 (inače isti niz) – dodatak uz brief.
- `ucitaj`: svaki ključ se proverava zasebno (Array.isArray / typeof), `localStorage` u try/catch; test sa `localStorage` koji baca grešku.
- Telefon: pored >= 6 cifara odbija i slova (dozvoljeni samo cifre, razmak, +, /, -).
- `ucitaj` vraća iste demo nizove (ne kopije); funkcije ih ne menjaju.
- `izmeniProfil` za nepoznato korisničko ime vraća grešku na polju `korisnickoIme`.
- Nema promena u UI-ju; ručna provera `"{pokvareno"` ostaje kontroloru posle Zadatka 4.

## Zabrinutosti
- U `.sdd/work/` postoji `_red.txt` (moj pomoćni fajl, nije commitovan).
- `ai-log/05-zadatak3-izvrsilac.md` i `.sdd/work/ctx-4.md` nisu commitovani (kontrolor ih poseduje).

## Ispravka 1 (ai-log/07-zadatak3-ispravka1.md)
- `UserService.ts`: `registruj` i `izmeniProfil` čuvaju očišćena polja (ime, prezime, email, telefon, adresa, korisnickoIme; lozinka ne), `prijavi` trimuje korisničko ime; `izmeniProfil` odbija promenu korisničkog imena porukom „Korisničko ime se ne može menjati.” (R19). Testovi dopunjeni/zamenjeni.
- `skladiste.ts`: `jeKorisnik`, `jeRezervacija`, `jeRecenzija` (+ provera skupa recenzija); ako element ne valja, ceo ključ pada na demo; `aktivni` je null ako ne postoji u učitanim korisnicima. Testovi: `"[null]"`, `"[1]"`, nepoznat status, `"[null]"` za korisnike, `{"1":[5]}` za recenzije, nepostojeći aktivni.
- `rezervacije.ts`: `izmeni` eksplicitno uzima kolicina/preuzimanje/napomena; test sa ubačenim `status`/`id`.
- Pokrenuto: `npx vitest run src/services/UserService.test.ts src/services/rezervacije.test.ts src/services/skladiste.test.ts` -> 3 passed, 27 tests passed. Zatim `npm test` (5 files, 35 tests passed), `npm run build` (OK), `npm run lint` (čisto).

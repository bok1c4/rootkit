# Zadatak 6: izveštaj

## Šta je urađeno
- `services/namera.ts`: `Zapamceno`, `zapamti`, `uzmi` (sessionStorage, `uzmi` briše ključ, null za nedostajuće/pokvareno/pogrešnog oblika, nikad ne baca).
- `components/useNastavak.ts` (novi, mali hook): jedino mesto gde se namera izvršava posle prijave/registracije. Efekat na `aktivni`: `uzmi()` -> ako ima rezervaciju, `rezervisi` + obaveštenje -> `navigate(putanja)`. `rezervisi` se NE zove u handleru prijave (R22), nego u efektu posle renderovanja sa postavljenim `aktivni`. Ref `obradjeno` + brisanje u `uzmi()` sprečavaju dvostruko izvršavanje (StrictMode, osvežavanje). Namera se poštuje samo ako je korisnik stigao sa razlogom u router state-u; zaostala namera (gost se predomislio pa se prijavio preko zaglavlja) se samo briše.
- `components/Zasticeno.tsx`: gost -> `zapamti({putanja})` + `/prijava` (state `razlog`); posle prijave povratak. U `App.tsx` oko `/korpa` i `/profil`.
- `components/FormaKorisnika.tsx`: zajednička forma (Registracija, Profil); greška pored polja pri napuštanju i slanju, `aria-invalid`/`aria-describedby`, fokus na prvo neispravno, omiljene vrste iz `sviTipovi` u `fieldset/legend`, validacija preko `validirajKorisnika`; u Profilu korisničko ime `readOnly`.
- `views/Prijava.tsx` (objašnjenje po razlogu, greška bez brisanja imena, demo okvir + „Popuni”, link na registraciju koji nosi state), `Registracija.tsx`, `Profil.tsx` (pregled sa maskiranom lozinkom, Izmeni/Sačuvaj/Odustani, Odjavi se: `navigate('/')` pa `odjava()`).
- `DijalogRezervacije.tsx`: gost grana poziva `zapamti({putanja: pathname+search, rezervacija})` i `navigate('/prijava', {state:{razlog:'rezervacija'}})`.
- `styles.css`: stilovi za prijavu/profil. Već prijavljen korisnik na `/prijava` ili `/registracija` se preusmerava na `/profil` (isti hook).

## Fajlovi
Novi: namera.ts, namera.test.ts, useNastavak.ts, Zasticeno.tsx, FormaKorisnika.tsx. Izmenjeni: Prijava, Registracija, Profil, DijalogRezervacije, App, styles.css (blokovi AI USE DISCLOSURE dopunjeni).

## TDD
RED (`npx vitest run src/services/namera.test.ts` pre implementacije): "Test Files 1 failed (1) / Tests no tests" (modul `./namera.ts` ne postoji).
GREEN: "Test Files 1 passed (1) / Tests 5 passed (5)".

## npm test
Test Files 10 passed (10); Tests 64 passed (64).

## npm run build
`tsc -b && vite build`: 56 modules transformed, dist/index.html, css 9.20 kB, js 317.10 kB, "built in 94ms". Bez grešaka. `oxlint` bez upozorenja u novim fajlovima.

## Samopregled
- Tok rezervacije proveren čitanjem koda, ne u pregledaču (kontroler radi proveru u pregledaču).
- Dvostruko izvršavanje: ref + `uzmi()` brisanje. Osvežavanje /prijava: sessionStorage i history state ostaju.
- Rezervacija posle prijave poštuje granicu 99 po stavci (poruka umesto dodavanja).

## Zabrinutosti
- Dodat je fajl `useNastavak.ts` koji nije na listi iz zadatka (deli ga Prijava i Registracija).
- Prijava ne stavlja fokus na prvo polje pri grešci (samo `role="alert"` poruka).
- Pri prijavi koja nosi rezervaciju prikazuju se dva obaveštenja („Prijavljeni ste.” i „Rezervisano: …”).

## Ispravka 1 (ai-log/17-zadatak6-ispravka1.md)
1. `Zapamceno` dobija `razlog` ('rezervacija' | 'korpa' | 'profil'); `namera.ts` dobija `procitaj()` (čita bez brisanja). Prijava i Registracija prikazuju objašnjenje iz sessionStorage-a, router state se više ne koristi, a `useNastavak` ne uslovljava nameru ničim: `uzmi()` je jedina kapija (jednom). Gost koji na prijavu stigne preko zaglavlja ili linka bez state-a više ne gubi rezervaciju.
2. `Zasticeno`: ref `bioPrijavljen`; ako je korisnik bio prijavljen kad je stranica otvorena, pa postane null (odjava), ne pamti nameru i ne preusmerava. Odjava sa /profil sada završava na `/` sa „Odjavljeni ste.” i bez zapamćene namere (opisano komentarom u kodu).
3. `rezervacije.ts`: čiste funkcije `proveriDodavanje(sve, korisnickoIme, biljkaId, kolicina)` i `tekstDodavanja`; koriste ih `DijalogRezervacije` i `useNastavak`. `jeZapamceno` odbija količinu koja nije ceo broj 1–99 (i nepoznat razlog). Novi testovi u `rezervacije.test.ts` i `namera.test.ts`.
4. `Prijava.tsx`: pri grešci oba polja imaju `aria-invalid="true"`, lozinka dobija fokus.

Pokrenuto: `npm test` (Test Files 10 passed (10); Tests 68 passed (68); obuhvata namera.test.ts i rezervacije.test.ts) i `npm run build` (tsc -b && vite build, "built in 92ms", bez grešaka). Ponašanje u pregledaču (odjava, link bez state-a) nije proveravano; to radi kontroler.

## Ispravka 2 (ai-log/19-zadatak6-ispravka2.md)
- `Zasticeno.tsx`: kad aktivnog korisnika nema, a bio je prijavljen (odjava, „Vrati demo podatke”), preusmerava na `/` bez pamćenja namere i bez objašnjenja; gost koji sam otvori zaštićenu rutu i dalje pamti nameru sa razlogom i ide na `/prijava`. Prazna stranica više ne ostaje. Odjava iz profila i dalje završava na `/` sa „Odjavljeni ste.”.
- `useNastavak.ts`: `OBJASNJENJA_REGISTRACIJA` („Registrujte se da …”); `Registracija.tsx` ga koristi.
- Pokrenuto: `npm test` (Test Files 10 passed (10); Tests 68 passed (68)), `npm run build` (built in 87ms, bez grešaka). Izmena je u komponentama bez testova u node okruženju; ponašanje u pregledaču proverava kontroler.

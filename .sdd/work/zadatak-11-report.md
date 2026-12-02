# Zadatak 11 – izveštaj izvršioca

## Šta je urađeno
- `src/data/demo.ts`: tri nova korisnika (marko, jelena, stefan; lozinka = ime + 123), `DEMO_KORISNICI` (demo prvi), rezervacije: demo 3 (nepromenjene), marko 2 (rezervisano, pristiglo sa ocenom 5), jelena 2 (rezervisano, otkazano), stefan 0. Odluka o oceni: ocena postoji samo u rezervaciji (`recenzija`), recenzije biljaka iz kataloga se ne menjaju.
- `skladiste.ts`: `ucitaj()` za nedostajući/pokvaren ključ korisnika vraća `DEMO_KORISNICI`; novo `KLJUC_SUDO_ZATVOREN` ('rootkit_sudo_zatvoren'), `sudoZatvoren()`, `postaviSudoZatvoren()` (sessionStorage, try/catch). `vratiDemoPodatke` ne dira taj ključ (vraća sve demo podatke u localStorage).
- `Prijava.tsx`: okvir „Demo nalozi” sa četiri reda (korisničko ime / lozinka, stanje korpe: „prazna korpa” ili „N rezervisane stavke”) i dugmetom „Popuni” sa aria-label „Popuni nalog <ime>”. Tekstovi su konstante na vrhu fajla.
- `Agent.tsx`: `otvoren` počinje kao `!sudoZatvoren()`; `zatvori()` upisuje ključ, `otvori()` ga briše; novo stanje `nova` (odgovor stigao dok je panel zatvoren, gasi se pri otvaranju i pri „Vrati demo podatke”).
- `Panel.tsx`: fokus u polje samo pri prelasku zatvoren → otvoren (ref `bioOtvoren`, otporan i na StrictMode dvostruko pokretanje efekta); pri učitavanju fokus ostaje na stranici. `aria-expanded` je tačan od prvog crtanja jer je stanje inicijalizovano iz sessionStorage.
- Novo: `components/agent/indikatorStanje.ts` (čista `stanjeIndikatora`, `tekstStanja`; tekstovi u konstantama), `Indikator.tsx` (SVG `>_` u okviru, svetlo stanja, crvena tačka za novu poruku, oznaka „AI” za Ollamu; sve `aria-hidden`).
- `Zaglavlje.tsx`: indikator unutar dugmeta sudo; pristupačno ime „sudo, asistent — <stanje>” (vizuelno skriven tekst), `title` „sudo, asistent — <stanje> (Ctrl+K)”; `role="status"` (vizuelno skriven) najavljuje „sudo: nova poruka” samo dok je panel zatvoren (otvoren panel ima svoj aria-live, nema dupliranja).
- `styles.css`: stilovi indikatora. spreman = puno zeleno svetlo (5,77:1 prema beloj), razmišlja = šuplji žuti kružić #8a5a00 (5,93:1) koji pulsira 1 s (`opacity`), uz `prefers-reduced-motion: reduce` bez animacije (ostaje druga boja i oblik), nova poruka = crvena tačka #b3261e (6,54:1). Stilovi liste demo naloga.
- `korak.ts`: odgovor „Pomoć” dobio rečenicu o dugmetu sudo i prečici Ctrl+K.
- `public/favicon.svg`: prazan komentar REFLEKSIJA na kraju.
- `scripts/snimci.mjs`: `reset()` postavlja `rootkit_sudo_zatvoren` (stranice se snimaju sa zatvorenim panelom); novi `otvoriSudo()` (otvara samo ako je zatvoren) zamenio je `kliknilSel('#sudo-dugme')` u sudo snimcima. Skripta NIJE pokretana (R30); `node --check` prolazi. Indikator je u zaglavlju na snimku „17-sudo-pozdrav”.
- Nije rađeno (odloženo na zadatak 14): snimci, PDF, README, ODBRANA, AI-KORISCENJE, PORTFOLIO.
- Ažurirani blokovi AI USE DISCLOSURE u svim izmenjenim fajlovima (putanja ai-log/42 dodata u stavku 2).

## Izmenjeni / novi fajlovi
Izmenjeni: public/favicon.svg, scripts/snimci.mjs, src/components/Zaglavlje.tsx, src/components/agent/Panel.tsx, src/data/demo.ts, src/services/UserService.test.ts, src/services/agent/korak.ts, src/services/skladiste.test.ts, src/services/skladiste.ts, src/stanje/Agent.tsx, src/styles.css, src/views/Prijava.tsx.
Novi: src/components/agent/Indikator.tsx, src/components/agent/indikatorStanje.ts, src/components/agent/indikatorStanje.test.ts, src/data/demo.test.ts.

## TDD
RED (testovi napisani prvi, pre implementacije):
```
      Tests  14 failed | 147 passed (161)
 FAIL  src/components/agent/indikatorStanje.test.ts [ src/components/agent/indikatorStanje.test.ts ]
 FAIL  src/data/demo.test.ts > korisnička imena i id-jevi rezervacija su jedinstveni
 FAIL  src/data/demo.test.ts > ocena postoji samo u pristiglim rezervacijama, a jedna je ocenjena kod marka ili jelene
 FAIL  src/data/demo.test.ts > stefan nema rezervacija, marko i jelena imaju po 1–3
 FAIL  src/data/demo.test.ts > svaka demo rezervacija pripada postojećem korisniku i postojećoj biljci
 FAIL  src/data/demo.test.ts > svi demo korisnici prolaze validaciju
 FAIL  src/data/demo.test.ts > četiri demo korisnika, prvi je demo / demo123
 FAIL  src/services/skladiste.test.ts > sudo zatvoren: bez sessionStorage-a ne baca grešku i panel ostaje otvoren
 FAIL  src/services/skladiste.test.ts > sudo zatvoren: podrazumevano nije, pamti se u sessionStorage i vraća na otvoren
 FAIL  src/services/skladiste.test.ts > ucitaj ne baca grešku ni kad localStorage nije dostupan
 FAIL  src/services/skladiste.test.ts > ucitaj: elementi pogrešnog oblika vraćaju demo podatke tog ključa
 FAIL  src/services/skladiste.test.ts > ucitaj: pogrešan oblik ključa se zamenjuje demo podacima
 FAIL  src/services/skladiste.test.ts > ucitaj: prazan magacin daje demo podatke
 FAIL  src/services/skladiste.test.ts > ucitaj: sačuvana prazna lista korisnika vraća sve demo korisnike
 FAIL  src/services/skladiste.test.ts > vratiDemoPodatke briše sve ključeve
 Test Files  3 failed | 13 passed (16)
AssertionError: Target cannot be null or undefined.
AssertionError: expected 0 to be greater than or equal to 1
AssertionError: expected [ { ime: 'Demo', …(7) } ] to deeply equal undefined
AssertionError: expected false to be true // Object.is equality
AssertionError: expected { korisnici: [ { …(8) } ], …(3) } to deeply equal { korisnici: undefined, …(3) }
Error: Cannot find module './indikatorStanje.ts' imported from C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat/src/components/agent/indikatorStanje.test.ts
TypeError: Cannot read properties of undefined (reading 'forEach')
TypeError: Cannot read properties of undefined (reading 'map')
TypeError: Cannot read properties of undefined (reading 'some')
TypeError: sudoZatvoren is not a function
⎯⎯⎯⎯⎯⎯ Failed Tests 14 ⎯⎯⎯⎯⎯⎯⎯
```
GREEN: posle implementacije `Test Files 16 passed (16)`, `Tests 163 passed (163)` (ranije 147; 3 postojeća testa skladišta prilagođena na DEMO_KORISNICI, test „demo podaci” u UserService.test.ts filtrira rezervacije na korisnika demo).

## npm test
```
 Test Files  16 passed (16)
      Tests  163 passed (163)
```
## npm run build
```
vite v8.4.0 building client environment for production...
✓ 74 modules transformed.
dist/index.html                   1.10 kB │ gzip:   0.71 kB
dist/assets/index-CVHYLxoO.css   13.85 kB │ gzip:   3.60 kB
dist/assets/index-DfBVtgUh.js   359.39 kB │ gzip: 112.17 kB
✓ built in 100ms
```
(`tsc -b` bez grešaka.)

## Samopregled / zabrinutosti
- Nije proveravano u pregledaču (po pravilu 9 to radi kontrolor): treba pogledati izgled indikatora u zaglavlju, listu demo naloga na prijavi, širinu 900 px (pomeranje sadržaja je iz zadatka 9; nisam menjao) i fokus pri učitavanju.
- `oxlint` ima nova upozorenja „refs during render” za `otvorenRef.current = otvoren` u Agent.tsx: isti obrazac kao postojeći `najnovije.current`; to su upozorenja, ne greške.
- Indikator je unutar dugmeta (jedna tabulatorska tačka); zasebnog `title` na SVG-u nema, `title` dugmeta pokriva i indikator.
- Panel nije dobio indikator u svom zaglavlju (opciono u briefu).
- U `CLAUDE.md` fajl u korenu projekta (untracked) nisam dirao, niti ga komitovao.

## Ispravka 1 (ai-log/44-zadatak11-ispravka1.md)
1. **Demo nalozi iz stanja.** Novi `src/services/demoNalozi.ts` (čiste funkcije, sa testovima u `demoNalozi.test.ts`): `dopuniDemoNalozima` dodaje demo naloge koji nedostaju u sačuvanim podacima i samo za njih njihove demo rezervacije (id koji već postoji se ne dodaje; rezervacije postojećih naloga se ne vraćaju, jer je korisnik mogao da ih obriše); `opisKorpe` daje „1 rezervisano, 1 pristiglo, 1 otkazano” ili „prazna korpa”. `ucitaj()` poziva dopunu. `Prijava.tsx` čita `korisnici` i `rezervacije` iz `useStanje()`, prikazuje samo postojeće demo naloge, u obliku „Marko Jovanović — marko / marko123 (opis korpe)”. Stari testovi skladišta prilagođeni (korisnici se sada dopunjuju), dodat test migracije „samo demo”.
2. **Dvostruki pozdrav.** Pozdrav se dodaje funkcionalnim ažuriranjem „samo ako nema poruka”, pa je idempotentan (StrictMode) i radi posle „Vrati demo podatke”. U produkcionom build-u u pregledaču: jedan pozdrav.
3. **Indikator** izdvojen iz dugmeta: `<div className="sudo-grupa">` sa znakom (26 px, okvir i pozadina `--bg`, ink boja, svetlo sa belim obodom) ispred dugmeta; isti `title` na znaku i dugmetu, znak je `aria-hidden`, stanje ostaje u imenu dugmeta. Provereno u pregledaču na 1280 (znak 38×34 px, jasno vidljiv, bez vodoravnog klizanja) i na 900 sa otvorenim panelom (grupa indikator + sudo prelazi zajedno u drugi red zaglavlja, bez preklapanja). Stanja „razmišlja” i „nova poruka” nisu vizuelno proveravana u pregledaču (samo stilovi iz prvog kruga).
4. **Escape** zatvara panel samo kad je fokus unutar panela.
5. `otvorenRef` se postavlja u efektu (nema više upozorenja za Agent.tsx na tom mestu); dodat test `tekstStanja('nova', true)`.
Blokovi AI USE DISCLOSURE ažurirani (ai-log/44 u stavci 2). LF krajevi proveravani.

### npm test
```
 Test Files  17 passed (17)
      Tests  169 passed (169)
```
### npm run build
```
✓ 75 modules transformed.
✓ built in 98ms
```

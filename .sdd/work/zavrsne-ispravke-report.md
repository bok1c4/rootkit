# Završne ispravke (ai-log/40-zavrsni-ispravke.md)

Samo kod i podaci; dokumenti, snimci ekrana i PDF nisu menjani (R30).

## Važno
1. Crteži biljaka: `src/components/CrtezBiljke.tsx` — mapa `CRTEZ_BILJKE` (id → oblik) umesto `id % 6`; novi oblici: zamioculcas, mala rozeta, okrugli kaktus, lavanda, ruzmarin, spatifilum, tulipani (u vazi, bez saksije), orhideja, fikus. Test: `src/components/CrtezBiljke.test.ts` (svaki id iz kataloga ima oblik, oblici se ne ponavljaju).
2. Ocene: `src/data/biljke.ts` — izmenjene ocene i tekstovi (Zamioculcas 3,0; Tulipani 3,0; Orhideja 3,5; Lavanda 3,5), svaka biljka ima ≥ 2 recenzije. Test u `PlantService.test.ts`: `minOcena: 4` je prava neprazna podgrupa, `minOcena: 3` vraća više; ≥ 3 biljke ispod 4,0, bar jedna ispod 3,5.
3. Brzi kriterijumi: `korak.ts` — `BRZI_KRITERIJUMI` izvezen, „recenzija poklon”; `Filteri.tsx` nagoveštaj „poklon”. Test u `pravila.test.ts`: svaki brzi kriterijum je pretraga i daje ≥ 1 pogodak na pravom katalogu iz `POCETNO_STANJE`.
6. Disclosure: `public/favicon.svg` — XML komentar.

## Sitno (R32)
- `Agent.tsx` + `models/agent.ts` + `korak.ts`: `login_required` nosi `nastavi: true` samo kad dolazi iz potvrde; `cekaPrijavuRef` se uključuje samo tada. Test: „ko sam ja” ostaje `{ tip: 'login_required' }` (korak.test.ts); sama logika efekta je u React kodu pa nije jedinično testirana.
- „Poništi”: `services/stanje.ts` — `vratiObrisano` nosi rezervaciju i mesto; polje `obrisano` uklonjeno iz stanja; `StavkaKorpe.tsx` i `Stanje.tsx` prilagođeni. Test: `stanje.test.ts` (dva brisanja zaredom, dupli „Poništi” bez duplikata).
- `styles.css`: `.polje > label:not(.red)`; `.red` već ima `gap: 8px`.
- `Filteri.tsx`: kućice, izbor ciljne grupe/ocene i datumi se primenjuju odmah (jedna stavka u istoriji po promeni); tekst i cena na „Primeni”/Enter; kratko objašnjenje ispod dugmeta. Datumi jedan ispod drugog (`.dva.datumi`). Nema jediničnog testa (UI).
- `korak.ts`: „zdravo” usred razgovora koristi brze odgovore tekućeg koraka; „nazad” iz `nar_biljka` vraća pretragu ako filter postoji. Testovi u `korak.test.ts`.
- `pravila.ts`: „od 2025”/„do 2026” su datumske granice, „od X do Y” je opseg (dve godine → datum, inače cena; „od 500 do 2000” ostaje cena); „ispod/preko” je uvek cena. Obrnut opseg cene/datuma: `korak.ts` dodaje poruku iz `obrnutiOpsezi` („Opseg cene je obrnut…”). Testovi u `pravila.test.ts`, `korak.test.ts`.
- `DijalogRezervacije.tsx` + `PoljePreuzimanja.tsx`: kad je biljka već u korpi, preuzimanje i napomena su onemogućeni uz vidljiv razlog (aria-describedby).
- `Prijava.tsx`: „Unesite korisničko ime.” / „Unesite lozinku.” uz polja, fokus na prvo prazno.
- `skladiste.ts`: sačuvana `[]` → demo korisnik. Test u `skladiste.test.ts`.
- Tip „sezona” → „sezonska” (`biljke.ts`); nijedan test ni brzi odgovor ga nije koristio; test da `sviTipovi` sadrži „sezonska”.
- Triage: `Korpa.tsx` — fokus na h1 kad nestane poslednja stavka; `namera.ts` `obrisi()` (test u `namera.test.ts`) se zove pri odjavi (`Stanje.tsx`) i pri napuštanju /prijava i /registracija bez prijave (`App.tsx`, po promeni putanje, otporno na StrictMode); isti ključ koristi i „Prijavi se” iz panela.
- `index.html`: stavka (4) ažurirana (useNaslov).

Zaglavlja (stavke 2 i 3) ažurirana u svim izmenjenim kod-fajlovima.

## Provera
`npm test`: 14 fajlova, 153 testa prošlo. `npm run build`: tsc -b i vite build uspeli. Ništa nije proveravano u pregledaču (crteži i dijalozi bi trebalo da se pogledaju).

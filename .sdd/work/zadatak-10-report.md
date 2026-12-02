# Zadatak 10: Dokumentacija i završni dokumenti: izveštaj izvršioca

## Šta je urađeno
- `scripts/snimci.mjs` (samo Node: `child_process`, `fs`, `fetch`, `WebSocket`): gradi aplikaciju, pokreće `vite preview` (4173), Chrome bez prozora (9223, privremeni profil), razgovara preko DevTools protokola, pravi 20 PNG fajlova u `docs/snimci/` i na kraju gasi Chrome i server i briše profil. Dodato `"snimci": "node scripts/snimci.mjs"` u `package.json`. Stanja se pripremaju kroz sam interfejs (dugmad, polja sa nativnim setter-om + `input` događajem); prijava preko „Popuni” + „Prijavi se”; prazna korpa sa tek registrovanim korisnikom. Scrollbar je sakriven (`Emulation.setScrollbarsHidden`).
- Svih 20 PNG pogledano (Read). Prva verzija imala je vidljiv scrollbar na snimcima sa fiksnom visinom i snimak 18 je bio skrolovan na dno (nije se videlo pitanje); popravljeno (skrivanje scrollbara, skrol na pitanje korisnika) i snimci ponovo napravljeni.
- `docs/dokumentacija.html`: naslovna strana (placeholder „Ime i prezime, broj indeksa” za autora), zatim 20 strana sa slikom i „Funkcija: …”. Blok `AI USE DISCLOSURE` posle `<!doctype html>` i prazna REFLEKSIJA na kraju.
- `Dokumentacija.pdf` (Chrome `--print-to-pdf`, `--no-pdf-header-footer`): provereno pypdf-om: **21 stranica**, strane 2–21 imaju tačno 1 sliku i tekst „Funkcija:” na istoj strani; naslovna 0 slika.
- `AI-KORISCENJE.md` (5 delova): alati i APA navod, tri modela uključujući red za Fable; razgovor o dizajnu + tabela svih 35 fajlova iz `ai-log/` (generisana iz foldera); procena i izmene izlaza po zadacima + R1–R28 (jedan red po odluci); poreklo ideja; refleksija — samo naslov, prazno.
- `ODBRANA.md`: stavka → fajl i funkcija; agent (dva koraka, zašto pravila, Ollama, greške); „demo: označi” i zbir; razlike u odnosu na vežbe; pet izmena sa skicama; dve tabele prolaza (stavke zadatka kao gost i kao prijavljen; H1–H10); „Otvoreno”; pokretanje.
- `README.md`, `PORTFOLIO.md` (engleski, po uzoru na FP `PORTFOLIO.md`; „nije objavljeno”).
- **Revizija zaglavlja:** audit svih 71 fajla sa kodom (`src/`, `scripts/`, `index.html`, `vite.config.ts`, `docs/dokumentacija.html`): sva četiri stavke bloka, putanje iz stavke (2) postoje u `ai-log/`, tačno jedan prazan komentar refleksije na kraju: **0 problema**. Stavka (4) osvežena u 27 fajlova iz dnevnika (nalazi pregleda koji u bloku nisu bili: ispravljeni i odloženi). Svi izmenjeni redovi su samo zaglavlja; po R16 se putanja ovog upita ne dopisuje u (2).

## Prolaz (kratko; detalji u ODBRANA.md, odeljci 6 i 7)
Pokrenuta skripta-proba (privremena, van repoa) nad izgrađenom aplikacijom: svih 11 stavki „Zadatak → ekran” kao gost i kao prijavljen i H1–H10 imaju dokaz; sve „radi”. Dodatno: pokvaren `localStorage` → 12 kartica; 900 px: `scrollWidth = clientWidth` na `/`, `/katalog`, `/biljka/1`, `/korpa`, `/prijava`.

## Otvoreno (kod aplikacije nisam menjao)
1. Polje „Do” za datum proizvodnje u filterima izlazi iz okvira filtera na 1280 (vidi snimke 02, 03); uzrok verovatno `.dva { grid-template-columns: 1fr 1fr }` u `src/styles.css` (nema `minmax(0, 1fr)`). Funkcija radi.
2. Profil: dugmad „Izmeni” / „Odjavi se” poravnata desno u odnosu na kolonu podataka (snimak 10); sitnica.
3. Ni na jednoj stranici nema posebnog `document.title` (stari Minor iz Zadatka 1).

## TDD
Brief za ovaj zadatak ne zadaje testove; kod aplikacije se ne menja, pa nema novih testova. Skripta za snimke proverena izvršavanjem i gledanjem izlaza.

## npm test
```
 Test Files  13 passed (13)
      Tests  140 passed (140)
```
## npm run build
```
> tsc -b && vite build
✓ 71 modules transformed.
dist/index.html                   0.98 kB │ gzip:   0.65 kB
dist/assets/index-CjNSFzzW.css   12.67 kB │ gzip:   3.31 kB
dist/assets/index-DZmwJkc0.js   350.84 kB │ gzip: 109.45 kB
✓ built in 94ms
```

## Samopregled
- `execSync`/`spawn` u skripti primaju samo konstante (`npm run build`, `taskkill /pid <broj>`, putanje); nema korisničkog unosa u komandama.
- Nijedna adresa osim lokalnih (`localhost:4173`, `localhost:9223`, `localhost:11434` kao podrazumevana Ollama); nema novih paketa; ništa nije objavljeno ni poslato.
- Privremeni profil Chrome-a (`%TEMP%\rootkit-chrome-*`) se briše na kraju; ako Chrome još drži fajlove, folder ostaje u `%TEMP%`, a skripta ne pada.
- `dokumentacija.html` ne učitava ništa spolja (samo `snimci/*.png`).
- Slike su skalirane na širinu strane; visoke strane (katalog, korpa, biljka) smanjene na visinu (`max-height: 205mm`, `object-fit: contain`), katalog na snimku je odsečen na 1500 px (poslednji red kartica se ne vidi).
- `ai-log/35-…` nije dodat u commit (u nadležnosti kontrolora, kao ranije).

## Zabrinutosti
- Snimci i prolaz zavise od instaliranog Chrome-a na tačnoj putanji.
- Autor mora da upiše ime i broj indeksa na naslovnoj strani `docs/dokumentacija.html` i ponovo napravi PDF (Chrome `--print-to-pdf`, isti kao u zadatku).
- Odeljak 2 u `AI-KORISCENJE.md` i red „Fable” treba osvežiti posle završnog pregleda.

---

# Ispravka 1 (posle pregleda zadatka)

- **Polje „Do” za datum:** `src/styles.css`: `.dva` kolone `minmax(0, 1fr) minmax(0, 1fr)`, `.dva input { width: 100%; min-width: 0 }`, manji padding/font za polja datuma. Merenje u pregledu (CDP): katalog na 1280 i 900, sa panelom sudo i bez: najdesnije polje filtera uvek unutar okvira filtera, `scrollWidth = clientWidth`. Snimci 02, 03, 18–20 ponovo napravljeni i pogledani (polja se uklapaju; godina u polju za datum je tesna ali je u okviru).
- **Dugmad na Profilu** uz levu ivicu (`.forma-uska > .potvrda-dugmad`), snimak 10 pogledan.
- **Naslov kartice po stranici:** novi `src/components/useNaslov.ts` (jedan `useEffect`), pozvan u sedam stranica; izmereno: „Početna — Rootkit”, „Katalog — Rootkit”, „Poto — Rootkit”, „Biljka nije pronađena — Rootkit”, „Prijava/Registracija/Korpa/Profil — Rootkit”.
- **AI-KORISCENJE.md / PORTFOLIO.md:** red o Fable 5.2 zamenjen oznakom „Završni pregled celog projekta — u toku; model i nalazi biće upisani posle pregleda.” (§1, §2.2, PORTFOLIO Context).
- **scripts/snimci.mjs:** `stdio: 'inherit'` za gradnju; `CHROME_PUTANJA` zamenjuje putanju (README dopunjen). **ODBRANA.md:** redovi za goste u korpi/izmeni/oceni glase „gost ne dolazi do ove funkcije (zaštićeno prijavom)”; „Otvoreno” sada kaže da nema otvorenih stavki i navodi šta je ispravljeno.
- `Dokumentacija.pdf` ponovo napravljen: 21 stranica, strane 2–21 po 1 slika. Audit zaglavlja: 72 fajla, 0 problema. Zaglavlja izmenjenih fajlova dopunjena putanjom `ai-log/37-…`.
- `npm test`: 13 fajlova, 140 testova prošlo. `npm run build`: OK (71 modula → 72; JS 351.05 kB, CSS 12.81 kB).

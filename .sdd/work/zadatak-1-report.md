# Zadatak 1 — izveštaj izvršioca

## Implementirano
Vite (react-ts) skelet u korenu foldera, skeniran u privremeni podfolder pa premešten (bez diranja DIZAJN.md, PLAN.md, mockup-izgled.html, .sdd/progress.md, ai-log/). Dodati `react-router-dom` i `vitest`; `"test": "vitest run"`; port 5173 u `vite.config.ts`. Rute: `/`, `/katalog`, `/biljka/:id`, `/korpa`, `/prijava`, `/registracija`, `/profil`, nepoznata → `/`. Sedam stranica u `src/views/` (Pocetna, Katalog, BiljkaStrana, Korpa, Prijava, Registracija, Profil) sa po jednim `<h1>`; raspored `Zaglavlje` / `main` / `Podnozje`. Zaglavlje: logo `>_ rootkit`, brza pretraga (skriveni `<label>`), Katalog/Korpa/Prijava, dugme sudo. Podnožje: dugme „Vrati demo podatke”. `styles.css`: promenljive pravca B + osnovni stilovi (tabela, dugme, oznaka, polje), vidljiv fokus, bez web fontova. `index.html`: lang=sr, naslov „Rootkit”. Uklonjeni demo ostaci (counter, App.css, assets, icons.svg); zadržan `public/favicon.svg` (Vite ikona, referencirana iz index.html). `.gitignore`: tri originalne linije + dist-ssr, *.local, *.log.

## Izlaz
`npm test`: Test Files 1 passed (1), Tests 1 passed (1).
`npm run build`: tsc -b OK; vite build: 32 modules transformed, dist/index.html 0.86 kB, css 2.93 kB, js 261.16 kB, built in 88ms.
`npm run lint` (oxlint): bez upozorenja.

## Samopregled
- AI USE DISCLOSURE i prazan REFLEKSIJA komentar u svim kod-fajlovima (JSON izuzet).
- Kontrast: --mute #5f6b66 na #f5f4ee ≈ 5,1:1; --acc #1c7448 na beloj ≈ 5,7:1.
- Dugmad „sudo” i „Vrati demo podatke” nemaju funkciju (po briefu). Preglednik nije korišćen; provera 7 putanja i širine 900 ostaje kontroloru.

## Napomene
- Verzije koje je npm povukao: TypeScript 7.0.2, Vite 8.4, Vitest 5.1.2 (šablon tako dolazi / najnovije).
- `.sdd/` i `ai-log/` nisu u commitu (kontrolor ih vodi).

# Zadatak 14: izveštaj izvršioca

Status: DONE_WITH_CONCERNS

## Commit-i (grana razvoj, nije menjana)
- `32c30b4` Zadatak 13: sitne ispravke (A)
- `9b1cc30` Prijava AI: putanje upita u blokovima su na grani razvoj (B)
- `e6f676f` Zadatak 14: snimci na oba jezika, provera konzole, Dokumentacija.pdf (C, D)
- `c64e7c2` Zadatak 14: dokumenti (E)

## A. Sitne ispravke
`filtrirajBiljke` premešten iz `korak.ts` u `PlantService.ts` (test prvo: RED = `filtrirajBiljke is not a function`, zatim GREEN); `nazadIIspocetka` izvezen iz `korak.ts` i uvezen u `Agent.tsx` (duplikat uklonjen); `Poruka.tsx`: `lang={recnici[poruka.jezik].htmlLang}` na omotaču poruke i tekst veze „otvori biljku” iz rečnika jezika poruke; stavka (4) `korak.ts` ažurirana, generička rečenica o `mnozina.ts`/TEKST_* uklonjena iz `korak.ts` i `PlantService.test.ts`; u `ollama.test.ts` obrisano `toContain('en')`. Neiskorišćeni uvozi uklonjeni (build ih je prijavio).

## B. Grana u blokovima
Stavka (2) dobila „(grana razvoj)” u 91 fajlu sa blokom (svi kodni fajlovi + docs/dokumentacija.html + favicon.svg); `mockup-izgled.html` namerno izuzet (izuzeci navedeni u AI-KORISCENJE). REFLEKSIJA nigde nije diran.

## C. Snimci i PDF
`scripts/snimci.mjs` uvozi rečnike `src/i18n` (Node 26 izvršava .ts), dugmad i polja traži po rečniku, demo nalog po `aria-label` („Popuni nalog demo”), `rootkit_jezik` postavlja u `reset()`. Rezultat: 22 snimka u `docs/snimci/` (20 starih + `21-katalog-en`, `22-sudo-en`) i `docs/snimci/en/` (01-home, 02-catalogue-filters, 03-sudo-search). Pregledani PNG-ovi: 01, 03, 08, 12, 17, 19, 20, 21, 22, en/02 (ostali nisu ponovo otvarani; skripta ih pravi istim tokom kao ranije, a nijedan korak nije pao). 08 pokazuje listu 4 demo naloga, 17 pokazuje indikator u zaglavlju i otvoren panel. `docs/dokumentacija.html`: nove strane 21 i 22, tekstovi za 1, 8, 17 ažurirani. `Dokumentacija.pdf`: pypdf = 23 strane, slike po stranici [0,1×22].

## D. Konzola
U istoj skripti (CDP `Runtime.consoleAPICalled` type error, `Runtime.exceptionThrown`, `Log.entryAdded` level error), na svežem `vite preview` (4173), oba jezika: /, /katalog (sa filterima, obrnut opseg, bez rezultata), /biljka/1, /biljka/12, /biljka/999, /prijava, /registracija, /korpa, /profil, /nepostoji; zatim prijava demo, korpa, profil sa izmenom, sudo (pretraga, naručivanje do potvrde, nerazumljiv unos, zatvaranje). Izlaz: `Konzola: čista (0 grešaka, oba jezika).` Ograničenje: nije rađena negativna kontrola (namerna greška) da se dokaže da slušač hvata greške.

## E. Dokumenti
AI-KORISCENJE.md (alati i APA sa Fable 5.2, izuzeci od bloka, svih 50 upita generisano iz foldera, 2.3 zahtevi autora, §3 po zadacima 1–14 + završni pregled, R1–R36, §4 dopune, §5 prazno), PROCES.md (novo), ODBRANA.md (recepti 1, 2, novi 6; odeljci 9–12; prolaz i H1–H10 ažurirani; „ocena 4 daje 12” ispravljeno u 9, jer je bilo zastarelo; bezlične formulacije + napomena da autor ponovi prolaz), README.md, PORTFOLIO.md (engleski, bez tvrdnje da je ocenjeno, izmerene brojke na `e6f676f`).
Brojke u PORTFOLIO/PROCES izmerene: 215 testova u 20 fajlova; src 86 fajlova / 10.749 linija (7.042 TS/TSX, 2.437 testova, 1.270 CSS); build 83 modula, JS 398,15 kB (124,75 gzip), CSS 14,41 kB (3,70 gzip); 52 commit-a do `e6f676f`; 50 upita u ai-log.

## npm test / npm run build (poslednji commit)
```
 Test Files  20 passed (20)
      Tests  215 passed (215)
dist/index.html                   1.37 kB │ gzip:   0.85 kB
dist/assets/index-DjcpGavS.css   14.41 kB │ gzip:   3.70 kB
dist/assets/index-D7HzIYLz.js   398.15 kB │ gzip: 124.75 kB
✓ built in 101ms
```
`npm run lint`: samo upozorenja (ref tokom renderovanja u Stanje.tsx/Agent.tsx i only-export-components), nisu nova.

## Samopregled i zabrinutosti
- B: stavke (3)/(4) blokova nisu sistematski pregledane protiv dnevnika (uradio sam samo ispravke u fajlovima koje sam menjao u A). Odložene sitnice iz dnevnika u drugim blokovima mogu da fale.
- Prolaz u ODBRANA §6/§7: brojevi pogodaka (12, 6, 9…) i prosek (4,7 → 4,8) izračunati skriptom nad kodom; ostali opisi ekrana preuzeti iz prethodnog prolaza i usklađeni sa snimcima; nisu svi ponovo kliknuti u pregledaču. U dokumentu piše da autor mora sam da ponovi prolaz.
- Dokumentacija.pdf: naslovna strana i dalje „Ime i prezime, broj indeksa” (autor upisuje).
- `.sdd/progress.md` je modifikovan u radnom folderu (nisam ga ja menjao); `CLAUDE.md` i `ai-log/50-…` nisu commit-ovani.
- `ai-log/50` pominje se u blokovima, a u gitu još ne postoji (kontrolor ga dodaje u „Dnevnik i AI upiti”).
- Ime modela za ponovni pregled 41 nije upisano u dnevniku; AI-KORISCENJE to ne tvrdi.

# Rootkit: kako je projekat napravljen

Ovaj dokument opisuje proces izrade: ko je šta radio, kako je tekao jedan zadatak, koje su odluke donete i koliko je toga bilo. Brojke su izmerene iz repozitorijuma (`git log`, folder `ai-log/`) i iz dnevnika rada (`.sdd/progress.md`), a ne procenjene. Stanje: 2. 12. 2026, na commit-u `cabda86` grane `razvoj` (commit koji osvežava ovaj dokument nije uračunat). Obuhvaćena su oba završna pregleda i ponovni pregled ispravki posle drugog (upit 57).

Gde se šta nalazi: celu istoriju i procesne fajlove ima samo grana `razvoj`. Grana `main` ima samo proizvod (kod, dokumentaciju, snimke, PDF, `README.md`, `AI-KORISCENJE.md` i ovaj dokument), pa putanje poput `ai-log/…` i `.sdd/…` u nastavku postoje samo na grani `razvoj`. Prijava korišćenja AI po sporazumu predmeta je u `AI-KORISCENJE.md`; ovaj dokument je dopuna koja objašnjava tok rada.

## 1. Uloge

| Uloga | Ko | Šta radi |
|---|---|---|
| Autor (korisnik) | student | zadaje temu i pravac, bira između ponuđenog (React, izgled B, oblik agenta), odobrava dizajn i plan, postavlja dodatne zahteve usred izrade, čita i proverava rezultat |
| Glavna sesija | Claude Opus 5.5 | razgovor o dizajnu sa autorom, `DIZAJN.md`, `PLAN.md`, `mockup-izgled.html` |
| Projektna sesija (kontrolor) | Claude Opus 5.5 | izvršava plan zadatak po zadatak: piše upite, šalje ih podagentima, odlučuje po nalazima, proverava ponašanje u pregledaču, vodi dnevnik i odluke. Sam ne piše kod aplikacije |
| Izvršilac | Claude Sonnet 5.5 (podagent) | po jedan za zadatak: piše testove pa kod, pokreće `npm test` i `npm run build`, pravi commit, piše izveštaj; isti tip radi i runde ispravki |
| Pregledač | Claude Sonnet 5.5 (podagent) | po jedan posle svakog zadatka (usklađenost sa planom, pa kvalitet koda) i ponovni pregled posle svake runde ispravki |
| Završni pregledač | Claude Fable 5.2 (podagent) | dva pregleda celog gotovog projekta prema zahtevima zadatka: prvi posle Zadatka 10, drugi posle Zadatka 14 |

Podagenti ne šalju upite jedni drugima i ne menjaju dnevnik; samo kontrolor odlučuje šta se prihvata. Metod je prethodno opisan u dokumentu `RAD-SA-AGENTIMA.md` iz arhive predmeta (van ovog repozitorijuma).

## 2. Tok jednog zadatka

1. **Upit se čuva pre slanja.** Kontrolor sastavi upit za izvršioca iz plana i njegovih odluka i snimi ga u `ai-log/NN-zadatakN-izvrsilac.md`. Podagentu se šalje samo kratka poruka koja upućuje na taj fajl, pa je ceo upit sačuvan doslovno (odluka R2).
2. **Izvršilac piše testove, pa kod.** Gde plan daje testove, prvo se vidi crveno (testovi padaju), pa zeleno. Izvršilac pokreće `npm test` i `npm run build`, pravi commit i piše izveštaj `.sdd/work/zadatak-N-report.md` sa izlazom komandi.
3. **Paket izmena.** Kontrolor pravi razliku (`git diff`) između commit-a pre i posle zadatka (`.sdd/work/review-zN-….diff`; `.diff` fajlovi su isključeni iz gita, pa postoje samo u radnom folderu).
4. **Pregledač** čita paket, plan i izveštaj i vraća nalaze: prvo usklađenost sa planom, pa kvalitet koda. Nalazi su Critical, Important i Minor.
5. **Kontrolor proverava u pregledaču** (stvarna aplikacija, 1280 px i 900 px). Ono što pregledač iz koda ne vidi, a ovde ispadne, kontrolor dodaje na listu nalaza.
6. **Runde ispravki.** Important nalazi i nalazi koje kontrolor odluči da povuče (po odluci, uz razlog) idu u novi upit izvršiocu (`ai-log/NN-zadatakN-ispravkaR.md`), a zatim u ponovni pregled (`…-ponovni-pregledR.md`). Ponavlja se dok pregled nije čist. Minor nalazi se ili ispravljaju ili se upisuju kao odloženi i prenose u upit za kasniji zadatak.
7. **Dnevnik.** Kontrolor upisuje rezultat zadatka, provere u pregledaču i odluke u `.sdd/progress.md` i pravi commit „Dnevnik i AI upiti za zadatak N” (dnevnik i upiti se commit-uju posebno od koda).

## 3. Odluke (Ruling) sa razlogom i cenom

Kad plan nešto ne pokriva ili se dva izvora ne slažu, kontrolor zapiše numerisanu odluku koja obavezuje sve kasnije zadatke. Svaka odluka u dnevniku ima razlog i „cost if wrong” (šta košta ako je pogrešna). Ima ih 39 (R1–R39); svaka je u jednom redu u `AI-KORISCENJE.md`, deo 3. Primeri:

- **R19, korisničko ime se ne menja u profilu.** Razlog: ime je ključ rezervacija i aktivne prijave, a prepisivanje svega pri promeni traži transakciju koje nema. Cena ako je pogrešno: čista funkcija za promenu imena sa migracijom rezervacija.
- **R22, funkcije konteksta čitaju stanje preko ref-a, pa dva poziva u istom rukovaocu vide staro stanje.** Posledica: radnja posle prijave (rezervacija gosta) mora u efekat, inače bi se rezervacija tiho izgubila. Cena ako je pogrešno: izgubljena rezervacija gosta, što je prvi fokus pregleda u planu.
- **R7, `namera.ts` sme da koristi `sessionStorage`.** Plan to izričito traži iako pravilo kaže da su servisi čisti; zapisano kao treći izuzetak (uz `skladiste.ts` i `ollama.ts`). Cena: premestiti fajl u `src/stanje/`.
- **R26, `sledeciKorak` dobija neobavezan parametar `imeKorisnika`.** Pregled je našao da agent ne može da kaže ime korisnika; plan je tražio tu nameru, a potpis je to onemogućavao. Cena: mala promena potpisa.
- **R33, grane `razvoj` i `main`.** Razlog: autor je tražio da se vidi način razvoja, a proizvod ostane čist. Cena ako je pogrešno: ponovo izvesti `main` sa drugim spiskom putanja (jedna komanda).
- **R39, aplikacija je spremna za GitHub Pages i na `razvoj`.** Razlog: da `razvoj` i `main` dele isti kod. Vite `base` je `/rootkit/` samo za gradnju i `preview`, ruter dobija `basename`, a posle gradnje se pravi `404.html` kao rezerva za dubinske linkove; provereno sa `vite preview`. Cena ako je pogrešno: povratak jedne konfiguracije.
- **R34, godina je samo 2020–2035.** Razlog: ispravke posle završnog pregleda učinile su „do 2000” datumom, a to je mnogo verovatnije cena (cene u katalogu idu do 2.990 RSD). Cena: jedno pravilo u `pravila.ts`.

## 4. Završni pregledi na najjačem modelu

**Prvi (posle zadatka 10).** Kontrolor je celo stanje (`89c0f55`) dao Claude Fable 5.2 (upit `ai-log/39`). Ocena je bila „sa ispravkama”: 0 Critical, 6 Important, oko 17 Minor. Najvažniji nalazi: crteži biljaka se birali po `id % 6` pa nisu odgovarali biljkama, sve recenzije su bile 4–5 pa filter ocene nije ništa sužavao, brzi odgovor „kancelarija” davao je 0 pogodaka, a dokumenti su bili zastareli. Ispravke je radio jedan izvršilac (upit 40, commit-i `0161c38..1e1f7ae`), a ponovni pregled (upit 41) je potvrdio da su svi nalazi ispravljeni. Preostali nalazi o dokumentima čekali su Zadatak 14 (R30), da se dokumenti ne pišu dvaput.

**Drugi (posle zadatka 14).** Isti model je (upit `ai-log/55`) pregledao sve što je nastalo od prvog pregleda, na stanju `57d8b0f`: 0 Critical, 5 Important, oko 15 Minor. Najvažniji nalazi: prazan prostor od 260 px u okviru „Samo za demonstraciju” na rezervisanim stavkama korpe (vidljiv i na snimku i u PDF-u), „jeftinije od 1000” koje je agent čitao kao donju granicu cene, zastareli dokumenti (ovaj je bio snimak stanja na `e6f676f`) i recept u `ODBRANA.md` sa starim potpisom funkcije. Ispravke radi jedan izvršilac (upit 56) u četiri commit-a: kod, priprema za GitHub Pages (R39), snimci i PDF, dokumenti. Ponovni pregled tih ispravki (upit 57) potvrdio je svih 18 stavki, bez novih Critical/Important nalaza.

## 5. Zahtevi autora usred izrade

Tokom završnog pregleda (2. 12. 2026) autor je tražio: više demo korisnika, sudo panel otvoren po podrazumevanju, ikonu stanja agenta uz dugme sudo, srpsku i englesku verziju svega (uz agenta koji razume engleski), razdvajanje procesa i proizvoda u grane, objašnjenje kako je projekat napravljen (ovaj dokument), završni pregled pre povezivanja sa portfolijom i ime repozitorijuma „rootkit” (odatle Vite osnova `/rootkit/`). Plan je zbog toga produžen sa 10 na 14 zadataka: 11 (nalozi, panel, indikator), 12 (jezik: interfejs i podaci), 13 (jezik: agent), 14 (dokumenti). Za svaki zahtev u `AI-KORISCENJE.md`, odeljak 2.3, navedeno je šta je tražio autor, a šta je predložio AI. Odluka R30 je odredila redosled (prvo kod, pa dokumenti jednom), a R35 je zapisala da zahtev za dva jezika zamenjuje ograničenje plana „interfejs na srpskom”.

## 6. Grane

`razvoj` je cela stvarna istorija: 62 commit-a do commit-a `cabda86`, svi od 2. 12. 2026 (`git log`), sa procesnim fajlovima. Po odluci R33 iz `razvoj` se na kraju izvodi `main` bez procesnih fajlova (`.sdd/`, `ai-log/`, `PLAN.md`, `DIZAJN.md`, `ODBRANA.md`, `PORTFOLIO.md`, `mockup-izgled.html`), po jedan commit po izdanju, čija poruka imenuje commit sa `razvoj`. Prvi commit grane `main` napravljen je 2. 12. 2026 iz grane `razvoj` posle čistog ponovnog pregleda (upit 57); njegova poruka imenuje izvorni commit. Po izričitom odobrenju autora (R37) repozitorijum je objavljen 2. 12. 2026 na https://github.com/bok1c4/rootkit (grane `main` i `razvoj`), a izgrađena aplikacija na https://bok1c4.github.io/rootkit/ (grana `gh-pages`).

## 7. Brojke

| Šta | Broj | Izvor |
|---|---|---|
| zadaci | 14 (10 iz plana, 3 po zahtevu autora, 1 završna dokumentacija) | `.sdd/progress.md` |
| upiti sačuvani u `ai-log/` | 56 (01–56); 57. (ponovni pregled drugog talasa ispravki) tek treba da se napiše | broj fajlova u folderu |
| od toga izvršioci / pregledači zadataka / ispravke zadataka / ponovni pregledi zadataka | 14 / 14 / 11 / 11 | imena fajlova u `ai-log/` |
| od toga završni pregledi / ispravke posle njih / ponovni pregled prvog / spisak refleksija | 2 (39, 55) / 2 (40, 56) / 1 (41) / 1 (54) | imena fajlova u `ai-log/` |
| runde ispravki po zadatku | Z3 1, Z4 1, Z6 2, Z7 1, Z8 2, Z9 1, Z10 1, Z11 1, Z14 1; Z1, Z2, Z5, Z12, Z13 nijedna; ukupno 11, plus 2 talasa posle završnih pregleda (oba sa čistim ponovnim pregledom) | `ai-log/` i dnevnik |
| nalazi koje je kontrolor sam našao proverom u pregledaču | 14 | dnevnik (redovi „FOUND” / „CONFIRMED BUG”): Z6 1, Z7 1, Z8 4, Z9 2, Z10 1, Z11 3, Z12 1, Z13 1; Z14 bez novih (pregled kontaktnog lista snimaka) |
| odluke (Ruling) | 39 (R1–R39) | dnevnik i upiti za zadatke 12–13 |
| izveštaji nalaza pregleda | 12 fajlova `nalazi-*.md` | `.sdd/work/` |
| paketi izmena za pregled | 27 `.diff` fajlova (isključeni iz gita) | `.sdd/work/` |
| testovi | 220 u 20 fajlova (140 u 13 fajlova posle zadatka 9, 153 posle prvog završnog talasa, 215 pred drugim završnim pregledom) | `npm test`, dnevnik |
| kod u `src/` | 86 fajlova, 10.816 linija (7.065 TS/TSX, 2.479 testova, 1.272 CSS) | `git ls-files src`, brojanje linija |
| commit-i | 62 do `cabda86` | `git rev-list --count` |

Napomena o nalazima kontrolora: broj 14 je broj stavki koje dnevnik izričito beleži kao nađene u pregledaču (na primer tri stavke u Zadatku 8 i tri u Zadatku 11); nalaze pregledača iz koda ova brojka ne uključuje.

## 8. Primer jednog zadatka: Zadatak 6 (prijava, registracija, profil)

Zadatak 6 je dobar primer, jer je tražio dve runde ispravki oko pravila koje plan označava kao najvažnije: rezervacija gosta ne sme da se izgubi ni udvostruči.

1. **Upit i izvršenje.** Upit `ai-log/15-zadatak6-izvrsilac.md`; izvršilac piše prijavu, registraciju, profil i zaštitu stranica; commit `c13768e`.
2. **Provera u pregledaču (kontrolor).** Tok gosta radi: rezervacija bez prijave vodi na prijavu sa objašnjenjem, posle prijave se vraća na stranicu sa tačno jednom rezervacijom. Ali „Odjavi se” na profilu vodi na prijavu sa objašnjenjem o profilu i ostavlja zapamćenu nameru u `sessionStorage` (potvrđena greška).
3. **Pregled (`ai-log/16`).** Tražene ispravke: 2 Important: namera se gubi kad se na prijavu stigne bez router state-a, i redosled odjave.
4. **Runda 1 (`ai-log/17`, `ai-log/18`).** Namera se čuva u `sessionStorage`, zajednička čista funkcija za pravilo dodavanja posle prijave (sa testovima), stroža provera količine i fokus greške prijave (odluka R23); 4 nalaza ispravljena, a ponovni pregled je našao novi Important: prazna zaštićena stranica kad se na njoj klikne „Vrati demo podatke”. Commit `79193d0`.
5. **Runda 2 (`ai-log/19`, `ai-log/20`).** Ispravljen prazan prikaz (2 nalaza); ponovni pregled bez otvorenih nalaza. Commit `f8998a8`.
6. **Ponovna provera u pregledaču.** Gost → „Rezerviši” (količina 3) → prijava → registracija sa greškama pored svakog polja → povratak na istu biljku sa tačno jednom rezervacijom; „Odjavi se” vodi na početnu bez zaostale namere; „Vrati demo podatke” na `/korpa` vodi na početnu.
7. **Dnevnik i commit** „Dnevnik i AI upiti za zadatak 6”.

Ukupno: 6 upita (`ai-log/15`–`20`), 3 commit-a koda i 1 commit dnevnika.

## 9. Gde je šta na grani `razvoj`

| Šta | Gde |
|---|---|
| doslovni upiti podagentima | `ai-log/NN-….md` (01–57) |
| dnevnik: status zadataka, provere u pregledaču, odluke R1–R39 | `.sdd/progress.md` |
| pravila koja važe za sve podagente | `.sdd/work/zajednicko.md` i `.sdd/work/opsta-ogranicenja-plan.txt` |
| zahtevi i izveštaji po zadatku | `.sdd/work/zadatak-N-brief.md`, `zadatak-N-report.md` |
| nalazi pregleda | `.sdd/work/nalazi-*.md` |
| paketi izmena za pregled | `.sdd/work/review-*.diff` (samo lokalno, isključeni iz gita) |
| skripte kontrolora za slanje upita | `.sdd/work/izvrsilac.sh`, `pregled.sh`, `ponovni.sh`, `poruka.sh` |
| dizajn, plan, mockup | `DIZAJN.md`, `PLAN.md`, `mockup-izgled.html` |
| priprema za odbranu | `ODBRANA.md` |
| spisak fajlova za refleksije autora | `REFLEKSIJE-SPISAK.md` |

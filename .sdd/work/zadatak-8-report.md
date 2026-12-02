# Zadatak 8 — izveštaj izvršioca

Status: DONE_WITH_CONCERNS

## Šta je urađeno
- `src/models/agent.ts`: tipovi iz brief-a (Namera, Korak, StanjeAgenta, Prilog, Odgovor).
- `src/services/agent/pravila.ts`: `prepoznajPravilima` + pomoćne `izvuciFilter`, `pronadjiBiljku`, `sadrziOsnovu`. Reči na granici reči posle `normalizuj`; osnova reči (bez poslednjeg slova, najmanje 4 slova; kraće reči moraju cele).
- `src/services/agent/korak.ts`: `POCETNO_STANJE`, `pozdrav`, `sledeciKorak` (svi koraci, back/deny, prazna pretraga pita po kriterijumu, „Još predloga”, nula pogodaka imenuje najnoviji kriterijum, količina van 1–99, confirm/deny van potvrde ne menjaju stanje). Svaki odgovor ima brze odgovore; „nazad” i „ispočetka” u svakom koraku naručivanja.
- `src/services/agent/ollama.ts`: jedini `fetch`; POST `${adresa}/api/generate`, `{model,prompt,stream:false,format:"json"}`, AbortController 8 s (timer se čisti), status !== 200, nevalidan JSON/Namera (intent, biljkaId, količina 1–99 ceo broj, preuzimanje, filter objekat; filter se čisti od nepoznatih ključeva i pogrešnih tipova) → baca grešku.
- `src/services/ChatService.ts`: `ChatService.handleUserInput`; pravila prvo, Ollama samo pri `nlu_fallback` (i neprazna poruka), greška → `upozorenje` „Ollama nije odgovorila ispravno; nastavljam sa ugrađenim pravilima.”
- Testovi: `pravila.test.ts`, `korak.test.ts`, `ollama.test.ts` (uključuje ChatService sa i bez Ollame). Sve brief-ove tvrdnje doslovno + R24 slučajevi.

## TDD
RED (pre implementacije, `npm test`):
```
 FAIL  src/services/agent/ollama.test.ts  Error: Cannot find module './ollama.ts'
 FAIL  src/services/agent/pravila.test.ts Error: Cannot find module './pravila.ts'
 Test Files  3 failed | 10 passed (13)
```
GREEN:
```
 Test Files  13 passed (13)
      Tests  123 passed (123)
```
`npm run build`: `tsc -b && vite build` → `✓ 62 modules transformed ... ✓ built in 93ms` (bez grešaka). `npm run lint` (oxlint): samo ranije postojeća upozorenja u Korpa.tsx i Stanje.tsx, nijedno u novim fajlovima.

## Self-review / odluke
- Formalno obraćanje („vi”), kao u ostatku UI-ja.
- Godina i cena: „do/od/ispod/preko N” ima prednost, pa „od 500 do 2000” i „do 2026” su cene; samostalan 20xx broj je godina. (Blago odstupa od doslovnog R24 „2000–2099 je uvek godina”, ali sprečava da „do 2000” bude pročitano kao godina.)
- Svaka prepoznata fraza se uklanja iz teksta pre kataloškog prepoznavanja, pa „recenzija kancelarija” ne daje i ciljnu grupu.
- Višestruki tipovi u poruci → svi u `tipovi` (filter ih tretira kao ILI).
- Jedan `Odgovor` po koraku (tekst sa blokovima biljaka + prilog `plant_list`), pa svaki ima brze odgovore.
- Fallback u nar_kolicina nudi „1”,„2”,„3”,„nazad” i „ispočetka” (spoj R24 stavki).
- Pretraga iz koraka naručivanja briše nacrt i kreće iznova.

## Zabrinutosti
- `about_user`: potpis `sledeciKorak` prima samo `prijavljen: boolean`, pa agent ne može da izgovori ime korisnika; kaže „Prijavljeni ste… Profil”. Zadatak 9 može dodati ime ako se potpis proširi.
- Prazna poruka ne šalje se Ollami (nema smisla); odstupanje od doslovnog „pravila daju fallback → pita Ollamu”.
- Brzi odgovori pretrage („za početnike”, „sobna”…) su statični tekstovi; rade sa stvarnim katalogom (test nad `BILJKE`).
- Nije committovano: `.sdd/progress.md`, `.sdd/work/ctx-9.md`, `ai-log/25-…` (vlasništvo kontrolora) i ovaj izveštaj.

## Ispravka 1 (fix round, R26)
1. `about_user`: `sledeciKorak` ima 5. parametar `imeKorisnika?`, `okolina.ime?` u ChatService; „Prijavljeni ste kao Ana. … Profil”, gost dobija poziv na prijavu + `login_required`.
2. Svaki odgovor pretrage počinje „Tražim: tip malo svetla, naziv lavanda.”; `StanjeAgenta.prethodniFilteri`; „nazad” u pretrazi vraća prethodni filter i ponovo pretražuje (bez ranijeg filtera → pocetak); nula pogodaka nudi „nazad” prvi i kaže „Recite „nazad” da uklonim poslednji kriterijum.”
3. Višerečni izrazi se traže reč po reč (jedna za drugom, osnova po reči; „bez” cela); „-an” ima drugu osnovu („iskusn”). „za sobu bez sunca” i „za iskusne” rade.
4. Pretraga usred `nar_kolicina/nar_preuzimanje/nar_potvrda` počinje sa „Prekidam rezervaciju i tražim: …”.
5. ChatService: `confirm`/`quantity`/`pickup` iz Ollame postaju `nlu_fallback` (test sa lažnim fetch).
6. Blok biljke ima „Poslednja recenzija: „…”” (najnovija po datumu, ~60 znakova), „još nema ocena” kad nema.
7. „kup” → cele reči kupi/kupiti/kupim/kupujem; rez po `m.index`; `Preuzimanje` tip u korak.ts; test preimenovan.
Napomena: izraz od više reči dozvoljava osnovu od 3 slova po reči („soba” → „sob”), jedna reč i dalje traži 4.
Rezultat: `npm test` 13 fajlova / 134 testa prolaze; `npm run build` prolazi.

## Ispravka 2
- Disclosure blok u `pravila.ts` dopunjen (stavka 2: ai-log/27 i 29; stavka 3: beleška o ispravci 1; stavka 4: šta je pregled našao); isto stavka 2 u `korak.ts` i `korak.test.ts`. Kod u `pravila.ts` nije menjan.
- „nazad” u pretrazi: odgovor počinje „Tražim: …. Uklonio sam poslednji kriterijum.”
- Biljka bez recenzija: samo „Ocena: još nema ocena”, bez reda „Poslednja recenzija”.
- `npx vitest run src/services/agent`: 3 fajla, 56 testova prolaze. `npm test`: 13 fajlova, 134 testa prolaze. `npm run build`: prolazi.

# Zadatak 13: izveštaj izvršioca

Status: DONE_WITH_CONCERNS (sitne napomene ispod).

## Commiti
- `11e22fc` Zadatak 12: sitne ispravke
- `6bed71e` Zadatak 13: sudo na srpskom i engleskom

## Šta je urađeno

### Sitne ispravke Zadatka 12 (poseban commit)
1. `temperatura` za Lavandu i Ruzmarin je `-15–35 °C` i `-10–35 °C`; `visina` za Poto je `30 cm–2 m` (neutralno za jezik, test `biljkeNaJeziku` i dalje traži isti `spec`). Napomena: „vitice” su izgubljene iz teksta visine.
2. Uklonjeni izvozi `TEKST_SVETLA`/`TEKST_VODE` iz `PlantService.ts` (agent ih ne koristi); test sada čita `recnici.sr/en.biljka.tekstSvetla/tekstVode`.
3. `src/components/mnozina.ts` (+ test) premešten u `src/services/` (`git mv`); uvozi u `i18n/sr.ts` i `agent/korak.ts` ažurirani.
4. `index.html`: `lang="sr-Latn"`.

### Zadatak 13
- **Rečnici agenta:** `src/i18n/agent.sr.ts` (`agentSr`, tip `AgentRecnik = typeof agentSr`) i `agent.en.ts` (`agentEn: AgentRecnik`); `agentRecnici` u `i18n/index.ts`. Srpske rečenice su iste kao ranije.
- **`korak.ts`:** svi tekstovi iz rečnika; `sledeciKorak(..., imeKorisnika?, jezik = 'sr')`, `pozdrav(jezik = 'sr')`, `redoviBiljke/blokBiljke(b, jezik = 'sr')`, novo `brziKriterijumi(jezik)` (`BRZI_KRITERIJUMI` ostaje srpski). Blok biljke na engleskom: name, short description, Type, For, Produced `14 Mar 2026`, Price `1,290 RSD (mid range)`, Rating `4.5 / 5 (2 ratings)`, Latest review `“…”`. Tipovi, grupe i rang idu kroz glavni rečnik (`oznakaTipa`, `oznakaGrupe`, `t.rang`), obrnuti opsezi kroz `obrnutiOpsezi(filter, jezik)`.
- **Filter po nazivu važi na oba jezika:** `filtrirajBiljke` u `korak.ts` traži `filter.naziv` u svim nazivima biljke (`sviNazivi`), pa filter „naziv lavanda” radi i kad se razgovor nastavi na engleskom (i „name lavender” u srpskom interfejsu).
- **`pravila.ts` (`prepoznajPravilima` ima isti potpis):** razume oba jezika uvek. Nova pomoćna `sviNazivi(b)` u `biljkeNaJeziku.ts` daje naziv iz liste + srpski + engleski naziv iz kataloga (po id-u). Engleski nazivi: cela reč ili karakteristična reč (bez dela u zagradi, bez „plant”/„vera”), cele reči i završno „s” (`jednina`, `sadrziFrazu`), pa „hi” nije u „this”, „zz” nije u „jazz”, „order” nije u „borders”. Engleske oznake tipova i grupa iz `recnici.en` daju srpske ključeve u filteru. Nove ključne reči: hi/hello/hey, good morning…, help, back, start over, more, yes/confirm, no/cancel, who am i, my account, order/reserve/buy/purchase, delivery, in person/pickup, find/search/show/browse, under/below/up to/less than, over/above/from/more than/between…and, rating/at least/minimum, description/care/planting, review(s), name, „2 pcs”.
- **R34:** godina je samo 2020–2035 (`20(?:2\d|3[0-5])`) iza „od/do/from/up to” ili sama; „ispod/preko/under/over” je uvek cena; broj sa „dinara/din/rsd” iza je uvek cena (`do 2000 dinara`, `do 2026 dinara`). Posledica: sam broj van opsega (npr. „2000”) više nije datum nego nerazumevanje.
- **Ollama:** `prepoznajOllamom(..., model, jezik = 'sr')`; upit sadrži „Jezik interfejsa: sr/en”, nazive biljaka na oba jezika i srpske ključeve tipova/grupa; validacija ista. `ChatService`: `okolina.jezik?`; upozorenje Ollame iz rečnika agenta.
- **UI:** `PorukaAgenta.jezik` (jezik slanja, pozdrav, greška); `Poruka.tsx` crta kartice i seče uvod po jeziku poruke, pa promena jezika usred razgovora ne menja stare poruke ni ne duplira blok biljaka. `Agent.tsx` šalje `jezik` agentu.

## Fajlovi
Zadatak 12 ispravke: `index.html`, `src/data/biljke.ts`, `src/i18n/sr.ts`, `src/services/PlantService.ts` (+ test), `src/services/mnozina.ts` (+ test, premešteni), `src/services/agent/korak.ts`.
Zadatak 13: novo `src/i18n/agent.sr.ts`, `src/i18n/agent.en.ts`, `src/services/agent/jezik.test.ts`; izmenjeno `src/i18n/index.ts`, `src/services/biljkeNaJeziku.ts`, `src/services/ChatService.ts`, `src/services/agent/{korak,pravila,ollama}.ts`, `ollama.test.ts`, `src/stanje/Agent.tsx`, `src/components/agent/Poruka.tsx`. Svi imaju dopunjen AI USE DISCLOSURE blok.

## TDD
RED (testovi napisani prvi, `src/services/agent/jezik.test.ts` + dopuna `ollama.test.ts`, pre implementacije):
```
 FAIL  src/services/agent/jezik.test.ts > sviNazivi: ...
 FAIL  ... > engleski parnjaci pretrage daju iste namere kao srpski primeri
 FAIL  ... > engleski: cena, opseg i godina
 FAIL  ... > R34: godina je samo 2020–2035; drugi brojevi iza „do/od” su cena
 FAIL  ... > engleske naredbe / količina / nazivi biljaka / tipovi i grupe / mešanje jezika
 FAIL  ... > pozdrav na oba jezika, brzi odgovori (sr, en)
 FAIL  ... > ceo tok naručivanja na engleskom, do create_order
 FAIL  ... > engleski tok / pretraga / pomoć..., promena jezika (2 testa), Ollama upozorenje
 FAIL  src/services/agent/ollama.test.ts > upit sadrži jezik interfejsa i nazive biljaka na oba jezika
 Test Files  2 failed | 18 passed (20)
      Tests  21 failed | 193 postojećih prolazi
```
GREEN (posle implementacije):
```
 Test Files  20 passed (20)
      Tests  214 passed (214)
```
Svi postojeći testovi prolaze nepromenjeni (osim PlantService testa nivoa i premeštenog mnozina testa iz ispravki Zadatka 12).

Pokriveno novim testovima: engleski parnjaci iz briefa („something under 1000”, „indoor plant for beginners”, „do you have lavender”, „rating at least 4”, „order cactus”, „order snake plant”, „start over”, „2” u koraku količine); nazivi iz oba kataloga uz množinu i cele reči; ceo tok naručivanja na engleskom do `create_order` (tačne rečenice) i gost sa `login_required`; engleski odgovori ne sadrže srpske okvirne reči; svaki brzi odgovor koji sudo ponudi (svaka namera u svakom koraku, `sr` i `en`) prepoznaje se u koraku u kom je ponuđen; `BRZI_KRITERIJUMI` u oba jezika su pretraga sa pogocima na stvarnom katalogu; promena jezika usred pretrage i naručivanja; R34.

## Izlaz
`npm test`:
```
 Test Files  20 passed (20)
      Tests  214 passed (214)
```
`npm run build`:
```
dist/index.html                   1.35 kB │ gzip:   0.84 kB
dist/assets/index-DjcpGavS.css   14.41 kB │ gzip:   3.70 kB
dist/assets/index-vKZJwgCj.js   398.21 kB │ gzip: 124.77 kB
✓ built in 99ms
```
`tsc -b` bez grešaka; `npm run lint` bez novih upozorenja (postojeća su ista).

## Provera u pregledaču (sopstveni `vite preview` na 4199 + headless Chrome na 9234, oba zaustavljena)
- Panel je otvoren po podrazumevanju, `<html lang>` = `sr-Latn`, a `en` posle prebacivanja.
- SR: „sobna do 1000” → „Tražim: cena do 1.000 RSD, tip sobna. Našao sam 4 biljke…”, kartice na srpskom; „lavandu” sa suženjem daje nula pogodaka i „nazad”.
- Kucanje na engleskom u srpskom interfejsu („under 1000”, „start over”) radi.
- Promena jezika usred razgovora: stara poruka ostaje na srpskom (i kartice), „back” nastavlja stanje, nove poruke su na engleskom; brzi odgovori na engleskom.
- EN: „indoor plant for beginners” → „Searching: type indoor, target group beginner. I found 5 plants. Showing the first 3:”; „more” → „Plants 4–5 of 5:”; ceo tok posle prijave („order snake plant”, „2”, „delivery”, „yes”) → „Reserved…”, „Open cart”, stavka u korpi.
- SR gost: „naruči lavandu”, „1”, „lično”, „da” → „Prijavi se” → posle prijave sudo sam nastavlja („Nastavljam od potvrde”, „Rezervisano: Lavanda × 1”).
- Na 900 px nema vodoravnog klizanja (885/885).

## Samopregled i napomene
- Ocena u tekstu biljke sada koristi isti rečnik kao UI (`t.ocena.prosek/broj`), pa ceo broj izgleda „4,0 / 5”, a ne „4 / 5” kao ranije; ostatak srpskih rečenica je isti.
- `sviNazivi` na probnim biljkama A, B, C (id 1–3) dodaje i prave nazive tih id-jeva iz kataloga (npr. za B: Lavanda, Zamioculcas, ZZ plant), što ne smeta postojećim testovima.
- Filteri `opis` i `tekstRecenzije` čuvaju reč na jeziku na kome su kucani; ako se jezik promeni usred pretrage, ta reč se ne prevodi (naziv, tip, grupa, cena, ocena, datum su jezički neutralni ili pokriveni).
- Stari brzi odgovori ispod poslednje poruke ostaju na starom jeziku do sledeće poruke (rade, jer prepoznavanje razume oba).
- „care <reč>” ignoriše „for/of/and/about/the/a/an/is” posle sebe da „care for …” ne bi postalo kriterijum opisa.
- Disclosure (3) u ažuriranim fajlovima sadrži dodatnu rečenicu po zadatku; `// AI:` oznake nisu dodavane (cele fajlove piše AI).
- Nije dirano: `ai-log/`, `.sdd/progress.md`, `CLAUDE.md` (netrasirani `CLAUDE.md` i `ai-log/48-…` nisu commitovani).

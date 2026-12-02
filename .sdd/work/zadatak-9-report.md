# Zadatak 9: Panel agenta — izveštaj izvršioca

## Šta je urađeno
- Commit 1 „Normalizacija završetaka redova”: `.gitattributes` (`* text=auto eol=lf`), `git add --renormalize .`, radni fajlovi pretvoreni u LF (10 fajlova bilo je CRLF/mešano).
- Commit 2 „Zadatak 8: sitna ispravka”: „Našao sam 1 biljku” (akuzativ). Novi `mnozinaBiljakaAkuzativ` u `src/components/mnozina.ts` (1 biljku, 2 biljke, 5 biljaka, 21 biljku), korišćen u `korak.ts`; test napisan prvi.
- Commit 3 „Zadatak 9: panel agenta”:
  - `src/stanje/Agent.tsx`: `AgentProvider` + `useAgent()`; `otvoren`, `poruke`, `stanjeAgenta`, `ceka`, `podesavanja`, `otvori`, `zatvori`, `posalji`, `postaviPodesavanja`.
    - Pozdrav pri prvom otvaranju (efekat: panel otvoren i nema poruka). Reset na promenu `demoEpoha` (R10); odgovor koji stigne posle reseta se odbacuje.
    - `posalji`: zaštita od slanja dok se čeka (ref), `ime` korisnika ide kao `okolina.ime` (R26), `upozorenje` se prikazuje jednom kao sistemska poruka.
    - `create_order`: `izvrsiNarudzbu` se poziva u `posalji` kad stigne odgovor (jednom po prilogu; ne u renderu ni efektu); koristi `proveriDodavanje`/`tekstDodavanja`; poruka dobija stvarni ishod (uspeh, povećana količina ili odbijeno zbog 99) i uz njega ide obaveštenje sa akcijom „Otvori korpu” kao u dijalogu rezervacije.
    - R22: efekat nad `aktivni` (preko korisničkog imena) + ref-zastavica „poslednji odgovor je login_required”; kad se korisnik prijavi i korak je `nar_potvrda`, dodaje se sistemska poruka i šalje „da” tačno jednom. Efekat živi u provajderu iznad ruta, pa radi na kojoj god stranici korisnik završi (Prijava vraća na `/profil`, panel ostaje otvoren sa razgovorom).
    - Fokus: `otvori()` pamti element koji je otvorio panel; `zatvori()` vraća fokus na njega (ili na `#sudo-dugme` ako ga nema), samo ako je fokus bio u panelu.
  - `src/components/agent/Panel.tsx`: `<aside aria-label="sudo, asistent">` uvek montiran (`hidden` kad je zatvoren, da `aria-controls` uvek pokazuje na postojeći element); Ctrl+K (preventDefault; ignoriše se kad je otvoren modalni dijalog), Escape (samo kad je panel otvoren i nema `dialog[open]`), fokus u polje pri otvaranju, skrol na dno, `aria-live="polite"`, „sudo razmišlja…”, polje i dugme onemogućeni dok se čeka (posle odgovora fokus se vraća u polje), zupčanik za podešavanja, skriveni `<label>` „Poruka za sudo”.
  - `src/components/agent/Poruka.tsx`: prefiks `sudo>` / `$` / `#` (sistemska), `white-space: pre-wrap`, kartice za `plant_list` sa linkom „otvori biljku”, „Otvori korpu”, „Prijavi se”, brzi odgovori samo ispod poslednje poruke. Tekst odgovora sa biljkama je „uvod + blokovi”; blokove crtaju kartice, pa se u poruci ostavlja samo uvod (bez dupliranja). Zbog toga su u `korak.ts` izvezeni `redoviBiljke` i `blokBiljke` (ponašanje isto).
  - `src/components/agent/Podesavanja.tsx`: „Koristi Ollamu” (onemogućeno uz vidljiv razlog dok je model prazan), „Adresa servera” (podrazumevano `http://localhost:11434`), „Model”; objašnjenje uz prekidač.
  - `src/components/agent/agent.css`: pravac A, sve pod `.agent-panel`.
  - Podešavanja u `src/services/skladiste.ts` (`KLJUC_OLLAMA = 'rootkit_ollama'`, `OLLAMA_PODRAZUMEVANO`, `ucitajOllamu`, `sacuvajOllamu`; provera oblika, try/catch; uključena bez modela se učitava kao isključena). Namerno van `KLJUCEVI`, pa ih „Vrati demo podatke” ne briše. Odlučio sam se za `skladiste.ts` (jedino mesto sa `localStorage` uz `namera.ts`), ne za novi fajl u `services/`.
  - Izmene: `Zaglavlje.tsx` (dugme sudo: `id`, `aria-expanded`, `aria-controls`, `aria-keyshortcuts`), `Pocetna.tsx` i `BiljkaStrana.tsx` („Pitaj sudo” otvara panel), `App.tsx` (`AgentProvider` iznad ruta, `<Panel />` u rasporedu, klasa `agent-otvoren`), `styles.css`.
- Raspored: na širini ≥ 1200 px sadržaj se pomera ulevo (`padding-right: 400px`), pa panel ne prekriva stranicu i dugme sudo; ispod toga panel (širina `min(400px, 100vw)`) leži preko desnog dela. Obaveštenja prelaze na levu stranu dok je panel otvoren. Bez modalne pozadine i bez zamke fokusa.

## TDD
RED (test napisan pre koda):
```
 FAIL  mnozina.test.ts > mnozinaBiljakaAkuzativ ... (mnozinaBiljakaAkuzativ nije definisana)  Tests  1 failed | 4 passed (5)
 skladiste.test.ts (14 tests | 5 failed)  × ucitajOllamu ... TypeError: ucitajOllamu is not a function
```
GREEN: `Tests  14 passed (14)` (skladiste), a zatim ceo skup ispod.

## npm test
```
 Test Files  13 passed (13)
      Tests  140 passed (140)
```
## npm run build
```
> tsc -b && vite build
✓ 71 modules transformed.
dist/index.html                   0.88 kB │ gzip:   0.59 kB
dist/assets/index-CHcrWz3_.css   12.63 kB │ gzip:   3.29 kB
dist/assets/index-B5Neg3vu.js   350.54 kB │ gzip: 109.33 kB
✓ built in 97ms
```
`npm run lint` (oxlint): samo upozorenja istog tipa kao u postojećem kodu (ref u renderu i izvoz konstanti iz `.tsx`, kao u `Stanje.tsx`).

## Provera u pregledaču (kratka, na već pokrenutom dev serveru, port 5173; ništa nisam pokretao niti gasio)
- Dugme sudo: `aria-expanded=true`, fokus u polju, pozdrav i brzi odgovori; „do 1000” daje tekst + 3 kartice sa linkom; nema vodoravnog klizanja na ~900 px.
- Escape zatvara panel i fokus ide na `#sudo-dugme`; Escape sa otvorenim dijalogom ga ne zatvara; Ctrl+K otvara i fokusira polje.
- Prijavljen: naručivanje Poto × 2 → u korpi tačno jedna stavka sa količinom 2.
- Gost: naručivanje → „Prijavi se” → prijava → sudo sam piše „Prijavljeni ste. Nastavljam od potvrde.”, šalje „da”, količina u korpi povećana tačno za 1 (nije duplirano).
- „Vrati demo podatke” sa otvorenim panelom: razgovor se vraća na pozdrav; `rootkit_ollama` ostaje; prekidač onemogućen dok je model prazan.
- Nisam proveravao: svih 7 stranica ponaosob, rad samo tastaturom do kraja, Ollamu (nema servera; samo stub u Zadatku 8).

## Samopregled
- Nijedna adresa osim podrazumevane `http://localhost:11434` ne postoji u kodu; nema novih paketa; nema `dangerouslySetInnerHTML`.
- LF u svim fajlovima; svaki izmenjen/nov fajl ima ažuriran AI USE DISCLOSURE i praznu REFLEKSIJU.
- Oznake commit poruka: `Co-Authored-By: Claude Sonnet 5.5` (po atribuciji sesije), dok `zajednicko.md` pominje Opus 5.5; kontroler da odluči ako treba jedinstveno.

## Napomene / zabrinutosti
- Za React komponente nema jediničnih testova (okruženje je node bez jsdom, po pravilu 1); ponašanje je provereno ručno u pregledaču kao gore.
- Obaveštenje „Otvori korpu” dodato uz poruku u panelu radi doslednosti sa dijalogom; ako se ne želi dupliranje potvrde, ukloniti jedan poziv `s.obavesti` u `izvrsiNarudzbu`.
- Posle prijave iz panela Prijava vraća na `/profil` (nema zapamćene putanje); panel ostaje otvoren sa razgovorom. Ako je korisnik zatvorio panel pre prijave, sudo ipak nastavlja i javlja preko obaveštenja, ali panel se ne otvara sam.
- Dev server je pri jednom HMR osvežavanju zadržao stariji moduo `Pocetna.tsx` (prelazno stanje usred mojih izmena); rešeno `touch`-om i ponovnim učitavanjem, u kodu nema problema.

---

# Ispravka 1 (ai-log/33-zadatak9-ispravka1.md)

1. `agent.css`: dodata prazna REFLEKSIJA na kraju.
2. Fokus: `otvori()` pamti otvarač samo ako je pravi element (ne `body`/`html`); `zatvori()` vraća fokus kad je fokus u panelu ILI na `body` (npr. polje onemogućeno dok se čeka); cilj je otvarač ako postoji, povezan je i nije `:disabled`, inače `#sudo-dugme`.
3. Širina: panel je `var(--agent-sirina, min(400px, 45vw))`; dok je otvoren, `.aplikacija.agent-otvoren` ima `padding-right` iste širine na SVIM širinama (uklonjen media query ≥ 1200), pa se pomeraju zaglavlje, sadržaj i podnožje.
4. „Prijavi se” u panelu poziva `zapamti({ putanja })` (bez razloga i rezervacije; `jeZapamceno` to već propušta, test postoji u `namera.test.ts`); ne piše se ako je korisnik već na `/prijava` ili `/registracija`. Posle prijave Prijava vraća na zapamćenu stranicu; sudo i dalje nastavlja tačno jednom.
5. `Poruka.tsx`: „Otvori korpu” samo kad je `poruka.uspeh`; `izvrsiNarudzbu` sada vraća `{ tekst, uspeh }`.

Provera u pregledaču (dev server na 5173):
- 900 px, panel otvoren: širina panela 400 px; najdesnija ivica sadržaja = leva ivica panela na `/`, `/katalog`, `/biljka/1`, `/prijava`, `/registracija` i `/korpa` (prijavljen); `scrollWidth` ≤ `innerWidth` (nema vodoravnog klizanja).
- 1280 px: panel od x=865, nema vodoravnog klizanja. Gost sa `/katalog`: naručivanje → „Prijavi se” → prijava → povratak na `/katalog`; sudo sam potvrdio, u korpi količina povećana tačno za 1; link „Otvori korpu” prikazan samo uz uspešnu rezervaciju.
- Ctrl+K sa fokusom na body otvara panel (fokus u polju), Escape zatvara i fokus ide na `#sudo-dugme`.
- Konzola: bez grešaka.
- Nije proverena Escape tokom čekanja odgovora (pravila odgovaraju odmah; putanja koda pokrivena uslovom `a === document.body`).

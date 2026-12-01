# Rootkit — plan izrade

> **Za sesiju koja gradi:** izvršava se po `RAD-SA-AGENTIMA.md` (u korenu arhive): jedan podagent izvršilac po zadatku, pregledač posle svakog zadatka, završni pregled celog projekta. Koraci imaju kućice (`- [ ]`) za praćenje.

**Cilj:** interaktivni prototip prodavnice biljaka „Rootkit” sa agentom „sudo”, po zadatku iz IČR i odobrenom dizajnu.

**Arhitektura:** React aplikacija bez servera. Sva pravila (pretraga, korpa, korisnici, agent) su čiste funkcije u `src/services/`, pokrivene Vitest testovima; stranice u `src/views/` ih samo pozivaju i prikazuju. Stanje je u jednom React kontekstu i u `localStorage`.

**Tehnologije:** React, Vite, TypeScript, `react-router-dom`, Vitest. Bez biblioteka za izgled.

**Specifikacija:** `DIZAJN.md` (isti folder). Zadatak: `_teams/Interakcija covek-racunar/Class Materials/Ispit i tema semestralnog projekta/2026/ICR tema za semestralni projekat 2026.pdf`. Izgled: `mockup-izgled.html`, pravac B (klasa `tB`); panel agenta po pravcu A (klasa `tA`). Ako se plan i dizajn razlikuju, važi dizajn; ako se dizajn i zadatak razlikuju, važi zadatak.

## Opšta ograničenja

- Folder projekta: `interakcija covek-racunar/Projekat/`. `git init` u njemu; commit posle svakog zadatka. Bez udaljenog repoa, bez `push`, bez objavljivanja.
- Zavisnosti: `react`, `react-dom`, `react-router-dom`; razvojne: ono što donosi Vite šablon `react-ts` i `vitest`. Svaka druga zavisnost traži odobrenje korisnika. Ništa se ne instalira globalno.
- Node 26.14.0, npm 11. Ako `npm install`, `npm run build` ili `npm test` ne rade zbog verzije Node-a, stati i pitati korisnika.
- Samo funkcijske komponente i hook-ovi; bez klasa. Funkcije u `src/services/` (osim `skladiste.ts` i `ollama.ts`) su čiste: bez `localStorage`, `Date.now`, `Math.random`, `fetch`; vreme i id dobijaju kao argumente.
- Bez `dangerouslySetInnerHTML`. Odgovor agenta je podatak, komponenta ga crta.
- Jezik interfejsa: srpski, latinica, sa dijakriticima. Imena u kodu: srpski bez dijakritika (izuzeci po ugledu na vežbe: `PlantService`, `UserService`, `ChatService`, `handleUserInput`, vrednosti `intent`).
- CSS se piše ručno, sa promenljivama iz mockupa (`--bg`, `--panel`, `--ink`, `--mute`, `--line`, `--acc`). Kontrast teksta najmanje 4,5:1. Sve radi tastaturom; fokus je vidljiv; svako polje forme ima `<label>`.
- Uređaj je laptop (širina 1280). Na širini 900 ništa ne sme da se preklapa niti da izazove vodoravno klizanje.
- Slike biljaka su sopstveni SVG crteži. Bez tuđih fotografija, fontova sa mreže i spoljnih skripti.
- Adresa profesorovog Ollama servera se ne upisuje ni u kod ni u dokumente.
- **Prijava korišćenja AI** (Sporazum o korišćenju VI, Odeljak D, „Format prijave”):
  - Svaki fajl sa kodom počinje blokom komentara `AI USE DISCLOSURE` sa četiri stavke: (1) alat — `Anthropic. (2026). Claude Code (Claude Opus 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code` (APA 7); (2) upit — putanja do upita u `ai-log/` iz kog je fajl nastao; (3) kako je izlaz korišćen i menjan — iz dnevnika i nalaza pregleda; (4) uočena ograničenja ili greške — iz nalaza pregleda, ili „nisu uočena”.
  - Kad je AI napisao samo deo fajla, taj deo se označava inline komentarom `// AI:`.
  - Na kraju svakog fajla sa kodom stoji prazan komentar `REFLEKSIJA (autor, 50–100 reči):`. Popunjava ga autor, ne agent.
  - Svaki upit poslat podagentu (izvršiocu, pregledaču, ispravci) čuva se doslovno kao `ai-log/NN-zadatakN-uloga.md`, pre slanja.
- Posle svakog zadatka: `npm test` i `npm run build` prolaze, a izlaz je viđen.

## Na šta pregled posebno pazi

1. **Rezervacija bez prijave** → korisnik ide na prijavu i posle nje se vraća na započetu radnju; rezervacija se ne gubi i ne duplira. (Zadatak 6.)
2. **Pokvaren ili prazan `localStorage`** (ručno izmenjen, stara verzija) → aplikacija se učitava sa demo podacima, bez bele strane. (Zadatak 3.)
3. **Pretraga bez rezultata i besmislen opseg** (cena od veće do manje, datum od posle do) → poruka šta promeniti, bez greške. (Zadaci 2 i 5.)
4. **Agent i nerazumljiv unos, prazan unos, unos dok traje naručivanje** → sudo ostaje u toku, nudi brze odgovore, „nazad” i „ispočetka” uvek rade. (Zadatak 8.)
5. **Ollama nedostupna ili vraća neispravan JSON** → sudo to kaže jednom i nastavlja sa pravilima; aplikacija ne staje. (Zadatak 8.)

---

### Zadatak 1: Skelet aplikacije

**Fajlovi:** ceo Vite projekat u korenu foldera; `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/views/*.tsx` (prazne stranice), `src/components/Zaglavlje.tsx`, `src/components/Podnozje.tsx`, `src/dim.test.ts`, `.gitignore`, `ai-log/`.

**Daje sledećima:** putanje `/`, `/katalog`, `/biljka/:id`, `/korpa`, `/prijava`, `/registracija`, `/profil`, nepoznata putanja → `/`; komande `npm run dev` (port 5173), `npm test` (= `vitest run`), `npm run build`.

- [ ] Napraviti projekat šablonom `react-ts` u korenu foldera, ne brišući `DIZAJN.md`, `PLAN.md`, `mockup-izgled.html`. Dodati `react-router-dom` i `vitest`; skripta `"test": "vitest run"`.
- [ ] Test `src/dim.test.ts`: `expect(1 + 1).toBe(2)`. `npm test` → 1 prolazi.
- [ ] `styles.css`: promenljive i osnovni stilovi pravca B iz mockupa (podloga, tabela, dugme, oznaka, polje).
- [ ] `Zaglavlje`: logo `>_ rootkit`, polje brze pretrage, Katalog, Korpa, Profil/Prijava, dugme sudo (još bez funkcije). `Podnozje`: dugme „Vrati demo podatke” (još bez funkcije). Svaka stranica prikazuje svoj naslov.
- [ ] `git init`, `.gitignore` (`node_modules`, `dist`), commit.

**Provera:** `npm test` → 1 prolazi; `npm run build` bez grešaka; u pregledaču svih 7 putanja prikazuje zaglavlje i svoj naslov, bez grešaka u konzoli.

---

### Zadatak 2: Modeli, biljke i pretraga

**Fajlovi:** `src/models/modeli.ts`, `src/data/biljke.ts`, `src/services/tekst.ts`, `src/services/PlantService.ts`, `src/services/PlantService.test.ts`.

**Daje sledećima:**

```ts
// modeli.ts
type Status = "rezervisano" | "pristiglo" | "otkazano"
type Preuzimanje = "dostava" | "licno"
type Nivo = 1 | 2 | 3 | 4 | 5
interface Recenzija { autor: string; datum: string; ocena: number; tekst: string }        // datum: "YYYY-MM-DD"
interface Biljka { id: number; sifra: string; naziv: string; opis: string; sadnja: string; nega: string[];
  tipovi: string[]; ciljneGrupe: string[]; datumProizvodnje: string; cena: number;
  spec: { svetlo: Nivo; voda: Nivo; temperatura: string; visina: string }; recenzije: Recenzija[] }
interface Filter { naziv?: string; opis?: string; tipovi?: string[]; ciljnaGrupa?: string;
  datumOd?: string; datumDo?: string; cenaOd?: number; cenaDo?: number; minOcena?: number; tekstRecenzije?: string }
interface Korisnik { ime: string; prezime: string; email: string; telefon: string; adresa: string;
  omiljeneVrste: string[]; korisnickoIme: string; lozinka: string }
interface Rezervacija { id: string; korisnickoIme: string; biljkaId: number; kolicina: number; preuzimanje: Preuzimanje;
  napomena: string; status: Status; recenzija?: { ocena: number; tekst: string }; datum: string }

// tekst.ts
normalizuj(s: string): string                      // mala slova, bez dijakritika (đ → d), bez viška razmaka
// PlantService.ts
BILJKE: Biljka[]                                   // 12 biljaka iz data/biljke.ts
prosecnaOcena(b: Biljka): number                   // zaokruženo na 1 decimalu; 0 bez recenzija
brojOcena(b: Biljka): number
rangCene(cena: number): "niži" | "srednji" | "viši"   // < 1000, 1000–2500, > 2500
filtriraj(biljke: Biljka[], f: Filter): Biljka[]
sviTipovi(biljke: Biljka[]): string[]              // jedinstveni, po abecedi
sveCiljneGrupe(biljke: Biljka[]): string[]
TEKST_SVETLA: Record<Nivo, string>; TEKST_VODE: Record<Nivo, string>
```

Pravila za `filtriraj`: prazan filter vraća sve; tekst se poredi preko `normalizuj` kao podniz; `opis` traži u `opis + sadnja + nega`; `tipovi` — biljka ima bar jedan od izabranih; `ciljnaGrupa` — tačno poklapanje posle `normalizuj`; granice datuma i cene su uključive; `minOcena` poredi sa `prosecnaOcena`; `tekstRecenzije` traži u tekstovima recenzija; različiti kriterijumi se sabiraju (svi moraju da važe).

- [ ] Testovi nad tri probne biljke definisane u testu (ne nad katalogom): A = „Sansevierija”, 1290 RSD, tipovi `["sobna", "malo svetla"]`, ciljna grupa `["početnik"]`, datum `2026-09-12`, nega sadrži „zaliti”, recenzije ocena 5 i 4 (jedna sa tekstom „raste pored kućišta”); B = „Lavanda”, 890, `["baštenska"]`, `["iskusan"]`, `2026-04-01`, jedna recenzija ocena 3; C = „Kaktus”, 2600, `["sobna", "retko zalivanje"]`, `["poklon"]`, `2025-11-20`, bez recenzija.

```ts
expect(normalizuj("  Čaj  ŠĐŽ ")).toBe("caj sdz")
expect(prosecnaOcena(A)).toBe(4.5); expect(prosecnaOcena(C)).toBe(0); expect(brojOcena(A)).toBe(2)
expect([999, 1000, 2500, 2501].map(rangCene)).toEqual(["niži", "srednji", "srednji", "viši"])
const imena = (f: Filter) => filtriraj([A, B, C], f).map(b => b.naziv)
expect(imena({})).toEqual(["Sansevierija", "Lavanda", "Kaktus"])
expect(imena({ naziv: "SANSE" })).toEqual(["Sansevierija"])
expect(imena({ opis: "zaliti" })).toEqual(["Sansevierija"])
expect(imena({ tipovi: ["baštenska", "retko zalivanje"] })).toEqual(["Lavanda", "Kaktus"])
expect(imena({ ciljnaGrupa: "pocetnik" })).toEqual(["Sansevierija"])
expect(imena({ datumOd: "2026-04-01", datumDo: "2026-09-12" })).toEqual(["Sansevierija", "Lavanda"])
expect(imena({ cenaOd: 890, cenaDo: 1290 })).toEqual(["Sansevierija", "Lavanda"])
expect(imena({ cenaOd: 2000, cenaDo: 1000 })).toEqual([])
expect(imena({ minOcena: 4 })).toEqual(["Sansevierija"])
expect(imena({ tekstRecenzije: "kucista" })).toEqual(["Sansevierija"])
expect(imena({ tipovi: ["sobna"], cenaDo: 2000 })).toEqual(["Sansevierija"])
// katalog
expect(BILJKE.length).toBe(12); expect(new Set(BILJKE.map(b => b.id)).size).toBe(12)
BILJKE.forEach(b => { expect(b.recenzije.length).toBeGreaterThanOrEqual(2); expect(b.nega.length).toBeGreaterThan(0);
  expect(b.tipovi.length).toBeGreaterThan(0); expect(b.ciljneGrupe.length).toBeGreaterThan(0); expect(b.datumProizvodnje).toMatch(/^\d{4}-\d{2}-\d{2}$/) })
```

- [ ] Napisati 12 biljaka: prava imena biljaka koje podnose uslove na radnom stolu, plus bar dve baštenske i jedna rezana; cene pokrivaju sva tri ranga; ciljne grupe iz skupa početnik / kancelarija / soba bez sunca / iskusan / poklon; šifre oblika `SNS-01`.
- [ ] Implementirati funkcije; `npm test` prolazi; commit.

---

### Zadatak 3: Korisnici, rezervacije i skladište

**Fajlovi:** `src/services/UserService.ts`, `src/services/rezervacije.ts`, `src/services/skladiste.ts`, `src/data/demo.ts`, testovi uz prva dva.

**Daje sledećima:**

```ts
// UserService.ts (čisto)
validirajKorisnika(k: Korisnik, postojeci: Korisnik[], staroIme?: string): Record<string, string>   // polje → poruka; {} = ispravno
registruj(korisnici: Korisnik[], novi: Korisnik): { ok: true; korisnici: Korisnik[] } | { ok: false; greske: Record<string, string> }
prijavi(korisnici: Korisnik[], korisnickoIme: string, lozinka: string): Korisnik | null
izmeniProfil(korisnici: Korisnik[], korisnickoIme: string, izmene: Korisnik): { ok: true; korisnici: Korisnik[] } | { ok: false; greske: Record<string, string> }
// rezervacije.ts (čisto)
rezervisi(sve: Rezervacija[], ulaz: { korisnickoIme: string; biljkaId: number; kolicina: number; preuzimanje: Preuzimanje; napomena: string }, id: string, datum: string): Rezervacija[]
izmeni(sve: Rezervacija[], id: string, izmene: { kolicina: number; preuzimanje: Preuzimanje; napomena: string }): Rezervacija[]
otkazi(sve: Rezervacija[], id: string): Rezervacija[]
oznaciPristiglo(sve: Rezervacija[], id: string): Rezervacija[]
obrisi(sve: Rezervacija[], id: string): Rezervacija[]
oceni(sve: Rezervacija[], id: string, ocena: number, tekst: string): Rezervacija[]
ukupno(sve: Rezervacija[], korisnickoIme: string, biljke: Biljka[]): number
// skladiste.ts (jedino mesto sa localStorage)
KLJUCEVI = { korisnici: "rootkit_korisnici", aktivni: "rootkit_aktivni", rezervacije: "rootkit_rezervacije", recenzije: "rootkit_recenzije" }
ucitaj(): { korisnici: Korisnik[]; aktivni: string | null; rezervacije: Rezervacija[]; recenzije: Record<number, Recenzija[]> }
sacuvaj(stanje): void
vratiDemoPodatke(): void
// demo.ts
DEMO_KORISNIK: Korisnik           // korisnickoIme "demo", lozinka "demo123"
DEMO_REZERVACIJE: Rezervacija[]   // po jedna u svakom od tri statusa
```

Pravila: `validirajKorisnika` — sva polja obavezna, bar jedna omiljena vrsta, email sadrži `@` i tačku posle njega, telefon najmanje 6 cifara, lozinka najmanje 6 znakova, korisničko ime jedinstveno (osim `staroIme`). `rezervisi` — ako isti korisnik već ima istu biljku u statusu „rezervisano”, povećava joj količinu i ne dodaje red. `izmeni` i `otkazi` deluju samo na „rezervisano”; `obrisi` i `oceni` samo na „pristiglo”; `oceni` samo jednom i samo za ocenu 1–5; `kolicina` mora biti ceo broj od 1 do 99; u svim ostalim slučajevima vraća se isti niz. `ukupno` = zbir `cena × kolicina` za „rezervisano” stavke tog korisnika. Nijedna funkcija ne menja ulazni niz. `ucitaj` vraća demo podatke ako ključ ne postoji ili se ne može parsirati.

- [ ] Testovi (probne biljke A = 1290, B = 890 kao u zadatku 2; korisnik `ana`):

```ts
const u = { korisnickoIme: "ana", biljkaId: 1, kolicina: 2, preuzimanje: "dostava" as const, napomena: "" }
const r1 = rezervisi([], u, "r1", "2026-12-02")
expect(r1).toEqual([{ id: "r1", ...u, status: "rezervisano", datum: "2026-12-02" }])
const r2 = rezervisi(r1, { ...u, kolicina: 1 }, "r2", "2026-12-03")
expect(r2.length).toBe(1); expect(r2[0].kolicina).toBe(3); expect(r1[0].kolicina).toBe(2)   // ulaz nije menjan
expect(rezervisi(r1, { ...u, kolicina: 0 }, "x", "2026-12-03")).toBe(r1)
expect(izmeni(r1, "r1", { kolicina: 5, preuzimanje: "licno", napomena: "zvati" })[0]).toMatchObject({ kolicina: 5, preuzimanje: "licno", napomena: "zvati" })
expect(obrisi(r1, "r1")).toBe(r1)                       // rezervisano se ne briše
expect(oceni(r1, "r1", 5, "ok")).toBe(r1)               // rezervisano se ne ocenjuje
expect(otkazi(r1, "r1")[0].status).toBe("otkazano")
const p = oznaciPristiglo(r1, "r1"); expect(p[0].status).toBe("pristiglo")
expect(izmeni(p, "r1", { kolicina: 9, preuzimanje: "licno", napomena: "" })).toBe(p)
expect(oceni(p, "r1", 6, "x")).toBe(p)
const o = oceni(p, "r1", 4, "lepa"); expect(o[0].recenzija).toEqual({ ocena: 4, tekst: "lepa" })
expect(oceni(o, "r1", 1, "opet")).toBe(o)
expect(obrisi(p, "r1")).toEqual([])
const mix = [...rezervisi(r1, { ...u, biljkaId: 2, kolicina: 1 }, "r3", "2026-12-03"), { ...p[0], id: "r4" }]
expect(ukupno(mix, "ana", [A, B])).toBe(2 * 1290 + 890); expect(ukupno(mix, "marko", [A, B])).toBe(0)
// korisnici
const dobar: Korisnik = { ime: "Ana", prezime: "Anić", email: "ana@primer.rs", telefon: "0641234567", adresa: "Ulica 1, Beograd", omiljeneVrste: ["sobna"], korisnickoIme: "ana", lozinka: "tajna1" }
expect(validirajKorisnika(dobar, [])).toEqual({})
expect(Object.keys(validirajKorisnika({ ...dobar, email: "ana", lozinka: "123", omiljeneVrste: [], ime: " " }, [])).sort()).toEqual(["email", "ime", "lozinka", "omiljeneVrste"])
expect(validirajKorisnika(dobar, [dobar])).toHaveProperty("korisnickoIme")
expect(validirajKorisnika(dobar, [dobar], "ana")).toEqual({})
const reg = registruj([], dobar); expect(reg.ok && reg.korisnici.length).toBe(1)
expect(prijavi([dobar], "ana", "tajna1")).toEqual(dobar); expect(prijavi([dobar], "ana", "pogresna")).toBeNull(); expect(prijavi([dobar], "niko", "tajna1")).toBeNull()
// demo
expect(DEMO_REZERVACIJE.map(r => r.status).sort()).toEqual(["otkazano", "pristiglo", "rezervisano"])
expect(validirajKorisnika(DEMO_KORISNIK, [])).toEqual({})
```

- [ ] Implementirati; `skladiste.ts` proveriti ručno u pregledaču (upisati `rootkit_rezervacije = "{pokvareno"` u konzoli, osvežiti → aplikacija radi sa demo podacima). Commit.

---

### Zadatak 4: Zajedničko stanje i zajedničke komponente

**Fajlovi:** `src/stanje/Stanje.tsx`, `src/components/` — `Ocena.tsx`, `StatusOznaka.tsx`, `Obavestenja.tsx`, `Potvrda.tsx`, `CrtezBiljke.tsx`, `Merac.tsx`; izmene `Zaglavlje.tsx`, `Podnozje.tsx`, `main.tsx`.

**Daje sledećima:**

```ts
useStanje(): {
  korisnici: Korisnik[]; aktivni: Korisnik | null; rezervacije: Rezervacija[]; biljke: Biljka[]   // biljke = BILJKE + recenzije iz skladišta
  prijava(korisnickoIme: string, lozinka: string): boolean; odjava(): void
  registracija(k: Korisnik): Record<string, string>; izmenaProfila(k: Korisnik): Record<string, string>
  rezervisi(biljkaId: number, kolicina: number, preuzimanje: Preuzimanje, napomena: string): void
  izmeni(id, izmene): void; otkazi(id): void; oznaciPristiglo(id): void; obrisi(id): void; vratiObrisano(): void
  oceni(id: string, ocena: number, tekst: string): void   // upisuje i recenziju biljke, autor „Ime P.”
  obavesti(tekst: string, akcija?: { tekst: string; na: () => void }): void
  vratiDemo(): void
}
<Ocena vrednost={4.6} broj={23} />      // pet listića + „4,6 / 5 (23 ocene)”; bez ocena: „još nema ocena”
<Ocena izbor vrednost={n} naPromenu={f} />   // biranje 1–5 tastaturom i mišem
<StatusOznaka status="rezervisano" />   // boja i tekst
<Potvrda naslov pitanje potvrdi otkazi />
<CrtezBiljke id={b.id} />               // SVG; bar 4 različita oblika raspoređena po id-u
<Merac nivo={2} tekst="na 2–3 nedelje" />
```

Svaka izmena stanja se odmah čuva preko `sacuvaj`. Id rezervacije i datum pravi kontekst (`crypto.randomUUID()`, današnji datum), ne čiste funkcije. Obaveštenja nestaju posle 6 s, imaju `role="status"` i mogu se zatvoriti. Množina u srpskom: „1 ocena”, „2 ocene”, „5 ocena”.

- [ ] Test `src/components/mnozina.test.ts` za funkciju `mnozinaOcena(n: number): string`: `[1, 2, 4, 5, 11, 21, 22, 25].map(mnozinaOcena)` → `["ocena", "ocene", "ocene", "ocena", "ocena", "ocena", "ocene", "ocena"]`.
- [ ] Zaglavlje: broj „rezervisanih” stavki uz Korpu samo kad je korisnik prijavljen; Profil ili Prijava prema stanju. Podnožje: „Vrati demo podatke” uz `Potvrda`.
- [ ] Commit.

**Provera u pregledaču:** privremena stranica nije potrebna; pregledač proverava komponente kroz zadatke 5–7.

---

### Zadatak 5: Početna, Katalog i stranica biljke

**Fajlovi:** `src/views/Pocetna.tsx`, `Katalog.tsx`, `BiljkaStrana.tsx`; `src/components/KarticaBiljke.tsx`, `Filteri.tsx`, `DijalogRezervacije.tsx`; `src/services/filterUrl.ts` + test.

**Daje sledećima:** `<DijalogRezervacije biljka naZatvori />` (količina, preuzimanje sa prikazom adrese iz profila, napomena); `filterUAdresu(f: Filter): string` i `filterIzAdrese(upit: string): Filter`.

- [ ] Test: za `f = { naziv: "sanse", tipovi: ["sobna", "malo svetla"], cenaOd: 500, cenaDo: 2000, minOcena: 4 }` važi `filterIzAdrese(filterUAdresu(f))` → `f`; `filterIzAdrese("")` → `{}`; `filterIzAdrese("cenaOd=abc&minOcena=9")` → `{}`.
- [ ] Katalog: sedam kontrola iz dizajna (naziv, opis, tip, ciljna grupa, datum od–do, cena od–do, recenzije: najmanja ocena i tekst), svaka sa oznakom i kratkim objašnjenjem; filter živi u adresi (`/katalog?…`), pa „nazad” u pregledaču vraća prethodnu pretragu; aktivni filteri kao oznake koje se pojedinačno uklanjaju, „Obriši sve”, broj rezultata. Prazan rezultat i obrnut opseg: poruka sa predlogom. Brza pretraga iz zaglavlja vodi na `/katalog?naziv=…`.
- [ ] Kartica: crtež, naziv, šifra, ocena, tri oznake, cena, „Rezerviši”, link na stranicu biljke.
- [ ] Stranica biljke: sve iz zadatka (naziv, opis, sadnja, nega, tipovi, ciljne grupe, datum proizvodnje, cena, recenzije sa autorom, datumom i ocenom), tabela „Specifikacija”, „Uputstvo za održavanje”, putanja „Katalog / naziv”, „Rezerviši”, „Pitaj sudo” (otvara panel; do zadatka 9 bez funkcije). Nepostojeći id: poruka i link na katalog.
- [ ] Rezervisanje kao prijavljen korisnik: dijalog → obaveštenje „Rezervisano” sa akcijom „Otvori korpu”. Kao gost: vidi zadatak 6.
- [ ] Početna: kratak opis prodavnice, tri najbolje ocenjene biljke, ulaz u katalog, poziv „Pitaj sudo”.
- [ ] Commit.

**Provera u pregledaču:** svaki od 7 kriterijuma sam daje očekivan podskup; dva zajedno sužavaju; „Obriši sve” vraća 12; širina 900 bez vodoravnog klizanja; bez grešaka u konzoli.

---

### Zadatak 6: Prijava, registracija, profil i zaštita

**Fajlovi:** `src/views/Prijava.tsx`, `Registracija.tsx`, `Profil.tsx`; `src/components/Zasticeno.tsx`, `FormaKorisnika.tsx`; `src/services/namera.ts` + test.

**Daje sledećima:** `<Zasticeno>` oko `/korpa` i `/profil`; zapamćena radnja:

```ts
type Zapamceno = { putanja: string; rezervacija?: { biljkaId: number; kolicina: number; preuzimanje: Preuzimanje; napomena: string } }
zapamti(z: Zapamceno): void; uzmi(): Zapamceno | null      // sessionStorage, uzmi() briše
```

- [ ] Test: `zapamti(z); uzmi()` → `z`; drugi `uzmi()` → `null`; pokvaren sadržaj u `sessionStorage` → `null`.
- [ ] Gost na „Rezerviši”: dijalog rezervacije se popunjava normalno, a na potvrdu ide na `/prijava` sa objašnjenjem „Prijavite se da dovršite rezervaciju”; posle prijave ili registracije rezervacija se izvršava jednom, korisnik se vraća na stranicu sa koje je krenuo i vidi obaveštenje. Gost na `/korpa` ili `/profil`: prijava, pa povratak.
- [ ] Prijava: korisničko ime i lozinka, greška „Pogrešno korisničko ime ili lozinka” bez brisanja unetog imena, vidljiv okvir „Demo nalog: demo / demo123” sa dugmetom „Popuni”, link na registraciju.
- [ ] Registracija i Profil dele `FormaKorisnika`: sva polja iz zadatka, omiljene vrste kao polja za potvrdu iz `sviTipovi`, poruka greške pored polja pri napuštanju polja i pri slanju, fokus na prvo neispravno polje. Profil: pregled, „Izmeni”, „Sačuvaj”/„Odustani”, „Odjavi se”. Uspeh daje obaveštenje.
- [ ] Commit.

**Provera u pregledaču:** tok gost → Rezerviši → prijava demo nalogom → jedna nova stavka u korpi; isti tok preko registracije novog korisnika; osvežavanje stranice zadržava prijavu.

---

### Zadatak 7: Korpa rezervacija

**Fajlovi:** `src/views/Korpa.tsx`, `src/components/StavkaKorpe.tsx`, `DijalogIzmene.tsx`, `DijalogOcene.tsx`.

- [ ] Stavke prijavljenog korisnika u tri grupe po statusu (rezervisano, pristiglo, otkazano), svaka sa brojem stavki. Stavka prikazuje: crtež, naziv (link), opis sa sadnjom i negom (skraćeno, „prikaži sve”), tipove, ciljne grupe, datum proizvodnje, cenu, količinu, preuzimanje, napomenu, status, ocenu.
- [ ] „rezervisano”: „Izmeni” (količina, preuzimanje, napomena), „Otkaži” uz potvrdu, i kontrola jasno odvojena i označena „demo: označi kao pristiglo” sa objašnjenjem zašto postoji.
- [ ] „pristiglo”: „Oceni” (izbor 1–5 i tekst; posle ocene prikazuje se ocena i dugme nestaje), „Obriši” uz potvrdu, pa obaveštenje sa „Poništi”.
- [ ] „otkazano”: samo prikaz.
- [ ] Ispod: „Ukupno za rezervisano: N RSD” (hiljade odvojene tačkom) uz napomenu da pristigle i otkazane stavke ne ulaze u zbir. Prazna korpa: poruka i link na katalog.
- [ ] Ocena data u korpi vidi se među recenzijama na stranici biljke i menja njenu prosečnu ocenu.
- [ ] Commit.

**Provera u pregledaču:** demo nalog prolazi sve prelaze; zbir se menja pri izmeni količine i otkazivanju; „Poništi” vraća obrisanu stavku.

---

### Zadatak 8: Logika agenta

**Fajlovi:** `src/models/agent.ts`, `src/services/agent/pravila.ts`, `korak.ts`, `ollama.ts`, `src/services/ChatService.ts`, testovi uz `pravila` i `korak`.

**Daje sledećima:**

```ts
type Namera =
  | { intent: "greet" } | { intent: "help" } | { intent: "about_user" } | { intent: "back" } | { intent: "restart" }
  | { intent: "search"; filter: Filter } | { intent: "more" }
  | { intent: "order"; biljkaId?: number } | { intent: "quantity"; kolicina: number }
  | { intent: "pickup"; preuzimanje: Preuzimanje } | { intent: "confirm" } | { intent: "deny" }
  | { intent: "nlu_fallback" }
type Korak = "pocetak" | "pretraga" | "nar_biljka" | "nar_kolicina" | "nar_preuzimanje" | "nar_potvrda"
interface StanjeAgenta { korak: Korak; filter: Filter; pogoci: number[]; prikazano: number;
  nacrt: { biljkaId?: number; kolicina?: number; preuzimanje?: Preuzimanje } }
type Prilog = { tip: "plant_list"; biljke: Biljka[] } | { tip: "create_order"; biljkaId: number; kolicina: number; preuzimanje: Preuzimanje } | { tip: "login_required" }
interface Odgovor { tekst: string; prilog?: Prilog; brzi?: string[] }
POCETNO_STANJE: StanjeAgenta
pozdrav(): Odgovor                                                       // pozdravna poruka sa brzim odgovorima
prepoznajPravilima(poruka: string, stanje: StanjeAgenta, biljke: Biljka[]): Namera
sledeciKorak(stanje: StanjeAgenta, namera: Namera, biljke: Biljka[], prijavljen: boolean): { stanje: StanjeAgenta; odgovori: Odgovor[] }
prepoznajOllamom(poruka: string, stanje: StanjeAgenta, biljke: Biljka[], adresa: string, model: string): Promise<Namera>   // jedino mesto sa fetch
ChatService.handleUserInput(poruka: string, okolina: { stanje: StanjeAgenta; biljke: Biljka[]; prijavljen: boolean; ollama?: { adresa: string; model: string } }): Promise<{ stanje: StanjeAgenta; odgovori: Odgovor[]; upozorenje?: string }>
```

Pravila prepoznavanja (sve preko `normalizuj`): pozdravi → `greet`; „pomoć” → `help`; „nazad” → `back`; „ispočetka”, „reset” → `restart`; „još” → `more`; „da”, „potvrdi” → `confirm`; „ne”, „odustani” → `deny`; „ko sam ja”, „moj nalog” → `about_user`; „naruči”, „rezerviši”, „kupi” → `order` (sa `biljkaId` ako poruka sadrži naziv biljke, ili ako je u toku pretraga sa tačno jednim pogotkom); „dostava” / „lično” → `pickup`; u koraku `nar_kolicina` ceo broj 1–99 → `quantity`. Za pretragu se iz poruke izvlači filter: „do N” / „ispod N” → `cenaDo`, „od N” / „preko N” → `cenaOd`, naziv tipa ili ciljne grupe iz kataloga → `tipovi` / `ciljnaGrupa`, „ocena N” ili „bar N” → `minOcena`, godina „2026” → ceo taj datumski opseg, naziv biljke → `naziv`, „recenzij… <reč>” → `tekstRecenzije`, „opis <reč>” / „nega <reč>” → `opis`. Reči iz kataloga (naziv biljke, tip, ciljna grupa) prepoznaju se po osnovi, zbog padeža: poruka sadrži prvu reč naziva bez poslednjeg slova (najmanje 4 slova), pa „lavandu” pogađa „Lavanda”, a „početnike” pogađa „početnik”; kod višerečnih tipova traži se ceo izraz bez poslednjeg slova. U filter se upisuje vrednost iz kataloga (`naziv` kao normalizovana prva reč naziva, `tipovi` i `ciljnaGrupa` u izvornom obliku). Sam broj bez ključne reči ne znači ništa van koraka `nar_kolicina`. Ako se ništa ne prepozna → `nlu_fallback`. Prazna poruka → `nlu_fallback`.

Pravila `sledeciKorak`: `search` spaja novi filter sa postojećim, prikazuje do 3 pogotka kao `plant_list`, nudi „Još predloga” ako ih ima više, a bez pogodaka kaže koji kriterijum da se ublaži; `more` prikazuje sledeća 3; `order` → pita biljku ako nije poznata, pa količinu, pa preuzimanje, pa traži potvrdu sa sažetkom; `confirm` u `nar_potvrda` → ako korisnik nije prijavljen, prilog `login_required` i stanje ostaje, inače prilog `create_order` i povratak na `pocetak`; `deny` i `back` vraćaju korak unazad; `restart` → `POCETNO_STANJE` i pozdrav; `nlu_fallback` → „Nisam razumeo” sa brzim odgovorima za trenutni korak, stanje nepromenjeno; `about_user` → ime prijavljenog ili poziv na prijavu. Tekst uz svaku biljku sadrži naziv, kratak opis, tipove, ciljne grupe, datum proizvodnje, cenu sa rangom („1.290 RSD (srednji rang)”) i ocenu sa brojem ocena. Svaki odgovor ima bar jedan brzi odgovor.

`ChatService.handleUserInput`: bez `ollama` koristi pravila. Sa `ollama`: prvo pravila; ako daju `nlu_fallback`, pita Ollamu; ako Ollama ne odgovori za 8 s, vrati status koji nije 200 ili JSON koji nije ispravna `Namera` (nepoznat `intent`, `biljkaId` koji ne postoji), ostaje `nlu_fallback` i postavlja se `upozorenje`.

- [ ] Testovi (probne biljke A, B, C iz zadatka 2, id 1, 2, 3):

```ts
const p = (t: string, s = POCETNO_STANJE) => prepoznajPravilima(t, s, [A, B, C])
expect(p("Zdravo")).toEqual({ intent: "greet" }); expect(p("")).toEqual({ intent: "nlu_fallback" }); expect(p("asdf qwer")).toEqual({ intent: "nlu_fallback" })
expect(p("nešto do 1000 dinara")).toEqual({ intent: "search", filter: { cenaDo: 1000 } })
expect(p("sobna biljka za početnike")).toEqual({ intent: "search", filter: { tipovi: ["sobna"], ciljnaGrupa: "početnik" } })
expect(p("imate li lavandu")).toEqual({ intent: "search", filter: { naziv: "lavanda" } })
expect(p("ocena bar 4")).toEqual({ intent: "search", filter: { minOcena: 4 } })
expect(p("naruči kaktus")).toEqual({ intent: "order", biljkaId: 3 }); expect(p("ISPOČETKA")).toEqual({ intent: "restart" })
expect(p("2", { ...POCETNO_STANJE, korak: "nar_kolicina" })).toEqual({ intent: "quantity", kolicina: 2 })
expect(p("2")).toEqual({ intent: "nlu_fallback" })
const k = (s: StanjeAgenta, n: Namera, prijavljen = true) => sledeciKorak(s, n, [A, B, C], prijavljen)
const s1 = k(POCETNO_STANJE, { intent: "search", filter: { tipovi: ["sobna"] } })
expect(s1.stanje.korak).toBe("pretraga"); expect(s1.stanje.pogoci).toEqual([1, 3])
expect(s1.odgovori.at(-1)!.prilog).toMatchObject({ tip: "plant_list" }); expect(s1.odgovori.map(o => o.tekst).join(" ")).toContain("srednji rang")
const s2 = k(s1.stanje, { intent: "search", filter: { cenaDo: 2000 } }); expect(s2.stanje.pogoci).toEqual([1])
const s0 = k(s2.stanje, { intent: "search", filter: { minOcena: 5 } }); expect(s0.stanje.pogoci).toEqual([]); expect(s0.odgovori[0].prilog).toBeUndefined()
const f = k(s1.stanje, { intent: "nlu_fallback" }); expect(f.stanje).toEqual(s1.stanje); expect(f.odgovori[0].brzi!.length).toBeGreaterThan(0)
let n = k(POCETNO_STANJE, { intent: "order", biljkaId: 2 }); expect(n.stanje.korak).toBe("nar_kolicina")
n = k(n.stanje, { intent: "quantity", kolicina: 2 }); expect(n.stanje.korak).toBe("nar_preuzimanje")
n = k(n.stanje, { intent: "pickup", preuzimanje: "licno" }); expect(n.stanje.korak).toBe("nar_potvrda")
const gost = k(n.stanje, { intent: "confirm" }, false); expect(gost.odgovori.at(-1)!.prilog).toEqual({ tip: "login_required" }); expect(gost.stanje).toEqual(n.stanje)
const kraj = k(n.stanje, { intent: "confirm" }); expect(kraj.odgovori.at(-1)!.prilog).toEqual({ tip: "create_order", biljkaId: 2, kolicina: 2, preuzimanje: "licno" }); expect(kraj.stanje.korak).toBe("pocetak")
expect(k(n.stanje, { intent: "back" }).stanje.korak).toBe("nar_preuzimanje"); expect(k(n.stanje, { intent: "restart" }).stanje).toEqual(POCETNO_STANJE)
expect(k(POCETNO_STANJE, { intent: "order" }).stanje.korak).toBe("nar_biljka")
// ChatService bez Ollame
const r = await ChatService.handleUserInput("do 1000", { stanje: POCETNO_STANJE, biljke: [A, B, C], prijavljen: false })
expect(r.stanje.pogoci).toEqual([2]); expect(r.upozorenje).toBeUndefined()
```

- [ ] Test za Ollamu sa zamenjenim `fetch` (`vi.stubGlobal`): odgovor `{"response":"{\"intent\":\"order\",\"biljkaId\":2}"}` → namera `order` sa `biljkaId: 2`; odgovor `{"response":"nije json"}`, `biljkaId: 99`, status 500 i odbijen zahtev → svaki put `nlu_fallback` i postavljeno `upozorenje`.
- [ ] Implementirati; commit.

---

### Zadatak 9: Panel agenta

**Fajlovi:** `src/components/agent/Panel.tsx`, `Poruka.tsx`, `Podesavanja.tsx`, `agent.css`; `src/stanje/Agent.tsx`; izmene `Zaglavlje.tsx`, `BiljkaStrana.tsx`, `Pocetna.tsx`, `App.tsx`.

- [ ] Panel sa desne strane, stil pravca A (tamna podloga, font fiksne širine, `sudo>` ispred poruka agenta, `$` ispred korisnikovih). Otvara se dugmetom sudo u zaglavlju, sa „Pitaj sudo” i prečicom Ctrl+K; zatvara se dugmetom i tasterom Escape; fokus ide u polje za unos pri otvaranju i vraća se na dugme pri zatvaranju. Sadržaj stranice ostaje upotrebljiv dok je panel otvoren.
- [ ] Razgovor (poruke i `StanjeAgenta`) živi u kontekstu `Agent.tsx`: preživljava prelazak između stranica i prijavu, gubi se osvežavanjem i na „Vrati demo podatke”. Prvo otvaranje prikazuje `pozdrav()`.
- [ ] Prilog `plant_list`: kartice u poruci sa svim podacima iz odgovora i linkom „otvori biljku” na `/biljka/:id` (panel ostaje otvoren). `create_order`: poziva `rezervisi` iz stanja i prikazuje potvrdu sa linkom „Otvori korpu”. `login_required`: link „Prijavi se”; posle prijave sudo sam nastavlja od potvrde.
- [ ] Brzi odgovori kao dugmad ispod poslednje poruke; klik šalje taj tekst. Novi odgovor pomera prikaz na dno; oblast poruka ima `aria-live="polite"`. Dok se čeka Ollama: „sudo razmišlja…” i onemogućeno slanje.
- [ ] Podešavanja (zupčanik u panelu): prekidač „Koristi Ollamu”, polja adresa (podrazumevano `http://localhost:11434`) i model (bez podrazumevane vrednosti; prekidač se ne može uključiti dok je prazno); čuva se u `localStorage` pod `rootkit_ollama`; uz prekidač objašnjenje da se tada poruke šalju tom serveru. `upozorenje` se prikazuje jednom, kao sistemska poruka.
- [ ] Commit.

**Provera u pregledaču:** pretraga po svakom od 7 kriterijuma kroz razgovor, i kucanjem i brzim odgovorima; link otvara biljku; naručivanje kao prijavljen i kao gost; panel radi na svih 7 stranica; cela radnja samo tastaturom.

---

### Zadatak 10: Dokumentacija i završni dokumenti

**Fajlovi:** `docs/dokumentacija.html`, `docs/snimci/*.png`, `Dokumentacija.pdf`, `AI-KORISCENJE.md`, `ODBRANA.md`, `README.md`, `PORTFOLIO.md`.

- [ ] Prolaz kroz tabelu „Zadatak → ekran” iz dizajna, kao gost i kao prijavljen korisnik; svaka stavka dobija oznaku „radi” ili se ispravlja. Prolaz kroz H1–H10 iz dizajna; svaki red se potvrđuje primerom sa ekrana.
- [ ] Snimci ekrana (širina 1280): početna, katalog, katalog sa filterima, katalog bez rezultata, biljka, dijalog rezervacije, obaveštenje o rezervaciji, prijava, registracija sa greškama, profil, izmena profila, korpa (sva tri statusa), izmena rezervacije, ocenjivanje, potvrda brisanja, prazna korpa, sudo pozdrav, sudo pretraga sa pogotkom, sudo naručivanje, sudo i prijava.
- [ ] `docs/dokumentacija.html`: jedan snimak po stranici, ispod njega „Funkcija: …” (šta ekran radi, ne kako izgleda). `Dokumentacija.pdf` se pravi štampanjem te stranice u headless Chrome-u (`--print-to-pdf`); proveriti da je jedan ekran po stranici.
- [ ] `AI-KORISCENJE.md` — poseban dokument koji sporazum traži uz prototip, sa pet delova: (1) korišćeni AI alati sa APA 7 navodom; (2) svaki upit ili interakcija — spisak svih fajlova iz `ai-log/` (redni broj, zadatak, uloga, link), plus razgovor o dizajnu u glavnoj sesiji, sažet; (3) kako su izlazi procenjeni i izmenjeni — pregledi posle svakog zadatka i ispravke, iz dnevnika; (4) koji delovi dizajna su oblikovani uz AI i u kojoj meri — po odeljku „Poreklo ideja” iz `DIZAJN.md`; (5) „Refleksija (autor, 100–200 reči)” — prazno, popunjava autor.
- [ ] `ODBRANA.md`: stavka zadatka → fajl i funkcija; kako radi agent (dva koraka, zašto pravila, kako se uključuje Ollama); zašto „demo: označi kao pristiglo” i zbir samo za „rezervisano”; razlike u odnosu na vežbe (React umesto Vue, isti raspored servisa); pet izmena koje profesor može da zatraži i gde se prave.
- [ ] `README.md` (pokretanje, testovi, struktura) i `PORTFOLIO.md` na engleskom po uzoru `funkcionalno programiranjee/FP/Projekat/PORTFOLIO.md`; ne objavljivati.
- [ ] Proveriti da svaki fajl sa kodom u `src/` ima blok `AI USE DISCLOSURE` sa sve četiri stavke i prazan komentar za refleksiju; ispisati spisak fajlova kojima nešto nedostaje (očekivano: nijedan). `npm test` i `npm run build`; commit.

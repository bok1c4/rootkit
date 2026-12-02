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


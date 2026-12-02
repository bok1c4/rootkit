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


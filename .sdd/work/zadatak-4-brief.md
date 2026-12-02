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


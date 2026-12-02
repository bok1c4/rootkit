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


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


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


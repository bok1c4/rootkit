1. (Important) Saved intent honoured only when router state carries `razlog`; reaching /prijava via the header link dropped the reservation on login. Must be read from the stored intent.
2. (Important, confirmed in browser) „Odjavi se” on /profil landed on /prijava with „Prijavite se da vidite profil.” and left an intent in sessionStorage. Must land on / with „Odjavljeni ste.” and nothing stored.
3. (Minor pulled in, R23) Duplicated add-after-login rule → one pure tested helper in src/services used by dialog and useNastavak; `jeZapamceno` rejects kolicina not integer 1–99.
4. (Minor pulled in, R23) Login error: both inputs aria-invalid, focus to password.

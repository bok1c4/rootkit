> Poruka poslata izvršiocu zadatka 6 (nastavak istog agenta), doslovno: "Fix round 2 for Zadatak 6: the re-review found one new issue introduced by round 1. Your complete instructions for this round are in the file ai-log/19-zadatak6-ispravka2.md in the project folder. Read it fully and follow it exactly." Ispod je sadržaj tog fajla, doslovno.

Round 1 is confirmed in the controller's browser check: the header-link path keeps the reservation, registration executes it once, and „Odjavi se” on /profil lands on / with „Odjavljeni ste.” and nothing stored.

The scoped re-review found one new Important issue introduced by the round-1 fix:

1. (Important) `Zasticeno.tsx` `bioPrijavljen` guard: any logout that is not „Odjavi se” on /profil now leaves a blank protected page. Example: logged in on /korpa or /profil → footer „Vrati demo podatke” → confirm → `vratiDemo()` logs out → the guard blocks the redirect and `Zasticeno` renders `null`: empty main area, no message, no link. Fix: a guest on a protected route must always see something useful. Simplest acceptable version: when `aktivni` becomes null after the user had been logged in, redirect to `/` (no stored intent, no login explanation); when a guest opens the protected route directly, keep the current behaviour (store intent with reason, go to /prijava). Never render an empty page. Keep the profile logout landing on `/` with „Odjavljeni ste.”.

Also, small (Minor, do it while you are in these files): on `/registracija` the explanation reads „Prijavite se da dovršite rezervaciju.” — on the registration page use registration wording, e.g. „Registrujte se da dovršite rezervaciju.” (and the profile/cart equivalents).

Fix, re-run the covering tests, append a fix report to `.sdd/work/zadatak-6-report.md`, run `npm test` and `npm run build`, commit as "Zadatak 6: ispravke posle pregleda (2)", update the touched files' disclosure blocks (append `ai-log/19-zadatak6-ispravka2.md` to item 2), and reply with the short status contract.

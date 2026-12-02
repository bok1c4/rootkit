> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/15-zadatak6-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 6 (Prijava, registracija, profil i zaštita) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-6-brief.md` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `DIZAJN.md` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`. Look at the existing code in `src/` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is `ai-log/15-zadatak6-izvrsilac.md`.

## Context and decisions for this task
- Existing interfaces: `src/stanje/Stanje.tsx` (`useStanje()`, `useObavestenja()` if present), `src/services/stanje.ts` (pure reducer), `src/services/UserService.ts` (`validirajKorisnika`, `registruj`, `prijavi`, `izmeniProfil` — the username cannot change, Ruling R19), `src/services/PlantService.ts` (`sviTipovi`), `src/components/DijalogRezervacije.tsx` (Zadatak 5: its confirm handler has an `if (!aktivni)` guest branch that currently just navigates to `/prijava` — Ruling R8; you insert `zapamti(...)` there).
- `src/services/namera.ts` (Ruling R7: may use `sessionStorage`): `type Zapamceno`, `zapamti(z)`, `uzmi()` exactly as the brief; `uzmi()` removes the key and returns `null` for missing, unparsable or wrongly shaped content, and never throws (try/catch around storage). Test `src/services/namera.test.ts` with a stubbed in-memory `sessionStorage` via `vi.stubGlobal`, the brief's three cases plus a wrong-shape case.
- **Plan review focus #1 (most important in this task):** guest → „Rezerviši” → dialog filled → confirm → `/prijava` with the explanation „Prijavite se da dovršite rezervaciju” → after login OR registration the reservation is executed exactly once, the user lands back on the page they started from and sees the notification. It must not be lost and must not be duplicated (React StrictMode runs effects twice in dev; a refresh on the login page must not lose it either — sessionStorage survives refresh; `uzmi()` deletes it so it runs once).
- **Ruling R22 (stale state trap):** context callbacks read state through a ref that updates on render. Calling `prijava()` and then `rezervisi()` in the same handler makes `rezervisi` see the old `aktivni` (null) and silently do nothing. So: after a successful login/registration, do NOT call `rezervisi` in the same handler. Navigate back to the remembered `putanja` carrying the pending reservation (e.g. in router `state`, or keep it in sessionStorage until a component that sees `aktivni` set consumes it), and execute it in an effect that runs once `aktivni` is non-null; guard against double execution under StrictMode (e.g. consume with `uzmi()` inside the effect, which deletes the stored value, so the second run finds nothing). Write the code so the order of events is obvious to a student explaining it.
- `Zasticeno.tsx` wraps `/korpa` and `/profil` in `App.tsx`: a guest is sent to `/prijava` (with `zapamti({ putanja })` or router state) and after login returns to the protected page. Show a short explanation on the login page why they were sent there (different text than the reservation case, e.g. „Prijavite se da vidite korpu.”).
- Prijava: korisničko ime + lozinka (`.polje` wrappers with `<label>`), error „Pogrešno korisničko ime ili lozinka” that keeps the entered username (clear only the password), a visible box „Demo nalog: demo / demo123” with a button „Popuni” that fills both fields, link to registration (keeping the pending intent). Already logged-in user on `/prijava` → redirect to `/profil` or show a note; your choice, simplest.
- `FormaKorisnika.tsx` shared by Registracija and Profil: fields ime, prezime, email, telefon, adresa, omiljene vrste (checkboxes from `sviTipovi(biljke)` in a `fieldset` with `legend`), korisničko ime, lozinka (type password). Error message beside the field on blur and on submit (`aria-invalid`, `aria-describedby`), focus moves to the first invalid field on submit. Validation via `validirajKorisnika`. In Profil the korisničko ime is shown read-only (R19).
- Registracija: all fields required (assignment). Success → logged in + notification + return to the remembered intent (if any) else `/profil` or `/`.
- Profil: overview of all data (password masked), „Izmeni” → the form → „Sačuvaj” / „Odustani”; success notification; „Odjavi se” (logs out, goes to `/`, notification).
- Refreshing the page keeps the login (state persists via `sacuvaj`).
- All form fields use the `.polje > label` pattern (global label styling is scoped to `.polje` since Zadatak 4).

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run `npm test` and `npm run build` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-6-report.md`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

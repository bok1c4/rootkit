> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/05-zadatak3-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 3 (Korisnici, rezervacije i skladište) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-3-brief.md` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `DIZAJN.md` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`. Look at the existing code in `src/` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is `ai-log/05-zadatak3-izvrsilac.md`.

## Context and decisions for this task
- Existing interfaces (Zadatak 2): types in `src/models/modeli.ts` (`Korisnik`, `Rezervacija`, `Recenzija`, `Biljka`, `Preuzimanje`, `Status`); `src/services/PlantService.ts` exports `BILJKE`, `biljkaPoId`, etc.; test probes `A` (id 1, 1290 RSD), `B` (id 2, 890), `C` (id 3) in `src/services/probneBiljke.ts` — import them in your tests.
- Test files: `src/services/UserService.test.ts` and `src/services/rezervacije.test.ts`, holding the brief's expectations verbatim (you may add a few more cases, e.g. `izmeni` rejecting kolicina 0 or 100 or 2.5; `otkazi` on "pristiglo" returns the same array).
- `skladiste.ts` is the only module touching `localStorage`. `ucitaj()` returns demo data (DEMO_KORISNIK in korisnici, aktivni null, DEMO_REZERVACIJE, recenzije {}) for any key that is missing, unparsable, or of the wrong shape (e.g. `rootkit_rezervacije` holds an object instead of an array, or `rootkit_recenzije` is an array) — check each key independently with simple shape checks (Array.isArray / typeof), so one broken key does not wipe the others. It must never throw (wrap `localStorage` access in try/catch too — it can be unavailable). `sacuvaj(stanje)` writes all four keys (`aktivni` null → remove the key). `vratiDemoPodatke()` removes the four keys (so the next `ucitaj` gives demo data). Write a small test for `skladiste.ts` too (`src/services/skladiste.test.ts`) using a stubbed in-memory `localStorage` via `vi.stubGlobal`: missing keys → demo; `"{pokvareno"` in rezervacije → demo rezervacije while a valid korisnici key is kept; round-trip `sacuvaj` → `ucitaj`; `vratiDemoPodatke` → demo. The plan also asks for a manual browser check of `"{pokvareno"`; the controller does that after you report — but nothing calls `ucitaj` in the UI yet, so add NOTHING to the UI for it; the controller will check it once Zadatak 4 wires the state, so just make the function robust.
- `recenzije: Record<number, Recenzija[]>` = new reviews added by users, keyed by plant id (Zadatak 4 merges them into BILJKE).
- `src/data/demo.ts`: `DEMO_KORISNIK` with korisnickoIme "demo", lozinka "demo123", all fields valid (it must pass `validirajKorisnika`), omiljeneVrste taken from types that exist in `BILJKE`. `DEMO_REZERVACIJE`: one each in rezervisano / pristiglo / otkazano, for real plant ids from `BILJKE`, korisnickoIme "demo", fixed ids like "demo-1" and fixed ISO dates (data, not computed).
- `validirajKorisnika` messages: short Serbian sentences that say what is wrong and how to fix it (heuristic H9), e.g. „Unesite email u obliku ime@domen.rs”. Trim strings before the "required" check. Telefon: count digits only (spaces, `+`, `/`, `-` allowed). `izmeniProfil` validates with `staroIme` = the current korisnickoIme and replaces that user (the username may change if unique).
- Every function returns a new array and never mutates its input; on any rejected operation it returns the SAME input array (reference equality, `toBe`).
- Small follow-ups from the Zadatak 2 review (do them in a separate commit "Zadatak 2: sitne ispravke posle pregleda", and add a short note to item (3) of each touched file's disclosure block plus append your prompt path to item (2)):
  1. `src/data/biljke.ts`: make `spec.voda` agree with the `nega` text for Havortija (voda 1 = "na 2–3 nedelje" vs nega "jednom mesečno") and Tulipani (voda 5 = "svaki dan" vs "menjati vodu svaka dva dana") — change the level or the sentence; Mamilarija's review dated 2025-12-12 says it bloomed in March — fix date or text.
  2. `src/services/tekst.ts`: write the diacritics regex as `/[̀-ͯ]/g` (no literal invisible characters).
  3. `src/services/PlantService.ts`: compare `tipovi` through `normalizuj` on both sides (like `ciljnaGrupa`); use `'sr-Latn'` in `localeCompare`; replace `!` non-null assertions inside closures with a local const.
  4. `src/services/PlantService.test.ts`: the TEKST_SVETLA/TEKST_VODE test should assert that keys 1–5 each map to a non-empty string; the catalog test should also check ≥2 plants with type `baštenska`, ≥1 with `rezano cveće`, all three `rangCene` values present, every ciljna grupa within {početnik, kancelarija, soba bez sunca, iskusan, poklon}, unique `sifra`.

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run `npm test` and `npm run build` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-3-report.md`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

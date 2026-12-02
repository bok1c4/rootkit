> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/09-zadatak4-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 4 (Zajedničko stanje i zajedničke komponente) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-4-brief.md` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `DIZAJN.md` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`. Look at the existing code in `src/` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is `ai-log/09-zadatak4-izvrsilac.md`.

## Context and decisions for this task
- Existing interfaces: `src/models/modeli.ts`; `src/services/PlantService.ts` (`BILJKE`, `prosecnaOcena`, `brojOcena`, `rangCene`, `biljkaPoId`, `filtriraj`, `sviTipovi`, `sveCiljneGrupe`, `TEKST_SVETLA`, `TEKST_VODE`); `src/services/UserService.ts`, `src/services/rezervacije.ts`, `src/services/skladiste.ts` (`ucitaj`, `sacuvaj`, `vratiDemoPodatke`, `KLJUCEVI`), `src/data/demo.ts` (Zadatak 3 — read their exports before you start).
- `src/stanje/Stanje.tsx`: one React context + `useReducer` (the spec says so: "jedan kontekst sa useReducer, da se zaglavlje i korpa osvežavaju zajedno"). The reducer only calls the pure service functions; `crypto.randomUUID()` and today's date (`YYYY-MM-DD`, local time) are produced in the action creators/provider, never in services. Initial state from `ucitaj()`. After every change call `sacuvaj` (e.g. a `useEffect` on the persisted slice). `useStanje()` throws a clear error if used outside the provider. Provide exactly the brief's API. `biljke` = `BILJKE` with stored `recenzije[id]` appended to each plant's `recenzije` (memoized).
  - `prijava` returns boolean; `registracija` and `izmenaProfila` return the error record (`{}` on success; on success registracija also logs the new user in).
  - `obrisi(id)` remembers the deleted reservation so `vratiObrisano()` puts it back (same id, same position or appended — your choice, keep it simple); only the last deletion is remembered.
  - `oceni(id, ocena, tekst)` updates the reservation via the pure `oceni`, and if that succeeded also appends a `Recenzija` to `recenzije[biljkaId]` with autor „Ime P.” (first name + first letter of last name + "."), today's date, ocena, tekst.
  - `obavesti(tekst, akcija?)` pushes a notification rendered by `Obavestenja.tsx` (mounted once in the layout): `role="status"`, disappears after 6 s, has a close button with an accessible name, optional action button (e.g. „Otvori korpu”, „Poništi”).
  - `vratiDemo()` calls `vratiDemoPodatke()` and resets the in-memory state to `ucitaj()` again, and increments a number `demoEpoha` exposed in the context (Ruling R10: the agent conversation in Zadatak 9 resets when this number changes). Add `demoEpoha: number` to the `useStanje()` return value.
- Components (`src/components/`): `Ocena.tsx` (display: five leaf icons drawn in inline SVG + text „4,6 / 5 (23 ocene)” using decimal comma; no ratings → „još nema ocena”; picker mode `izbor`: a radio group of 1–5 operable by keyboard and mouse, with a visible label/legend), `StatusOznaka.tsx` (colour + text, colour never the only cue), `Obavestenja.tsx`, `Potvrda.tsx` (modal confirm dialog: use the native `<dialog>` element with `showModal()`, title, question, confirm/cancel buttons, Escape cancels, focus goes into the dialog and returns to the opener), `CrtezBiljke.tsx` (own inline SVG plant on graph paper like the mockup, at least 4 different shapes chosen by `id`, decorative `aria-hidden` or with a title), `Merac.tsx` (level 1–5 bar + text; give it an accessible text like „Svetlo: 2 od 5 — …”).
- `src/components/mnozina.ts`: `mnozinaOcena(n: number): string` (Ruling R6), tested by `src/components/mnozina.test.ts` with the brief's values verbatim. Serbian plural: ends in 1 but not 11 → „ocena”; ends in 2–4 but not 12–14 → „ocene”; else „ocena”.
- `main.tsx`: wrap the app in the provider. `Zaglavlje`: count of „rezervisano” items of the logged-in user beside Korpa (only when logged in, with an accessible label like „3 rezervisane stavke”), and Profil (when logged in, show the user's name) or Prijava (when not). `Podnozje`: „Vrati demo podatke” opens `Potvrda` (explain that all changes are erased and the demo account comes back); on confirm call `vratiDemo()` and `obavesti(...)`.
- No page uses these components yet besides header/footer; Zadatak 5–7 will. Do not build pages.
- Deferred minors from the Zadatak 1 review — fix them here since you touch styles and header: (a) `label { display:block }` is global in `styles.css` — scope it so checkbox/radio labels stay inline; (b) the global `td:first-child { width:40% ... }` rule — scope to a class for key/value tables (e.g. `table.spec`); (c) `body { overflow-x:hidden }` masks overflow — remove it and let the header wrap (`flex-wrap`) so nothing overflows at 900 px; (d) `public/favicon.svg` is the Vite logo — replace it with an own simple `>_` SVG icon; (e) add `strictPort: true` and `port: 5173` to the Vite server config.
- Accessibility: every interactive element keyboard-operable, visible focus, text contrast ≥ 4.5:1 (status colours too).
- From Zadatak 3: `ucitaj()` already returns `aktivni: null` when the stored name is unknown, and falls back to demo data per broken key. `izmeniProfil` rejects a username change (Ruling R19) — not your concern until Zadatak 6.

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run `npm test` and `npm run build` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-4-report.md`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

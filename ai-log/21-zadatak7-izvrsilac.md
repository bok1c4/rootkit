> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/21-zadatak7-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 7 (Korpa rezervacija) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-7-brief.md` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `DIZAJN.md` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`. Look at the existing code in `src/` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is `ai-log/21-zadatak7-izvrsilac.md`.

## Context and decisions for this task
- Existing interfaces: `useStanje()` in `src/stanje/Stanje.tsx` (`rezervacije`, `aktivni`, `biljke`, `izmeni`, `otkazi`, `oznaciPristiglo`, `obrisi`, `vratiObrisano`, `oceni`), `useObavestenja()`/`obavesti`; components `Ocena` (display and `izbor` picker), `StatusOznaka`, `Potvrda`, `CrtezBiljke`; `src/services/rezervacije.ts` (`ukupno`), `src/services/format.ts` (price/date formatting from Zadatak 5 — reuse it), `src/components/mnozina.ts`. `/korpa` is already wrapped in `Zasticeno` (Zadatak 6).
- Korpa groups the logged-in user's items in three sections (Rezervisano, Pristiglo, Otkazano), each heading with its count; an empty section can show a one-line note or be hidden — your choice, but the heading order stays fixed.
- `StavkaKorpe.tsx`: drawing, plant name as link to `/biljka/:id`, opis with sadnja and nega shortened with a „Prikaži sve”/„Prikaži manje” toggle (`aria-expanded`), tipovi, ciljne grupe, datum proizvodnje, unit price, količina, line total, preuzimanje (with the delivery address from the profile when dostava), napomena, `StatusOznaka`, and the rating: for „pristiglo” with a rating show it (`Ocena`), without one the „Oceni” button; for other statuses no rating control.
- „rezervisano”: „Izmeni” opens `DijalogIzmene.tsx` (native `<dialog>`, same patterns as `DijalogRezervacije`: količina 1–99 with message beside the field, preuzimanje radio, napomena), save → `izmeni` + notification; „Otkaži” with `Potvrda` → `otkazi` + notification; and a visually separated control (dashed border box, small caption) labeled „demo: označi kao pristiglo” with a one-line explanation („Prototip nema pravu dostavu; ovim simulirate da je biljka stigla, da biste mogli da je ocenite ili obrišete.”).
- „pristiglo”: „Oceni” opens `DijalogOcene.tsx` (`Ocena izbor` 1–5 + textarea; confirm disabled until a rating is chosen, with the reason visible), save → `oceni` + notification; after rating the stored rating is shown and the button disappears. „Obriši” with `Potvrda` → `obrisi` → notification with action „Poništi” → `vratiObrisano`.
- „otkazano”: display only.
- Below: „Ukupno za rezervisano: N RSD” (thousands with a dot, via `ukupno(...)`), with the note that „pristiglo” and „otkazano” items are not in the total. Empty cart (no items at all): message and link to the catalog.
- A rating given in the cart appears among the plant page's reviews and changes its average (the state already does this — verify it compiles together; the controller checks in the browser).
- Use correct heading levels (h1 Korpa, h2 per status section, h3 per item).
- Deferred minors from the Zadatak 5 review — fix them in a separate commit "Zadatak 5: sitne ispravke posle pregleda" (append your prompt path to item 2 and a note to item 3 of touched files' disclosure blocks):
  1. `Filteri.tsx` `brojIliNista` duplicates `filterUrl.ts` `broj` — export and reuse one.
  2. `Katalog.tsx` `obrnutiOpsezi` is logic in a view and untested (plan review focus #3: reversed range) — move it to `src/services/filterUrl.ts`, test it (price and date reversed; equal bounds are not reversed).
  3. `filterIzAdrese`: reject negative prices and non-integer `minOcena`; remove duplicate `tip` values (`?tip=a&tip=a` gave duplicate React keys). Tests.
  4. Heading levels: Katalog results need an h2 before the h3 cards; `BiljkaStrana` sections (Specifikacija etc.) h2 not h3; spec table row names as `<th scope="row">`.
  5. Line endings: `src/components/Zaglavlje.tsx` and `src/components/mnozina.ts` were rewritten with CRLF — convert back to LF (all files in the repo use LF; keep it that way).
  6. `src/views/Registracija.tsx` disclosure item (4) ends mid-sentence („nisu uočena dalja”) — complete it („nisu uočena dalja ograničenja”); also move its `useState` import up with the other React imports and remove the double blank line.

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run `npm test` and `npm run build` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-7-report.md`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

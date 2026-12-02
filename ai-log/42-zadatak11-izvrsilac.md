> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/42-zadatak11-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 11 (Više demo korisnika, sudo otvoren po podrazumevanju, indikator agenta) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-11-brief.md` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `DIZAJN.md` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`. Look at the existing code in `src/` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is `ai-log/42-zadatak11-izvrsilac.md`.

## Context and decisions for this task
- This is an extra task requested by the user after the plan's 10 tasks; its brief (`.sdd/work/zadatak-11-brief.md`) is in Serbian and is your requirements. Points 4 (docs regeneration) is postponed by point 7 — do only the script adjustment.
- Existing interfaces: `src/data/demo.ts` (`DEMO_KORISNIK`, `DEMO_REZERVACIJE`), `src/services/skladiste.ts` (`ucitaj`, `vratiDemoPodatke`, `KLJUCEVI`, Ollama settings read/write), `src/views/Prijava.tsx` (demo box with „Popuni”), `src/stanje/Agent.tsx` (panel open state, `ceka`, messages, `podesavanja`), `src/components/agent/Panel.tsx`, `src/components/Zaglavlje.tsx` (`#sudo-dugme`, `aria-expanded`, `aria-controls`), `scripts/snimci.mjs`.
- A separate task (Zadatak 12) will add an English version of every UI text afterwards; write new UI texts so they are easy to move into a dictionary (keep them as constants near the top of the component, not scattered inline).
- Use `sessionStorage` via a tiny guarded helper (try/catch); test with a stubbed global.
- The indicator is decorative-plus-status: the button keeps its accessible name „sudo” + state text; the SVG itself `aria-hidden`. Keep the animation subtle (opacity pulse ~1 s), disabled under `prefers-reduced-motion: reduce`. Contrast of the dot against the header background ≥ 3:1 (non-text UI component).
- When the panel opens by default on load, focus stays on the page (do not call focus on the input); `aria-expanded="true"` from the first render.

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run `npm test` and `npm run build` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-11-report.md`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

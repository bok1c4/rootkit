> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/50-zadatak14-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 14 (Dokumentacija, snimci, PDF, PROCES.md) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-14-brief.md` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `DIZAJN.md` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`. Look at the existing code in `src/` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is `ai-log/50-zadatak14-izvrsilac.md`.

## Context and decisions for this task
- The brief (`.sdd/work/zadatak-14-brief.md`, Serbian) is your requirements. Read `.sdd/progress.md` fully (it is the factual source for AI-KORISCENJE §3 and PROCES.md; every number you state must come from the repo, `git log`, `ai-log/` or the ledger — count, don't estimate), `ai-log/` file names, the current deliverables (`AI-KORISCENJE.md`, `ODBRANA.md`, `README.md`, `PORTFOLIO.md`, `docs/dokumentacija.html`, `scripts/snimci.mjs`) and `src/` as needed.
- The project branch is now called `razvoj` (Ruling R33). Do not create, rename or switch branches.
- Screenshot/PDF tooling: same pattern as before (`npm run snimci`, headless Chrome via CDP, `--print-to-pdf`, pypdf page/image count). Start and stop your own preview server; do not touch the controller's dev server on port 5173 or its browser pane.
- This is a long task. Commit in steps (A code fixes; B disclosure branch note; C screenshots+PDF; E documents). If you run out of room, commit what is done and report precisely what is left (status DONE_WITH_CONCERNS) rather than rushing.
- Ignore the untracked `CLAUDE.md` in the project root (not yours; do not commit it).

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run `npm test` and `npm run build` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-14-report.md`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/03-zadatak2-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 2 (Modeli, biljke i pretraga) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-2-brief.md` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `DIZAJN.md` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`. Look at the existing code in `src/` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is `ai-log/03-zadatak2-izvrsilac.md`.

## Context and decisions for this task
- Probe plants for tests: put the three probes A, B, C from the brief in a small test helper `src/services/probneBiljke.ts` (with the disclosure block) with ids A=1, B=2, C=3, and import them in `PlantService.test.ts`. Later tasks' tests (Zadatak 3 and 8) reuse the same probes from this helper.
- B and C must not contain "zaliti" anywhere in opis/sadnja/nega, and only A's review text contains "kućišta", so the brief's expectations hold.
- `datumOd: "2026-04-01", datumDo: "2026-09-12"` — string comparison of ISO dates is fine.
- `PlantService` should also offer, like the course's `MovieService`, the spec says "PlantService ima metode nalik MovieService (sve biljke, jedna po id-u, pretraga)". Add `biljkaPoId(biljke: Biljka[], id: number): Biljka | undefined` (pure) in addition to the brief's signatures; `filtriraj` is the search.
- `TEKST_SVETLA` / `TEKST_VODE`: plain-language text per level 1–5 (design: water 1 = „na 2–3 nedelje”, 5 = „svaki dan”). Write sensible Serbian texts.
- The 12 plants in `src/data/biljke.ts`: real plants that tolerate desk conditions, plus at least two garden plants (baštenska) and one cut flower (rezano cveće); prices cover all three ranges; ciljne grupe only from {početnik, kancelarija, soba bez sunca, iskusan, poklon}; tipovi mix normal ones (sobna, baštenska, rezano cveće, sezona, podneblje such as „tropsko”) and desk conditions (malo svetla, suv vazduh, retko zalivanje); šifre like `SNS-01`; 2–4 reviews each with author, ISO date, rating, text; opis written in the "hardware component" theme but always with a plain explanation (spec: jargon never without an ordinary word beside it). Serbian Latin with diacritics. Dates of production in 2025–2026.
- Also update the disclosure item (1) in every file created in Zadatak 1 (`src/**`, `index.html`, `vite.config.ts` — whatever carries a block) to the new wording in `zajednicko.md` (Ruling R13: "Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5)"). Only that line; append nothing else to those files.
- `src/dim.test.ts` stays as is.

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run `npm test` and `npm run build` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-2-report.md`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

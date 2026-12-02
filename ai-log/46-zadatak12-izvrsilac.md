> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/46-zadatak12-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 12 (Srpska i engleska verzija — interfejs i podaci) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-12-brief.md` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `DIZAJN.md` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`. Look at the existing code in `src/` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is `ai-log/46-zadatak12-izvrsilac.md`.

## Context and decisions for this task
- The brief (`.sdd/work/zadatak-12-brief.md`, Serbian) is your requirements, with the controller's decisions (Ruling R35). It is an extra task the user requested after the plan; the plan's constraint "UI language Serbian" is superseded by the user's request for SR + EN. Zadatak 13 (agent in both languages) comes next — do NOT change agent recognition or `korak.ts` texts here; the agent panel's own frame texts (buttons, settings, indicator, placeholder, „sudo razmišlja…”) ARE in scope.
- Read the whole `src/` first: all UI texts live in views and components (Serbian string literals), validation messages in `UserService.ts`, formatting in `format.ts`, plural rules in `components/mnozina.ts`, plant data in `data/biljke.ts`, demo data in `data/demo.ts`, cart text helpers in `rezervacije.ts`/`demoNalozi.ts` (`opisKorpe`), filter labels in `filterUrl.ts` (`aktivniFilteri`, `obrnutiOpsezi`).
- English quality: natural, short UI English (e.g. „Reserve”, „Cart”, „Sign in”, „Reset demo data”, „Rating: 4.5 / 5 (2 ratings)”); plant names: common English name with the botanical name in parentheses where useful; keep the "hardware component" theme with a plain explanation, like the Serbian texts.
- Tests: keep all existing tests passing; where a service now returns keys instead of Serbian sentences, update its tests to assert the keys and add a test that every key has a text in both dictionaries.
- Size: this touches many files. Work in a few coherent commits (e.g. 1: language context + dictionaries + header switch; 2: views/components moved to `t`; 3: plant data EN + `biljkeNaJeziku` + formats; 4: tests). Keep components readable: `const { t } = useJezik()` and then `t.korpa.naslov` — no clever abstractions.
- Small leftovers to fix while you are in these files: `src/components/agent/indikatorStanje.test.ts` must end with the empty `/* REFLEKSIJA (autor, 50–100 reči): */`; `src/stanje/Agent.tsx` disclosure item (4) should say that `najnovije.current` is still written during render while `otvorenRef` moved to an effect; `opisKorpe` grammar (e.g. „2 pristigle”) — easiest via the dictionaries.
- Browser check yourself on a preview server you start and stop (e.g. `npx vite preview --port 4199 --strictPort` after `npm run build`): both languages on all 7 pages, header switch by keyboard, 900 px with the panel open, console clean. Do NOT drive the controller's browser pane; use your own means (curl + reading code, or a headless Chrome via the CDP pattern in `scripts/snimci.mjs`).

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run `npm test` and `npm run build` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-12-report.md`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

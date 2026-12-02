> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/48-zadatak13-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 13 (sudo na srpskom i engleskom) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-13-brief.md` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `DIZAJN.md` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`. Look at the existing code in `src/` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is `ai-log/48-zadatak13-izvrsilac.md`.

## Context and decisions for this task
- The brief (`.sdd/work/zadatak-13-brief.md`, Serbian) is your requirements (Ruling R35 continued, R34 for years). Only the „Zadatak 13” section is yours; „Zadatak 14” there is a later task.
- Existing interfaces after Zadatak 12: `src/stanje/Jezik.tsx` (`useJezik()`), `src/i18n/sr.ts`/`en.ts` (typed `Recnik`), `src/data/biljke.en.ts`, `src/services/biljkeNaJeziku.ts`, label maps `oznakaTipa`/`oznakaGrupe`, `format.ts` with optional `jezik`. Agent files: `src/models/agent.ts`, `src/services/agent/pravila.ts`, `korak.ts`, `ollama.ts`, `src/services/ChatService.ts`, `src/stanje/Agent.tsx`, `src/components/agent/*`. Read them fully first.
- Important detail: the agent currently receives the plants already translated to the UI language, so in EN only English names are recognised and in SR only Serbian ones. The recogniser must know BOTH name sets regardless of UI language: give `prepoznajPravilima` access to the Serbian `BILJKE` names and the English names from `biljke.en.ts` (e.g. build the name list from both via a small pure helper) while plant ids stay the same. Answers show plants in the UI language.
- Keep every existing test passing verbatim (plan signatures keep working through optional trailing parameters). Add the English counterparts listed in the brief, a full English order flow test, and extend the "every quick reply is recognised and has hits on the real catalog" test to both languages.
- English plant names include multi-word names („snake plant”, „ZZ plant”, „peace lily”, „rubber plant”…): match whole phrase or the distinctive word; allow plural „s”. Do not let short English words match inside others (word boundaries).
- Carried small fixes (separate commit „Zadatak 12: sitne ispravke”):
  1. `spec.temperatura`/`visina` stay Serbian in EN for three plants (`od -15 do 35 °C`, `od -10 do 35 °C`, `30 cm (vitice do 2 m)`): make these language-neutral (e.g. `-15–35 °C`) or add EN versions in `biljke.en.ts`.
  2. `TEKST_SVETLA`/`TEKST_VODE` re-exports in `PlantService.ts` — the agent texts may need them per language now; either use the dictionary in the agent and remove the re-exports (point the test at the dictionary), or keep them only if the agent uses them.
  3. Move `src/components/mnozina.ts` (+ test) to `src/services/mnozina.ts` and update imports (i18n and services must not depend on components).
  4. `index.html` `lang="sr"` → `lang="sr-Latn"`.
- Browser check on your own preview server (start/stop it yourself, port 4199; do not drive the controller's browser pane): the agent in SR and EN, typing in both languages, a whole order in EN, language switch mid-conversation.

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run `npm test` and `npm run build` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-13-report.md`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

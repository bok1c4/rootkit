> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/01-zadatak1-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 1 (Skelet aplikacije) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop for a university Human–Computer Interaction course. This is the first task; later tasks build services, state, pages and a text agent on top of this skeleton.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-1-brief.md` — your requirements, with the exact values to use verbatim.
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `mockup-izgled.html` — take the CSS variables and base styles of direction B (`.tB`) from here for `src/styles.css`. Skim `DIZAJN.md` sections "Ekrani" and "Ograničenja" for page names.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`.

## Context and decisions already made
- The git repo already exists (base commit 4b974ba holds DIZAJN.md, PLAN.md, mockup-izgled.html, .gitignore with `node_modules`, `dist`, `.sdd/work/*.diff`). Skip the brief's `git init` step; keep that `.gitignore` (merge in the Vite template's entries if you like, but keep those three lines).
- The folder is not empty (DIZAJN.md, PLAN.md, mockup-izgled.html, .sdd/, ai-log/, .gitignore). Scaffold `npm create vite@latest` with template `react-ts` without deleting or overwriting those files (e.g. scaffold into a temporary subfolder inside the project and move the files up, then remove the temp folder). Do not touch `.sdd/progress.md` or `ai-log/`.
- Add `react-router-dom` (dependency) and `vitest` (devDependency). `"test": "vitest run"`. Dev server port 5173.
- Your prompt's ai-log path (for disclosure item 2) is `ai-log/01-zadatak1-izvrsilac.md`.
- Remove Vite demo leftovers you don't need (counter demo, `App.css`, `assets/react.svg`, `public/vite.svg` if unused). Keep the template's eslint setup as it comes. Set `<html lang="sr">` and a page title "Rootkit".
- Routes: `/`, `/katalog`, `/biljka/:id`, `/korpa`, `/prijava`, `/registracija`, `/profil`; unknown path redirects to `/`. One file per page in `src/views/` (suggested names: `Pocetna.tsx`, `Katalog.tsx`, `BiljkaStrana.tsx`, `Korpa.tsx`, `Prijava.tsx`, `Registracija.tsx`, `Profil.tsx` — later tasks use these names). Each shows its own heading (`<h1>`) and sits inside a layout with `Zaglavlje` above and `Podnozje` below.
- `Zaglavlje`: logo `>_ rootkit` (link to `/`), quick-search field with a visible or visually-hidden `<label>`, links Katalog, Korpa, Prijava (Profil comes later with state), and a button "sudo" (no function yet). `Podnozje`: button "Vrati demo podatke" (no function yet). Use semantic elements (`header`, `nav`, `main`, `footer`), visible focus style, keyboard-usable.
- `styles.css`: CSS variables `--bg`, `--panel`, `--ink`, `--mute`, `--line`, `--acc` from direction B, plus base styles for table, button, tag/label (oznaka), input field. Text contrast ≥ 4.5:1. No horizontal scroll at width 900. No web fonts, no external scripts.
- Test `src/dim.test.ts`: `expect(1 + 1).toBe(2)`.

## Your job
Implement exactly the brief, run `npm test` and `npm run build` (quote the output), commit, self-review, report. You do not dispatch subagents of any kind — review is done separately after you report.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-1-report.md`: what you implemented, files changed, `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

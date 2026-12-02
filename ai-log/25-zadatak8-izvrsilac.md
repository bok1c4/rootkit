> Poruka poslata podagentu (doslovno): "Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file ai-log/25-zadatak8-izvrsilac.md in that folder. Read it fully and follow it exactly."
> Ispod je sadržaj tog fajla, takođe doslovno.

You are implementing Zadatak 8 (Logika agenta) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. `.sdd/work/zajednicko.md` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. `.sdd/work/zadatak-8-brief.md` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. `.sdd/work/opsta-ogranicenja-plan.txt` — the plan's global constraints, verbatim.
4. `DIZAJN.md` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: `C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat`. Look at the existing code in `src/` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is `ai-log/25-zadatak8-izvrsilac.md`.

## Context and decisions for this task
- Existing interfaces: `src/models/modeli.ts` (`Biljka`, `Filter`, `Preuzimanje`), `src/services/PlantService.ts` (`filtriraj`, `prosecnaOcena`, `brojOcena`, `rangCene`, `sviTipovi`, `sveCiljneGrupe`, `biljkaPoId`), `src/services/tekst.ts` (`normalizuj`), `src/services/format.ts` (price/date formatting — reuse for „1.290 RSD (srednji rang)” and dates), `src/components/mnozina.ts` (`mnozinaOcena`). Test probes `A` (id 1), `B` (id 2), `C` (id 3) in `src/services/probneBiljke.ts`.
- Files: `src/models/agent.ts` (types from the brief), `src/services/agent/pravila.ts` (`prepoznajPravilima`), `src/services/agent/korak.ts` (`POCETNO_STANJE`, `pozdrav`, `sledeciKorak`), `src/services/agent/ollama.ts` (`prepoznajOllamom`, the only `fetch`), `src/services/ChatService.ts` (`export const ChatService = { handleUserInput }`, mirroring the course exercises). Tests: `src/services/agent/pravila.test.ts`, `src/services/agent/korak.test.ts`, `src/services/agent/ollama.test.ts` (or put the ChatService/Ollama cases in `src/services/ChatService.test.ts`). All brief expectations verbatim.
- The brief's recognition rules are binding. Additional controller rulings (recorded as Ruling R24):
  - Match keywords on word boundaries after `normalizuj` (so "do" does not match inside "dodaj", "od" not inside "godina"); numbers are integers in the message.
  - Year: a 4-digit number 2000–2099 → `datumOd: "YYYY-01-01"`, `datumDo: "YYYY-12-31"`; do not also treat it as a price.
  - „nađi”, „traži”, „pretraga”, „pretraži” with no criterion → `{ intent: "search", filter: {} }`; `sledeciKorak` answers an empty-filter search by asking which criterion to use, with quick replies that cover all seven criteria and are themselves recognizable messages, e.g. „za početnike”, „sobna”, „do 1000”, „ocena bar 4”, „2026”, „opis zalivanje”, „recenzija kancelarija”, „naziv lavanda” (any keyword form the rules accept). „Nađi biljku” is one of the greeting's quick replies, so it must work.
  - In step `nar_biljka`, a message that names a catalog plant → `{ intent: "order", biljkaId }` (the user is answering "which plant?").
  - In step `nar_potvrda`, „da”/„potvrdi” → confirm; in other steps `confirm`/`deny` are answered helpfully without changing state (e.g. "Nema ničega da se potvrdi.") — never crash.
  - `back`: nar_potvrda → nar_preuzimanje → nar_kolicina → nar_biljka → pocetak (clear the draft field you step back over); pretraga → pocetak (keep or clear the filter — your choice; clearing is simpler to explain). `deny` in an order step behaves like `back` (brief).
  - `order` with a known plant goes straight to `nar_kolicina`; without → `nar_biljka`, quick replies = names of the current hits (if in a search) or the 3 best-rated plants.
  - `quantity` outside 1–99 or a non-quantity message in `nar_kolicina` → fallback that repeats the question with quick replies „1”, „2”, „3”, „nazad”.
  - `help` explains in 2–3 short sentences what sudo can do (search by the 7 criteria, order, „nazad”, „ispočetka”) with quick replies.
  - Every `Odgovor` has at least one quick reply; „nazad” and „ispočetka” are offered in every order step.
- Plant text in answers (assignment: naziv, opis, tip, ciljna grupa, datum proizvodnje, (rang) cena, summary of reviews): one compact block per plant: naziv; short opis (first sentence of `opis`); „Tip: …”; „Za: …”; „Proizvedeno: 12. 9. 2026.”; „Cena: 1.290 RSD (srednji rang)”; „Ocena: 4,5 / 5 (2 ocene)” or „još nema ocena”. The `plant_list` prilog carries the same `Biljka` objects so Zadatak 9 can render cards and the „otvori biljku” link; the `tekst` also includes the plant lines so the text alone satisfies the assignment.
- Zero hits: say which criterion to relax — name the most recently added criterion and suggest removing it or „ispočetka”; `prilog` undefined (the brief's test).
- Ollama (Ruling R9, already in the ledger): `prepoznajOllamom` POSTs to `${adresa}/api/generate` with `{ model, prompt, stream: false, format: "json" }`; the prompt (Serbian or English, your choice) contains the user's message, the current step, the list of allowed intents with their parameters, and a short plant list (id + naziv). Response body `{ response: "<JSON string>" }`. It throws on: no answer within 8 s (`AbortController` + `setTimeout`, clear the timer), non-200 status, unparsable JSON, a parsed object that is not a valid `Namera` (unknown `intent`, `biljkaId` not in `biljke`, `kolicina` not integer 1–99, `preuzimanje` not "dostava"/"licno", `filter` not an object). Validate the `filter` keys too (drop unknown keys, keep only correctly typed values). `ChatService.handleUserInput` catches the throw, uses `nlu_fallback`, and sets `upozorenje` to a short Serbian sentence like „Ollama nije odgovorila ispravno; nastavljam sa ugrađenim pravilima.” Never write any real server address in code, tests or comments (tests use something like `http://ollama.test`). Never contact any real server; tests stub `fetch` with `vi.stubGlobal` and restore it (`vi.unstubAllGlobals`) after each test. For the 8 s timeout test use fake timers or a fetch stub that rejects with an AbortError — keep the test fast.
- `ChatService.handleUserInput` signature exactly as the brief; returns `{ stanje, odgovori, upozorenje? }`.
- No UI in this task (Zadatak 9 builds the panel). Keep functions small and explainable; prefer a few clearly named helpers in `pravila.ts` (e.g. `izvuciFilter`, `pronadjiBiljku`, `sadrziOsnovu`) over one long function.

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run `npm test` and `npm run build` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to `.sdd/work/zadatak-8-report.md`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), `npm test` and `npm run build` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.

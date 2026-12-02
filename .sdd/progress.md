# SDD ledger — plan: interakcija covek-racunar/Projekat/PLAN.md

Spec: `DIZAJN.md` (same folder); assignment PDF read 2026-12-02 and checked against the plan — no conflict found.
Base commit: 4b974ba (DIZAJN.md, PLAN.md, mockup-izgled.html).
Workspace: `.sdd/work/` (briefs, reports, review packages; `*.diff` git-ignored). Shared subagent rules: `.sdd/work/zajednicko.md`.
Models: implementers and task reviewers `sonnet`; final review `fable` (Fable 5.2, listed first among Claude 5 models).

## Pre-flight scan

| Rows | Produces → consumes | Found |
|---|---|---|
| T1 self | Vite scaffold + git init + commit | git repo must exist before T1 so review packages work → ruling R1 |
| T1 → all | routes, npm scripts | consistent |
| T2 self | tests vs signatures | tests consistent with filtriraj rules (A ids 1, B 2, C 3 needed by T3/T8) |
| T2 → T3, T8 | probe plants A/B/C | T3 and T8 tests need A.id=1, B.id=2, C.id=3 → ruling R5 |
| T2 → T5, T8 | filtriraj, normalizuj, sviTipovi | consistent |
| T3 self | tests vs rules | consistent (ukupno math checked: 2×1290+890) |
| T3 → T4 | UserService, rezervacije, skladiste, demo | consistent |
| T4 self | `mnozina.test.ts` tests `mnozinaOcena`, no source file named | ruling R6 |
| T4 → T5–T7, T9 | useStanje, components | consistent; design says context with `useReducer` |
| T5 → T6 | DijalogRezervacije, guest path "vidi zadatak 6" | T5 builds dialog, T6 adds guest redirect → ruling R8 |
| T6 self | `namera.ts` in src/services uses sessionStorage vs purity rule | plan-mandated exception → ruling R7 |
| T7 ← T4 | vratiObrisano, oceni writes plant review | consistent |
| T8 self | tests vs rules | consistent with probe plants; Ollama failure signalling unspecified → ruling R9 |
| T8 → T9 | ChatService, POCETNO_STANJE, Prilog | consistent |
| T9 ← T4 | agent reset on "Vrati demo podatke" | needs hook from Stanje vratiDemo → ruling R10 |
| T10 self | screenshots of interactive states + PDF via headless Chrome | no screenshot tooling in deps → ruling R11 |
| Global | AI disclosure "every code file" | scope/format → rulings R2–R4 |

## Rulings

- Ruling R1: Controller ran `git init`, set repo-local identity (Boris Nikolic, same as the FP project repo), and committed the design docs as base 4b974ba before Task 1; Task 1's own "git init" step is therefore already done — review packages need a repo from the first task — cost if wrong: none (one extra commit).
- Ruling R2: AI-use prompts are numbered sequentially across the whole build: `ai-log/NN-zadatakN-izvrsilac.md`, `-pregledac.md`, `-ispravkaR.md`, `-ponovni-pregledR.md`; final review `NN-zavrsni-pregled.md`. Saved before sending — cost if wrong: renaming files.
- Ruling R3: Disclosure block goes on every code file (.ts/.tsx/.css/.js/.mjs/.html) the AI creates or edits; JSON files are exempt (cannot hold comments). Item (3)/(4) are filled at write time from what is known and updated in fix rounds; Task 10 refreshes them from this ledger — cost if wrong: a later pass to edit headers.
- Ruling R4: Vite template files left untouched (if any) are listed in AI-KORISCENJE.md as template output rather than AI output — cost if wrong: add headers to a few config files.
- Ruling R5: Test probe plants use ids A=1, B=2, C=3 in every test file (T3 and T8 tests reference biljkaId 1/2/3) — cost if wrong: none, tests would fail visibly.
- Ruling R6: `mnozinaOcena` lives in `src/components/mnozina.ts` (pure, imported by Ocena.tsx) — the plan names only the test file — cost if wrong: moving one function.
- Ruling R7: `src/services/namera.ts` may use `sessionStorage` (plan explicitly specifies it); treated as a third impure exception beside skladiste.ts/ollama.ts; tested with a stubbed global — cost if wrong: move file to src/stanje/.
- Ruling R8: Task 5 builds the reservation dialog for logged-in users only and leaves a clear hook for guests (dialog may open; confirm path filled in Task 6) — the plan says "Kao gost: vidi zadatak 6" — cost if wrong: small rework in T6.
- Ruling R9: `prepoznajOllamom` rejects (throws) on timeout (8 s), non-200, unparsable JSON or an invalid Namera (unknown intent, nonexistent biljkaId); `ChatService.handleUserInput` catches, keeps `nlu_fallback`, sets `upozorenje` — the plan does not say how failure is signalled — cost if wrong: minor refactor in two files.
- Ruling R10: The agent conversation context (T9) resets when the shared state's `vratiDemo` runs (e.g. a counter/epoch in Stanje or a callback) — implementer's choice of mechanism — cost if wrong: small rework.
- Ruling R11: Task 10 screenshots are taken by a small Node script using only Node built-ins (fetch, WebSocket) and the Chrome DevTools Protocol of the installed Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe`, headless), no new npm packages; the PDF via Chrome `--print-to-pdf` as the plan says — cost if wrong: screenshots redone manually.
- Ruling R12: Tests run in Vitest's default node environment; storage is stubbed with `vi.stubGlobal`; no jsdom/testing-library (not in the allowed dependency list) — cost if wrong: component tests are not possible; UI is verified in the browser instead, as the plan already intends.

## Tasks
- Ruling R13: Disclosure item (1) names the models actually used — "Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5)" — instead of the plan's "Claude Opus 5.5" alone, because Sonnet subagents write and review the code and the AI-use agreement asks for an accurate disclosure (spec wins over plan; the final review model is added in AI-KORISCENJE.md) — cost if wrong: one search-and-replace over file headers.
- Task 1 browser check (controller, built-in browser on Vite dev 5173): all 7 routes show header, footer and own h1; /nepostoji → /; console clean (only Vite/React devtools info); at 900 px scrollWidth = 900 (no horizontal scroll).
- Task 1: review — spec OK, quality Approved; 1 Important (plan-mandated placeholder test `dim.test.ts`).
- Ruling R14: keep `src/dim.test.ts` (plan-mandated smoke test; real service tests arrive in Task 2 and the suite stops being meaningless then) — cost if wrong: one trivial test file remains.
- Ruling R15: `oxlint` devDependency + `lint` script accepted as Vite `react-ts` template output (current create-vite ships oxlint instead of eslint) — cost if wrong: remove one devDependency.
- Task 1: minor (deferred → carried into Task 4 dispatch): Profil/Prijava switch in header (Task 4 owns it); global `label{display:block}` breaks checkbox labels; global `td:first-child` width rule; `body{overflow-x:hidden}` masks overflow instead of preventing it (use flex-wrap in header); `public/favicon.svg` is the Vite logo (plan: own SVG only); no `strictPort` in vite.config; per-page document title (polish).
- Task 1: minor (deferred → Task 2 dispatch): disclosure item (1) in Task 1 files must be updated to Ruling R13 wording.
- Task 1: complete (commits 4b974ba..d34ed64, review clean apart from plan-mandated R14)
- Task 2: review — spec ✅, quality Approved, 0 Critical/Important. ⚠️ checked by controller: every code file now carries the R13 tool line (grep: none missing); report shows RED (import missing) and GREEN 8/8, build OK.
- Ruling R16: Zadatak 1 files whose only change in Zadatak 2 was the disclosure tool line do not get the Zadatak 2 prompt appended to item (2) — a header-only edit is not code output — cost if wrong: append one path to 15 headers.
- Ruling R17: `probneBiljke.ts` (shared test probes) accepted although the brief says probes are "defined in the test" — it is test-only data reused by Zadatak 3 and 8 tests — cost if wrong: inline 60 lines into each test.
- Ruling R18: the "(običnim jezikom: …)" sentence in every `opis` stays — spec demands a plain word beside every jargon term — cost if wrong: an `opis` search for "običnim" matches all plants (harmless).
- Task 2: minor (carried into Zadatak 3 dispatch as small fixes): voda level vs nega text mismatch in Havortija and Tulipani; Mamilarija review date vs "procvetala u martu"; `tekst.ts` regex with literal combining chars → `̀-ͯ`; `tipovi` compared without `normalizuj` (agent in T8 passes catalog values, but normalize both sides anyway); weak TEKST test; catalog test missing checks (≥2 baštenska, ≥1 rezano cveće, all three price ranks, allowed ciljne grupe, unique šifre); `localeCompare('sr')` → `'sr-Latn'`; `!` assertions in closures.
- Task 2: complete (commits cd5aa6f..233440c, review clean)
- Task 3: review — Needs fixes: 2 Important (untrimmed username stored; profile rename orphans reservations and `aktivni`), 5 Minor.
- Ruling R19: the username cannot be changed in the profile (it keys reservations and the active login); all other profile fields incl. password stay editable — cost if wrong: add a pure rename that migrates reservations and `aktivni`.
- Ruling R20: Minor "elements of stored arrays are not shape-checked" is pulled into the fix round, because the plan's review focus #2 ("pokvaren ili prazan localStorage → bez bele strane") makes it load-bearing; same for `izmeni` copying arbitrary keys (cheap) and unknown `aktivni` → null — cost if wrong: a few extra lines.
- Task 3: minor (deferred): email check accepts `a@@b.c`; phone accepts `+++++123456`; `sacuvaj` writes 4 keys non-atomically (prototype, acceptable).
- Task 3: fix round 1/5 (4 addressed, 0 open; commits fb84686..72bbb59)
- Task 3: minor (deferred): `jeSkupRecenzija` does not check numeric keys (values checked, no crash). Profile form (Zadatak 6) must show korisnickoIme read-only (R19).
- Task 3: complete (commits 837556d..72bbb59, review clean after 1 fix round; includes Zadatak 2 minor fixes 12d9b7e)
- Task 4 browser check (controller): `rootkit_rezervacije = "{pokvareno"` + reload → app loads with demo reservations, no white screen (plan focus #2 ✅); header shows "Korpa 1 / 1 rezervisana stavka" and "Profil (Demo)" when logged in, "Prijava" and no count when logged out; "Vrati demo podatke" opens native dialog with focus inside, Escape closes and focus returns to the button; confirm → notification in role=status, logout, notification gone after 6 s.
- Task 4: review — Needs fixes: 2 Important (styles.css missing REFLEKSIJA; reducer logic untested and outside services), 7 Minor.
- Ruling R21: three Minors pulled into the fix round because later tasks build on them: stable context function identities (Zadatak 9 effects), `aktivni` after registration read from stored user, notification timer pauses on hover/focus (keyboard users must be able to reach „Poništi”) — cost if wrong: a few lines.
- Task 4: minor (deferred): `crypto.randomUUID` needs a secure context (fine on localhost); `rezervisi` without login is a silent no-op (Zadatak 6 redirects first); `CrtezBiljke` grid built with top-level let/loops; oxlint only-export-components warnings; "loza" drawing vines under the pot (check visually in Zadatak 5).
- Task 4: fix round 1/5 (5 addressed, 0 open; commits 2eecf2e..c96f60c)
- Task 4: minor (deferred): "Ime P." author derivation untested (lives in provider); paused notification stays while focus is inside; double blank line in Stanje.tsx.
- Ruling R22: context callbacks read state through a ref updated on render, so two calls in the same handler (e.g. `prijava()` then `rezervisi()`) see stale state — `rezervisi` right after `prijava` would silently do nothing. Load-bearing for Zadatak 6 (guest reservation after login) and Zadatak 9: carried into those dispatches — run the follow-up action in an effect once `aktivni` is set — cost if wrong: guest reservation lost (the plan's review focus #1).
- Task 4: complete (commits f7cc887..c96f60c, review clean after 1 fix round)
- Task 5: review — spec ✅, quality Approved, 0 Critical/Important, 9 Minor.
- Task 5 browser check (controller, 1280 and 900): each of 7 criteria via URL alone gives the expected subset (naziv=lavanda→1, opis=radijator→1, tip=baštenska→2, grupa=poklon→8, datum Q1 2026→6, cena 1000–2500→4, minOcena 4.6→2, recenzija=kuhinji→1); two combined narrow (sobna+kancelarija→5); real controls (checkbox, select, text + Enter/Primeni) write the URL; chip removal works; browser Back restores previous search incl. field text; „Obriši sve” → 12; reversed price range → explanatory message; no results → message naming the criterion to relax; header quick search → /katalog?naziv=orhid; plant page shows all fields, spec table with meters, care, reviews; /biljka/999 and /biljka/abc → message + link; reservation as logged-in demo: dialog focuses quantity, confirm → notification „Rezervisano: … × 2” with „Otvori korpu”, header count 1→2, focus back on the opener; 900 px: no horizontal scroll on /, /katalog, plant page; console has no errors.
- Task 5: minor (deferred → Zadatak 7 dispatch): duplicate `brojIliNista`/`broj`; `obrnutiOpsezi` logic in the view, untested (plan focus #3) → move to services + test; negative price / non-integer minOcena accepted from URL; duplicate `tip` params → duplicate React keys; heading levels skip (h1→h3) and spec table row headers should be `<th scope="row">`; CRLF/LF churn in Zaglavlje.tsx/mnozina.ts; backdrop click does not close dialog (acceptable); double space in mnozina.test.ts disclosure.
- Task 5: complete (commits 6145dd0..b4f1b76, review clean)
- Task 6: review — Needs fixes: 2 Important (intent dropped when /prijava is reached without router state; logout ordering), several Minor.
- Task 6 browser check (controller): guest → Rezerviši (/biljka/7) → /prijava with „Prijavite se da dovršite rezervaciju” → reload keeps it → wrong password: error, username kept, password cleared → „Popuni” → login → back on /biljka/7, exactly one new reservation, both notifications, sessionStorage cleared; refresh keeps login; guest on /profil → /prijava „Prijavite se da vidite profil.”. CONFIRMED BUG: „Odjavi se” on /profil lands on /prijava with the profile explanation and leaves an intent in sessionStorage.
- Ruling R23: pulled into the fix round: shared pure helper for the add-after-login rule (+tests), `jeZapamceno` rejects bad kolicina, login error focus/aria-invalid — all serve plan focus #1 or H9 — cost if wrong: a few lines.
- Task 6 browser re-check after fix (controller): guest → Rezerviši on /biljka/8 (qty 3) → /prijava → header „Prijava” link (no router state) → explanation kept → „Registrujte se” → empty submit: every field gets an error beside it, focus on „Ime” → valid registration → back on /biljka/8, exactly one reservation for „mila”, notifications, sessionStorage empty; profile view → „Izmeni” (username read-only) → change phone → „Sačuvaj” → notification; „Odjavi se” → / with „Odjavljeni ste.”, nothing stored. Both Important findings fixed in the browser.
- Task 6: minor (deferred): registration page shows „Prijavite se da dovršite rezervaciju” (wording says log in on the register page); with an unconsumed intent, a much later login still executes it.
- Task 6: fix round 1/5 (4 addressed, 1 new Important — blank protected page after logout via „Vrati demo podatke”; commits c13768e..79193d0)
- Task 6 browser check after round 2 (controller): logged in on /korpa → footer „Vrati demo podatke” → confirm → lands on / (no blank page), nothing stored; guest on /profil → /prijava „Prijavite se da vidite profil.” → /registracija „Registrujte se da vidite profil.”.
- Task 6: fix round 2/5 (2 addressed, 0 open; commits 79193d0..f8998a8)
- Task 6: minor (deferred → Zadatak 7 dispatch): `Registracija.tsx` disclosure item (4) ends mid-sentence („nisu uočena dalja”). Also deferred: `procitaj`/`uzmi` duplicate read logic in namera.ts; import order and double blank line in Registracija.tsx.
- Task 6: complete (commits 07f8954..f8998a8, review clean after 2 fix rounds)
- Task 7 browser check (controller, demo account): three groups with counts; item shows all fields; Izmeni qty 2→5 → total 1.580 → 3.950 RSD + notification; Oceni: submit disabled with visible reason until a rating is picked → rating 4 saved, button gone; plant page Sansevierija shows „Demo K. … 4 / 5 Odlična uz monitor”, average 4,7→4,5 (4 ocene); Obriši with confirm → Pristiglo (0) → „Poništi” → back to (1); Otkaži with confirm → Otkazano +1, total 0 RSD; new reservation + „demo: označi kao pristiglo” → moves to Pristiglo. FOUND: after confirming Otkaži/Obriši focus falls to <body> (keyboard users lose their place). Not checked: empty-cart message (no account with an empty cart at hand; reviewer reads the code).
- Task 7: review — spec ❌ (rating not shown for unrated items), 1 Important (modal boilerplate duplicated ×4, pickup radios ×2), Minors incl. focus loss (confirmed in browser).
- Ruling R25: focus loss after item moves pulled into the fix round (plan: „sve radi tastaturom”; confirmed in browser); own rating shown as plain „Vaša ocena: N / 5” — cost if wrong: small UI rework.
- Task 7: minor (deferred): empty review comment allowed (label says optional — intended).
- Task 7 browser re-check after fix (controller): rating rows „moguća kad biljka stigne” / „još niste ocenili [Oceni]” / „—”; after rating focus on the „5 / 5” row, after Otkaži on „Otkazano (2)” h2, after Obriši on „Pristiglo (0)” h2. Console shows only stale HMR errors from mid-edit reloads (clean-console check repeated later on a fresh dev server).
- Task 7: fix round 1/5 (4 addressed, 0 open; commits 6ae8640..cef9825)
- Task 7: minor (deferred → final review list): deleting the last item in the cart → empty-cart view, focus target gone (focus h1 instead); `cekaFokusOcene` flag stays set after a cancelled rating (harmless).
- Task 7: complete (commits 46526e0..cef9825, review clean after 1 fix round; includes Zadatak 5 minor fixes 9a9706a)
- Ruling R24: agent recognition details the plan leaves open (given in the Zadatak 8 dispatch): keyword match on word boundaries; a 4-digit year 2000–2099 is a date range, not a price; „nađi/traži/pretraga” without criteria → search {} and sudo asks for a criterion with quick replies covering all 7 criteria; in `nar_biljka` a plant name → order with that id; confirm/deny outside their step answered without state change; back steps one order step back and clears the field; every order step offers „nazad” and „ispočetka” — cost if wrong: wording/flow tweaks in pravila.ts/korak.ts.
- Task 8 controller check (Node script outside the repo calling ChatService on the real catalog, logged in): greeting → „Nađi biljku” asks for criterion with 8 quick replies → „za početnike” 5 hits/3 shown + „Još predloga” → „do 1000” narrows to 4 → „još” shows 4th → „ispočetka” → order flow naruči → Poto → 2 → lično → summary 1.580 RSD → da → create_order {3,2,licno} → pocetak; „asdf” → fallback with quick replies; „pomoć”; „nazad” ×2 walks back to pocetak. Single-message recognition OK for all 7 criteria (naziv incl. cases „lavandu/tulipane”, opis/nega, tip incl. multi-word, ciljna grupa, year, price from/to, ocena, recenzija). FOUND: (a) „za sobu bez sunca” → nlu_fallback (multi-word stem drops only the last letter of the phrase); (b) criteria accumulate silently: after „biljka sa malo svetla”, „imate li lavandu” gives 0 hits and the answer never shows which criteria are active, and „nazad” in pretraga drops the whole search instead of the last criterion; (c) „ko sam ja” cannot say the user's name (sledeciKorak only gets a boolean).
- Task 8: review — Approved with 1 Important (plan-mandated: about_user cannot name the user), 9 Minor.
- Ruling R26: `sledeciKorak` gets optional 5th param `imeKorisnika?`, `ChatService` okolina optional `ime?`; `StanjeAgenta` may gain a remembered-filters field so „nazad” in search removes the last criterion; search answers list active criteria; Ollama may never produce confirm/quantity/pickup; answers add the newest review as the "summary of reviews" the assignment asks for — cost if wrong: small signature/state additions to undo.
- Task 8: minor (deferred): korak.ts imports plural helpers from src/components (R6); deny in pocetak/pretraga only answers „U redu.”.
- Task 8 controller re-run after fix: „Tražim: …” prefix present; lavanda after malo svetla → 0 hits with „nazad” first → „nazad” removes the criterion and restores 5 hits; „za sobu bez sunca” recognised; search mid-order says „Prekidam rezervaciju…”; „ko sam ja” → „Prijavljeni ste kao Demo.”; „za iskusne” recognised; review summary line present. FOUND (minor): „Našao sam 1 biljka” → should be accusative „1 biljku” (carried into Zadatak 9 dispatch).
- Task 8: fix round 1/5 (7 addressed, 1 new Important — pravila.ts disclosure not updated; commits 916a489..37692d3)
- Task 8: fix round 2/5 (2 addressed, 0 open; commits 37692d3..b468a7f)
- Task 8: minor (deferred): `pokaziPretragu` positional params (undefined to reach the 6th).
- Ruling R27: CRLF keeps creeping in from the Windows editing tools — Zadatak 9 adds `.gitattributes` (`* text=auto eol=lf`) and renormalizes, so diffs stay readable — cost if wrong: none.
- Task 8: complete (commits 7c0eae3..b468a7f, review clean after 2 fix rounds)

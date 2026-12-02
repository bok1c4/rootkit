# Zadatak 7: izveštaj izvršioca

Status: DONE_WITH_CONCERNS

## Commits
- 9a9706a Zadatak 5: sitne ispravke posle pregleda
- 6ae8640 Zadatak 7: korpa rezervacija

## Implemented
Commit 1 (deferred minors from Zadatak 5):
1. `broj` exported from `filterUrl.ts`; `Filteri.tsx` uses it (`brojIliNista` removed).
2. `obrnutiOpsezi` moved from `Katalog.tsx` to `services/filterUrl.ts`; tests for reversed price, reversed date, both, equal bounds, single bound, empty.
3. `filterIzAdrese`: negative prices dropped, non-integer `minOcena` dropped, duplicate `tip` values removed. Tests.
4. Headings: Katalog has a visually hidden h2 "Rezultati pretrage" before the h3 cards; `BiljkaStrana` sections are h2; spec table row names are `<th scope="row">` (CSS selector changed from `td:first-child` to `th[scope='row']`).
5. CRLF to LF: Zaglavlje.tsx, mnozina.ts. Also Filteri.tsx, filterUrl.ts and filterUrl.test.ts were CRLF in the index (`git ls-files --eol` showed 5 files i/crlf); all five are now LF, so the diff of those three looks like a whole-file change. Now 0 CRLF files in src.
6. Registracija.tsx: disclosure item (4) completed, `useState` import moved up, double blank line removed.
Disclosure blocks of all touched files updated (prompt path appended to (2), note in (3)).

Commit 2 (Zadatak 7): `Korpa.tsx` (three sections Rezervisano/Pristiglo/Otkazano with counts, empty section note, total, empty cart with link to catalog), `StavkaKorpe.tsx`, `DijalogIzmene.tsx`, `DijalogOcene.tsx`, CSS, plus two small pure helpers with tests: `proveriKolicinu` (moved out of `DijalogRezervacije`, now shared by both dialogs) in `services/rezervacije.ts`, `skrati` in `services/format.ts`.

## TDD
RED (filterUrl): `Test Files 1 failed (1) / Tests 8 failed | 10 passed (18)` (e.g. "TypeError: obrnutiOpsezi is not a function").
RED (helpers): `Test Files 2 failed | 8 passed (10) / Tests 2 failed | 76 passed (78)` (format.test skrati, rezervacije.test proveriKolicinu).
GREEN: `Test Files 10 passed (10) / Tests 78 passed (78)`.

## Final output
npm test: `Test Files 10 passed (10)  Tests 78 passed (78)`
npm run build: `tsc -b && vite build` ... `✓ 60 modules transformed.` `dist/assets/index-vV9j-c3x.css 10.31 kB`, `dist/assets/index-uhBzhoc5.js 327.14 kB`, `✓ built in 89ms`.

## Self-review
- Heading levels in cart: h1 Korpa, h2 per status section, h3 per item (link to plant inside).
- Item buttons by status: rezervisano gets Izmeni/Otkaži/demo control; pristiglo gets Oceni (only if no rating) and Obriši; otkazano display only.
- Delete notification has "Poništi" calling `vratiObrisano`.
- Oceni disabled until a rating is chosen, reason shown as hint and linked with `aria-describedby`.
- "Prikaži sve" toggle: collapsed shows opis cut to 110 chars; expanded shows full opis, sadnja, nega list; `aria-expanded` set.
- No class, no dangerouslySetInnerHTML, no new dependency. Not checked in a browser (controller does that).

## Concerns
- The own rating is shown with `Ocena` (display) with broj=1, so it reads "5,0 / 5 (1 ocena)"; slightly odd for a personal rating but reuses the shared component as asked.
- Rating comment is optional (empty text allowed); an empty review then appears on the plant page with only author/date/score.
- `.sdd/work/ctx-8.md` is untracked and not mine; left alone.
- After Otkaži/Obriši confirm the opener button is gone, so focus is not restored (item leaves its section).

## Fix round 1 (ai-log/23-zadatak7-ispravka1.md)
1. Rating row on every item (`Vaša ocena`): own rating as "4 / 5" plus comment; pristiglo without rating: "još niste ocenili" with the Oceni button beside it; rezervisano: "moguća kad biljka stigne"; otkazano: "—". The aggregate `Ocena` is no longer used in the cart.
2. New `useModalniDijalog.ts` (showModal on mount, close + focus restore on cleanup, Escape handler) used by Potvrda, DijalogRezervacije, DijalogIzmene, DijalogOcene. New `PoljePreuzimanja.tsx` (radios + address text) used by DijalogRezervacije and DijalogIzmene.
3. Focus rule (commented in code): after an action that removes the focused button, focus goes to where the result is visible: the heading (`tabIndex={-1}`) of the group the item moved to (Otkaži: Otkazano; demo and Obriši: Pristiglo), and after saving a rating, the "Vaša ocena" row of that item. Korpa holds the state and an effect that focuses the heading after the render.
4. `Korpa.tsx` counts each group from items whose plant exists (same list for count and render). `BiljkaStrana` review key now includes the index.
Disclosure blocks updated; LF kept (0 CRLF files). `npm test`: 10 files, 78 tests passed. `npm run build`: built OK (326.94 kB js). Not re-checked in a browser; the focus behaviour in particular needs the controller's check.

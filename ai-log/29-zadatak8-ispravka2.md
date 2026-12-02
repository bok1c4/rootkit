> Poruka poslata izvršiocu zadatka 8 (nastavak istog agenta), doslovno: "Fix round 2 for Zadatak 8: one finding from the re-review. Your complete instructions for this round are in the file ai-log/29-zadatak8-ispravka2.md in the project folder. Read it fully and follow it exactly." Ispod je sadržaj tog fajla, doslovno.

The re-review confirmed all seven round-1 findings as addressed (the controller's own run agrees). One finding remains:

1. (Important — AI-use disclosure is mandatory) `src/services/agent/pravila.ts` changed substantially in round 1, but its AI USE DISCLOSURE block was not updated: item (2) lists only `ai-log/25-zadatak8-izvrsilac.md`, item (3) has no note about the round-1 fixes. Append `ai-log/27-zadatak8-ispravka1.md` and `ai-log/29-zadatak8-ispravka2.md` to item (2), add a short round-1 note to item (3) (word-by-word matching of multi-word terms, „-an” stems, whole-word „kupi…”, cut by index), and in item (4) name what the review found. Do not change code.

Also (Minor, same file set): make the „nazad” answer in `pretraga` start with „Tražim: …” like every other search answer, putting „Uklonio sam poslednji kriterijum.” after it (or as a separate first line is fine as long as the criteria line is visible) — keep it simple; and for a plant without reviews print „Ocena: još nema ocena” once, without the duplicate „Poslednja recenzija: još nema ocena” line.

Run the covering tests (`npx vitest run src/services/agent`), then `npm test` and `npm run build`, append a short fix report with the output to `.sdd/work/zadatak-8-report.md`, commit as "Zadatak 8: ispravke posle pregleda (2)", keep LF line endings, and reply with the short status contract.

### Zadatak 1: Skelet aplikacije

**Fajlovi:** ceo Vite projekat u korenu foldera; `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/views/*.tsx` (prazne stranice), `src/components/Zaglavlje.tsx`, `src/components/Podnozje.tsx`, `src/dim.test.ts`, `.gitignore`, `ai-log/`.

**Daje sledećima:** putanje `/`, `/katalog`, `/biljka/:id`, `/korpa`, `/prijava`, `/registracija`, `/profil`, nepoznata putanja → `/`; komande `npm run dev` (port 5173), `npm test` (= `vitest run`), `npm run build`.

- [ ] Napraviti projekat šablonom `react-ts` u korenu foldera, ne brišući `DIZAJN.md`, `PLAN.md`, `mockup-izgled.html`. Dodati `react-router-dom` i `vitest`; skripta `"test": "vitest run"`.
- [ ] Test `src/dim.test.ts`: `expect(1 + 1).toBe(2)`. `npm test` → 1 prolazi.
- [ ] `styles.css`: promenljive i osnovni stilovi pravca B iz mockupa (podloga, tabela, dugme, oznaka, polje).
- [ ] `Zaglavlje`: logo `>_ rootkit`, polje brze pretrage, Katalog, Korpa, Profil/Prijava, dugme sudo (još bez funkcije). `Podnozje`: dugme „Vrati demo podatke” (još bez funkcije). Svaka stranica prikazuje svoj naslov.
- [ ] `git init`, `.gitignore` (`node_modules`, `dist`), commit.

**Provera:** `npm test` → 1 prolazi; `npm run build` bez grešaka; u pregledaču svih 7 putanja prikazuje zaglavlje i svoj naslov, bez grešaka u konzoli.

---


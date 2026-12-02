# Rootkit

**Tagline:** A bilingual (Serbian and English) online plant shop for people who sit at a computer, where every plant is presented like a hardware component and a text agent called sudo, which understands both languages, finds and reserves it.

## Short description (project card)
Rootkit is a high-fidelity UI prototype of a plant shop for programmers and gamers. Each plant has a model code and a spec table (light, watering, temperature, height) with a plain-language note next to every technical term, so you choose by the conditions on your desk. Besides the catalogue with seven search criteria, the shop has a reservation cart and a text agent, sudo, that searches and takes reservations in a conversation. The whole interface, the plant data and the agent's answers exist in Serbian and English (an SR / EN switch in the header), and the agent understands input in either language (names, types, target groups and numbers work in both; free words from descriptions and reviews are matched against the texts of the interface language only).

## Longer description
Rootkit is a React and TypeScript single-page app that runs entirely in the browser: the 12 plants are local data (in two languages), and accounts, reservations and ratings live in `localStorage`. Four seeded demo accounts (one with an empty cart) let every screen be shown without preparation. The catalogue searches by name, description (including planting and care), type, target group, production date, price and reviews, each criterion on its own or combined, and the search is stored in the address so the browser's Back button restores the previous one. A reservation goes through a small dialog, shows a notification and lands in a cart with three statuses (reserved, arrived, cancelled), where the rules from the brief apply: only reserved items can be edited, only arrived items can be deleted or rated, and the total counts reserved items only. A guest who tries to reserve is sent to the login page and returns to the same place afterwards, with exactly one reservation made.

The agent panel is open by default and an indicator next to the "sudo" button shows the agent's state (ready, thinking, new message while the panel is closed, Ollama on). The agent works in two steps, like the course exercises: a recognizer turns a message into an intent, and a pure function decides what sudo says next. The recognizer is a set of keyword rules by default, so the agent works without any server and answers the same way every time. An optional Ollama recognizer can be switched on in the panel settings; if it does not answer or returns invalid JSON, sudo says so once and continues with the rules. The interface is evaluated on usability, so every function gives feedback and the design is walked through the ten usability heuristics (see `ODBRANA.md`).

## Highlights
- Seven search criteria, each usable alone, with active filters shown as removable tags and an explanatory message for empty results and impossible ranges.
- Guest reservation flow that survives the login detour: the reservation is remembered, completed once after login, and never duplicated.
- Serbian and English versions of the whole interface, the plant texts and the agent; the agent understands both languages whichever one is selected, and messages already shown keep the language they were written in. Two dictionary files (one per language) have identical keys, which the compiler and a test enforce.
- Agent status indicator and a panel that is open by default (closing it is remembered for the tab); four seeded demo accounts.
- Text agent in a dark terminal-style panel (open from any page, Ctrl+K), with quick-reply buttons, back and restart at every step, a link to the plant page in every answer, and a step-by-step order dialog.
- The agent's logic is two pure functions plus a recognizer, tested without a browser; the optional Ollama recognizer is tested with a stubbed `fetch`, and the model is never allowed to confirm a reservation.
- Hand-written CSS and own SVG plant drawings, no UI library; text contrast of at least 4.5:1, full keyboard use, visible focus, a label on every form field.
- The whole app is explained for an oral defence (`ODBRANA.md`), and every code file carries an AI-use disclosure block (`AI-KORISCENJE.md`).

## Tech and numbers (measured on 2026-12-02 on commit `cabda86`, the last code, screenshots and PDF commit before the documents commit)
- React 19, React Router 7, TypeScript 7, Vite 8, Vitest 5. Runtime dependencies: `react`, `react-dom`, `react-router-dom` only.
- 220 tests in 20 files, all passing (`npm test`, under 1 s); the tests cover the pure logic (filtering by every criterion, cart rules, cart total, agent recognizer and dialogue steps, Ollama with a stubbed `fetch`, storage with a stubbed `localStorage`).
- `src/`: 10,816 lines in 86 files (7,065 lines of TypeScript/TSX, 2,479 lines of tests, 1,272 lines of CSS); 21 component files, 7 views, 17 service modules.
- Production build (`npm run build`): 83 modules, JS 398.79 kB (124.99 kB gzip), CSS 14.42 kB (3.70 kB gzip), `index.html` 1.50 kB; built for GitHub Pages under `/rootkit/` with a `404.html` fallback for deep links.
- No classes and no `dangerouslySetInnerHTML`; services are pure functions apart from storage, the Ollama call and the remembered login intent.
- Code identifiers are in Serbian (without diacritics); the interface and the agent are in Serbian and English.
- A script (`npm run snimci`) drives headless Chrome through the DevTools protocol, takes the screenshots in both languages and checks that the browser console stays clean on every page in both languages (0 errors on the last run).

## Links
- Live demo: https://bok1c4.github.io/rootkit/
- Repository: https://github.com/bok1c4/rootkit (branch `main`: the product)
- How it was made (process): https://github.com/bok1c4/rootkit/blob/razvoj/PROCES.md (branch `razvoj`: full history, prompts in `ai-log/`, build ledger in `.sdd/progress.md`)

## Media (paths in the repository)
| File | What it shows |
|---|---|
| `docs/snimci/01-pocetna.png` | Home page with the three best-rated plants (1280 px wide). |
| `docs/snimci/03-katalog-filteri.png` | Catalogue with three active filters shown as tags. |
| `docs/snimci/05-biljka.png` | Plant page: spec table with meters, care instructions, reviews. |
| `docs/snimci/12-korpa.png` | Cart with items in all three statuses and the total. |
| `docs/snimci/18-sudo-pretraga.png` | Agent answering "sobna do 1000" with plant cards and links. |
| `docs/snimci/19-sudo-narucivanje.png` | Agent at the confirmation step of an order. |
| `docs/snimci/en/01-home.png` | Home page, English version. |
| `docs/snimci/en/02-catalogue-filters.png` | Catalogue in English with three active filters. |
| `docs/snimci/22-sudo-en.png` (same image as `docs/snimci/en/03-sudo-search.png`) | The agent answering "indoor under 1000" in English. |
| `docs/snimci/` | All 22 Serbian-documentation screenshots (the last two show the English version). |
| `Dokumentacija.pdf` | 23-page PDF in Serbian: a title page and one screen per page with a description of its function. |

## Controls / how to use
| Action | How |
|---|---|
| Run | `npm install`, then `npm run dev` (http://localhost:5173) |
| Demo accounts | `demo` / `demo123`, `marko` / `marko123`, `jelena` / `jelena123`, `stefan` / `stefan123` (empty cart); "Popuni" next to an account on the login page fills it in |
| Language | the SR / EN switch in the header |
| Built version | `npm run build`, then `npm run preview` and open http://localhost:4173/rootkit/ (built for GitHub Pages under `/rootkit/`; the app uses a browser router, so `file://` does not work; `npm run dev` stays at `/`) |
| Search | filters on the Catalogue page, or the quick search in the header |
| Reserve | "Rezerviši" on a card or on the plant page; guests are sent to the login page first |
| Agent | open by default; the "sudo" button or Ctrl+K opens and closes it (Escape closes it when focus is inside); the conversation is kept |
| Reset data | "Vrati demo podatke" in the footer |
| Rebuild screenshots | `npm run snimci` (needs the installed Chrome) |

## Context
Semester project for the course Human–Computer Interaction (4th year), 2026. The course assesses usability rather than back-end logic, so there is no server: everything lives in the browser. Whether and how it is graded is not part of this description.
How it was made: the design and the plan were worked out with the author; the implementation was written by AI agents (Claude Sonnet 5.5 as implementers and task reviewers, Claude Opus 5.5 as planner and controller, Claude Fable 5.2 for two final whole-project reviews), with a review after each task. The Serbian-and-English version, the seeded accounts and the agent indicator were added during the build at the author's request. The AI-use agreement of the course requires a disclosure; `AI-KORISCENJE.md` lists the tools, every prompt, how outputs were checked, and which parts of the design came from the AI. The full process (prompts, the decision ledger, review packages) is kept on the `razvoj` branch of the repository and summarised in `PROCES.md`; the `main` branch contains only the product.

## Suggested tags
`react` `typescript` `vite` `hci` `usability` `prototype` `chatbot` `ollama` `accessibility` `no-backend`

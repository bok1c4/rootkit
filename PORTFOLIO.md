# Rootkit

**Tagline:** An online plant shop for people who sit at a computer, where every plant is presented like a hardware component and a text agent called sudo finds and reserves it.

## Short description (project card)
Rootkit is a high-fidelity UI prototype of a plant shop for programmers and gamers. Each plant has a model code and a spec table (light, watering, temperature, height) with a plain-language note next to every technical term, so you choose by the conditions on your desk. Besides the catalogue with seven search criteria, the shop has a reservation cart and a text agent, sudo, that searches and takes reservations in a conversation.

## Longer description
Rootkit is a React and TypeScript single-page app that runs entirely in the browser: the 12 plants are local data, and accounts, reservations and ratings live in `localStorage`. The catalogue searches by name, description (including planting and care), type, target group, production date, price and reviews, each criterion on its own or combined, and the search is stored in the address so the browser's Back button restores the previous one. A reservation goes through a small dialog, shows a notification and lands in a cart with three statuses (reserved, arrived, cancelled), where the rules from the brief apply: only reserved items can be edited, only arrived items can be deleted or rated, and the total counts reserved items only. A guest who tries to reserve is sent to the login page and returns to the same place afterwards, with exactly one reservation made.

The agent works in two steps, like the course exercises: a recognizer turns a message into an intent, and a pure function decides what sudo says next. The recognizer is a set of keyword rules by default, so the agent works without any server and answers the same way every time. An optional Ollama recognizer can be switched on in the panel settings; if it does not answer or returns invalid JSON, sudo says so once and continues with the rules. The interface is evaluated on usability, so every function gives feedback and the design is walked through the ten usability heuristics (see `ODBRANA.md`).

## Highlights
- Seven search criteria, each usable alone, with active filters shown as removable tags and an explanatory message for empty results and impossible ranges.
- Guest reservation flow that survives the login detour: the reservation is remembered, completed once after login, and never duplicated.
- Text agent in a dark terminal-style panel (open from any page, Ctrl+K), with quick-reply buttons, back and restart at every step, a link to the plant page in every answer, and a step-by-step order dialog.
- The agent's logic is two pure functions plus a recognizer, tested without a browser; the optional Ollama recognizer is tested with a stubbed `fetch`, and the model is never allowed to confirm a reservation.
- Hand-written CSS and own SVG plant drawings, no UI library; text contrast of at least 4.5:1, full keyboard use, visible focus, a label on every form field.
- The whole app is explained for an oral defence (`ODBRANA.md`), and every code file carries an AI-use disclosure block (`AI-KORISCENJE.md`).

## Tech and numbers (measured on 2026-12-02 on top of commit `aee5430`, the last build task)
- React 19, React Router 7, TypeScript 7, Vite 8, Vitest 5. Runtime dependencies: `react`, `react-dom`, `react-router-dom` only.
- 140 tests in 13 files, all passing (`npm test`, about 0.3 s); the tests cover the pure logic (filtering by every criterion, cart rules, cart total, agent recognizer and dialogue steps, Ollama with a stubbed `fetch`, storage with a stubbed `localStorage`).
- `src/`: about 7,600 lines in 67 files (about 5,000 lines of TypeScript/TSX, about 1,500 lines of tests, about 1,100 lines of CSS); 20 components, 7 views, 14 service modules.
- Production build (`npm run build`): 71 modules, JS 350.8 kB (109.5 kB gzip), CSS 12.7 kB (3.3 kB gzip), `index.html` 1 kB.
- No classes and no `dangerouslySetInnerHTML`; services are pure functions apart from storage, the Ollama call and the remembered login intent.
- Code identifiers are in Serbian (without diacritics); the interface is in Serbian.

## Links
- Live demo: not published yet
- Repository: not published yet (local git repository only)

## Media (paths in the repository)
| File | What it shows |
|---|---|
| `docs/snimci/01-pocetna.png` | Home page with the three best-rated plants (1280 px wide). |
| `docs/snimci/03-katalog-filteri.png` | Catalogue with three active filters shown as tags. |
| `docs/snimci/05-biljka.png` | Plant page: spec table with meters, care instructions, reviews. |
| `docs/snimci/12-korpa.png` | Cart with items in all three statuses and the total. |
| `docs/snimci/18-sudo-pretraga.png` | Agent answering "sobna do 1000" with plant cards and links. |
| `docs/snimci/19-sudo-narucivanje.png` | Agent at the confirmation step of an order. |
| `docs/snimci/` | All 20 screenshots used in the documentation. |
| `Dokumentacija.pdf` | 21-page PDF: a title page and one screen per page with a description of its function. |

## Controls / how to use
| Action | How |
|---|---|
| Run | `npm install`, then `npm run dev` (http://localhost:5173) |
| Demo account | username `demo`, password `demo123` (button "Popuni" on the login page) |
| Search | filters on the Catalogue page, or the quick search in the header |
| Reserve | "Rezerviši" on a card or on the plant page; guests are sent to the login page first |
| Open the agent | the "sudo" button in the header, or Ctrl+K; Escape closes it and the conversation is kept |
| Reset data | "Vrati demo podatke" in the footer |
| Rebuild screenshots | `npm run snimci` (needs the installed Chrome) |

## Context
Semester project for the course Human–Computer Interaction (4th year), 2026. The prototype was graded on usability, not on back-end logic, so there is no server: everything lives in the browser.
How it was made: the design and the plan were worked out with the author; the implementation was written by AI agents (Claude Sonnet 5.5 as implementers and task reviewers, Claude Opus 5.5 as planner and controller), with a review after each task; the final whole-project review is still in progress and its model and findings will be added after it. The AI-use agreement of the course requires a disclosure; `AI-KORISCENJE.md` lists the tools, every prompt, how outputs were checked, and which parts of the design came from the AI.

## Suggested tags
`react` `typescript` `vite` `hci` `usability` `prototype` `chatbot` `ollama` `accessibility` `no-backend`

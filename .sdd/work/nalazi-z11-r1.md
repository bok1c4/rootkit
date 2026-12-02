1. (Important) Login demo list read static data; older storage showed accounts that could not log in. Required (R36): ucitaj migrates missing demo users + their demo reservations (pure tested helper); list from live state with names and a live cart description (tested helper).
2. (Controller) Greeting appeared twice when the panel opens by default (StrictMode double effect) — must be idempotent, also after „Vrati demo podatke”.
3. (Controller) Indicator nearly invisible (dark icon on green button, light same green) — must sit beside the button on the light header, visible light per state (ready/thinking/new/Ollama), ≥3:1, reduced-motion respected, aria-hidden + same title.
4. (Minor) Escape only when focus is inside the panel.
5. (Minor) otvorenRef assignment out of render; test tekstStanja('nova', true).

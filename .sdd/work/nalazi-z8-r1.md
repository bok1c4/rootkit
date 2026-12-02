1. (Important) about_user must name the logged-in user (optional `imeKorisnika`/`ime` param per R26) or invite a guest to log in; tested.
2. (Controller run) Criteria accumulated silently: every search answer must start with the active criteria („Tražim: …”); „nazad” in pretraga removes the last criterion and re-runs the search (pocetak if none); zero-hit answer offers „nazad” first and says so. Tested.
3. (Controller run) Multi-word terms in other cases („za sobu bez sunca”) and „iskusan” ↔ „iskusne” must be recognised. Tested.
4. (Minor, focus #4) A search during an order step must say it abandons the reservation („Prekidam rezervaciju i tražim: …”).
5. (Minor, safety) Ollama output may never confirm an order: confirm/quantity/pickup from Ollama → nlu_fallback. Tested with stubbed fetch.
6. (Assignment) Plant block adds a short review summary (newest review text, ~60 chars); „još nema ocena” when none.
7. (Minors) `kup` prefix → whole words; replace by m.index; shared `Preuzimanje` type; rename misnamed test.

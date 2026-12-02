1. (Spec) Every cart item shows its rating: rated „pristiglo” → plain „Vaša ocena: N / 5” (+ comment, not the aggregate `Ocena` with broj=1); unrated „pristiglo” → „još niste ocenili” next to „Oceni”; „rezervisano” → „moguća kad biljka stigne”; „otkazano” → „—”.
2. (Important) Modal boilerplate duplicated in Potvrda/DijalogRezervacije/DijalogIzmene/DijalogOcene → one hook; pickup radios + address duplicated → one component.
3. (Minor pulled in, R25; confirmed in browser) Focus fell to <body> after Otkaži/Obriši/označi kao pristiglo/saving a rating → one consistent rule moving focus to where the result shows.
4. (Minor) Group counts from rendered items; unique review keys on BiljkaStrana.

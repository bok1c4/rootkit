1. (Important) `src/styles.css` lacked the closing empty `/* REFLEKSIJA (autor, 50–100 reči): */`.
2. (Important) Reducer logic untested and outside services → move to pure `src/services/stanje.ts` with `stanje.test.ts` covering: foreign reservation id ignored; deleting non-„pristiglo” leaves remembered deletion empty; delete + vratiObrisano restores original position; rating „pristiglo” adds exactly one plant review with autor „Ime P.”; second rating adds none; wrong-password login changes nothing; registration logs the user in.
3. (Minor pulled in, R21) Context functions/value must have stable identities (useCallback/useMemo); notifications in a separate context.
4. (Minor pulled in, R21) After registration `aktivni` read from the stored user.
5. (Minor pulled in, R21) Notification 6 s timer pauses on hover/focus and restarts on leave.

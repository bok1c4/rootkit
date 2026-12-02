1. (Important) `UserService.ts`: username trimmed only for checks; untrimmed value stored; `prijavi` compares exactly.
2. (Important) `izmeniProfil` allowed a username rename that orphans reservations and `aktivni` — per Ruling R19 a username change must be rejected with „Korisničko ime se ne može menjati.”
3. (Minor pulled in by Ruling R20) `skladiste.ts` did not check array elements (`"[null]"`, `"[1]"` → later crash / white screen); unknown `aktivni` must become null.
4. (Minor pulled in by Ruling R20) `rezervacije.ts` `izmeni` spread every runtime key of `izmene` (could overwrite `status`/`id`).

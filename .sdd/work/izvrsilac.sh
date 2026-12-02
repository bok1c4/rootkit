# usage: izvrsilac.sh NN N "Naslov" CONTEXTFILE -> writes ai-log/NN-zadatakN-izvrsilac.md
NN=$1; N=$2; T=$3; C=$4
L="ai-log/$NN-zadatak$N-izvrsilac.md"
{
cat <<EOT
You are implementing Zadatak $N ($T) of the Rootkit project: a React + Vite + TypeScript high-fidelity UI prototype of an online plant shop "Rootkit" (plants for people who sit at a computer, each plant presented like a hardware component) with a text agent "sudo", for a university Human–Computer Interaction course. Tasks are built strictly one at a time; earlier tasks are already committed in the repo.

## Read first
1. \`.sdd/work/zajednicko.md\` — shared rules for every subagent (folder, dependencies, AI USE DISCLOSURE block, commit rules). Binding.
2. \`.sdd/work/zadatak-$N-brief.md\` — your requirements, with the exact values to use verbatim (signatures, tests, rules).
3. \`.sdd/work/opsta-ogranicenja-plan.txt\` — the plan's global constraints, verbatim.
4. \`DIZAJN.md\` — the spec; where it and the brief differ, the spec wins. Read the sections relevant to your task.

All paths are relative to the project folder: \`C:\Users\guestinthisbitch\Desktop\Faks\4 godina\Sve\interakcija covek-racunar\Projekat\`. Look at the existing code in \`src/\` before writing; follow its patterns.

Your prompt's ai-log path (disclosure item 2) is \`$L\`.

## Context and decisions for this task
EOT
cat "$C"
cat <<EOT

## Your job
Implement exactly the brief (tests first where the brief gives tests: write them, see them fail, then implement). Run \`npm test\` and \`npm run build\` (quote the output). Commit. Self-review your diff. Report. You do not dispatch subagents of any kind — review is done separately after you report. Keep the code simple enough that a student can explain it line by line at an oral defense.

If something is unclear or a needed package is not allowed, stop and report NEEDS_CONTEXT / BLOCKED instead of guessing.

## Report
Write the full report to \`.sdd/work/zadatak-$N-report.md\`: what you implemented, files changed, TDD evidence (RED: failing output; GREEN: passing output), \`npm test\` and \`npm run build\` output, self-review findings, concerns.
Then reply with ONLY (under 15 lines): Status (DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT), commits (short SHA + subject), one-line test summary, concerns, report path.
EOT
} > "$L"
bash .sdd/work/poruka.sh "$L"; echo "$L"

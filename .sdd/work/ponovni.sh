# usage: ponovni.sh NN N R FIXBASE HEAD FINDINGSFILE -> ai-log/NN-zadatakN-ponovni-pregledR.md
NN=$1; N=$2; R=$3; FB=$4; H=$5; F=$6
S="/c/Users/guestinthisbitch/.claude/plugins/cache/claude-plugins-official/superpowers/7.0.2/skills/subagent-driven-development/scripts"
D=".sdd/work/review-z$N-$FB..$H.diff"
bash "$S/review-package" PLAN.md "$FB" "$H" "$D" >/dev/null
L="ai-log/$NN-zadatak$N-ponovni-pregled$R.md"
{
cat <<EOT
You are re-reviewing one task's fix round in the Rootkit project (React + Vite + TypeScript UI prototype). A previous review produced findings; an implementer has attempted to fix them. Your job is to verdict each finding and inspect the fix diff — nothing else.

## The Task
Read the task brief: \`.sdd/work/zadatak-$N-brief.md\`. Shared rules: \`.sdd/work/zajednicko.md\`; controller rulings: \`.sdd/progress.md\`.

## The Findings Under Verification
EOT
cat "$F"
cat <<EOT

## The Fix
Read the implementer's report (fix reports are appended at the end): \`.sdd/work/zadatak-$N-report.md\`

**Fix base:** $FB (the head the previous review saw)
**Head:** $H
**Diff file:** \`$D\`

Read the diff file once. Do not re-run git commands unless the file is missing (then \`git diff $FB..$H\`). Your review is read-only: do not mutate the working tree, index, HEAD or branches. Do not dispatch subagents.

## Scope
Verdict every finding. Inspect the fix diff for new problems the fix itself introduced. Do NOT re-review code the fix did not touch: report anything outside the fix diff under Out-of-Scope Observations. Also confirm the touched files' AI USE DISCLOSURE blocks were updated and still end with the empty REFLEKSIJA comment.

## Tests
Confirm the fix report names the covering tests and shows their output; verify claims against the diff. Do not re-run the suite; run one focused test only if reading the code raises a specific doubt.

## Output Format
Your final message is the report itself: begin directly with the first finding's verdict.
### Finding Verdicts
- Finding N: ADDRESSED | NOT ADDRESSED — evidence (file:line)
### New Issues in the Fix Diff
Critical / Important / Minor, with file:line (or "None")
### Out-of-Scope Observations
### Verdict
**All findings addressed and no new Critical/Important:** Yes | No
EOT
} > "$L"
bash .sdd/work/poruka.sh "$L"; echo "$L"

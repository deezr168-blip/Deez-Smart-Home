---
name: session-orient
description: Orient at the start of any session in the Deez Smart Home repository, and check scope before committing. Resolves which rule set governs the current branch (the CasaRay V3 build line on feature/casaray-v3-* and casaray-v3/agent-* branches, V3 design on casaray-v3-design, V2 on ha-deploy (frozen), a recovery branch, or unrecognised), then states where a push may and may not go, which gate to run, which paths are protected, and where the instruction files contradict each other, from one read-only command. Use at the start of every session, when the user says orient, where are we, resume a session, which rules apply, or where do I push, before the first write on a branch not yet checked, and before a commit to confirm nothing changed outside the permitted paths. Not for improving dashboards (improve-system), for faults (recovery-triage) or for finding repeated work (automate). Read-only, never fetches, commits, pushes or edits.
metadata:
  version: "0.4.0"
  status: pilot
  origin: WORKFLOW_AUDIT.md W03 and W06; 0.2.0 adds the TASKS line (owner-decisions); 0.3.0 adds the V3 build branches (V3-009); 0.4.0 aligns the regimes with AGENTS.md and reports reappearing superseded rule text (C10).
---

# Session orient

One read-only command that answers *which rules am I under?*, so the answer is
read rather than recalled.

## Why this exists

`AGENTS.md` is the single rule set for every agent (owner-merged 29/11/26). Older rule
files disagreed about where a push may go: root `CLAUDE.md` said push to `ha-deploy` and
`claude/ha-dashboard-upgrades-wui7ig`, `design/casaray-v3/CLAUDE.md` said V3 pushes only to
`casaray-v3-design`. `AGENTS.md` settled that (one integration branch,
`feature/casaray-v3-build`, reached by pull request; V2 frozen) and the files were aligned.
Which rules apply still depends on the branch, and working it out from memory each session is
how a commit ends up in the wrong place. This tool also **reports when the old statements
reappear** (C10), so two rule sets cannot quietly drift apart again.

## Procedure

1. Run `python3 .claude/skills/session-orient/scripts/orient.py`
2. Read it top to bottom and act on what it says:
   - **`NOT SETTLED` or exit 3**: stop and ask the owner which rules apply. Do
     not default to V2 or to V3.
   - **`RULE TABLE MAY BE STALE`**: an instruction file this tool was written
     from has changed. Read `CLAUDE.md` and `design/casaray-v3/CLAUDE.md`
     directly instead of trusting the summary, and tell the owner so the rule
     table can be updated.
   - **`SHALLOW CLONE`**: say so before quoting any number taken from history.
   - **Contradictions**: on a branch **with** `AGENTS.md`, the only one you should see is
     **C10** (a superseded statement has reappeared in a rule file): `AGENTS.md` wins,
     say so and fix the file. On a branch **without** it you will see C1, C5, C9 and C11:
     merge `feature/casaray-v3-build` in, then rerun. Do not resolve a contradiction by
     picking a side silently.
3. Read the files marked *must read*. This skill tells you which files matter;
   it does not replace reading them.
4. Tell the user in at most six lines: branch, rules, where you may push, which
   gates apply, and anything unsettled or stale. Then get on with the task.
5. **Before every commit** run `orient.py --scope`. Exit 1 means do not commit:
   put the OUTSIDE, BLOCKED and credential-shaped lines in front of the owner.
6. Run the gates it lists. `--scope` checks paths and credentials only; it does
   not run them.

## Running before other skills

The `improve-system` skill's cycle was written for the V2 line; its first and last steps
fetch and push `ha-deploy`, which the V3 rules forbid (it now says so at the top). So when the
user says "carry on", "next" or "keep going" (triggers `improve-system` owns), **run this
first.** On V2 recovery work, follow `improve-system` as written. On the V3 line use its ideas
but not its push steps: follow `AGENTS.md`. If the rules are unsettled, say why and ask.

## Outstanding tasks (owner-decisions)

If `docs/project-tasks/TASK_REGISTER.md` exists the report gains one **TASKS** line:
how many decisions are awaiting the owner, and how much is in progress, ready,
blocked or paused, for the project this branch identifies. It is the start-of-session
half of the register handover. For V3, check the existing task PR for its branch,
current agent and next action before editing. Follow the shared workflow linked
from `AGENTS.md` for claims and transfers.

- It **counts**; it does not rank, ask or record. For the ranked list and the
  Approve / Deny / Pause questions, run the `owner-decisions` skill ("Update me").
- It stays read-only. The register is read through that skill's `summary()` with
  bytecode writing off, and `--selftest` proves nothing in the worktree, the index or
  the skill directory changes.
- A missing register prints nothing. An unreadable one prints a warning and does
  **not** change the exit code; run `tasks.py check`.
- If the line says the branch **does not identify a project**, say so to the owner
  and ask which one they mean. Do not guess.
- The counts are not validated. A damaged register can still be counted.

## Rules for using the output

- **It is not an approval.** `--approved PATH` records that the owner approved a
  path; use it only for a path the owner approved in so many words, and say who
  and when. It never overrides `BLOCKED`, and it cannot make a credential-shaped
  line acceptable.
- **It cannot see the remote.** Freshness is not checked (offline by design). Run
  `git fetch origin <branch>` yourself when it matters; the repository's rules
  allow that.
- **Pull requests.** `AGENTS.md` section 2: a short-lived branch opens a pull request into
  `feature/casaray-v3-build`, and no V3 branch may target `ha-deploy`. If the session harness
  names a different target, say so and ask the owner.
- **Nothing it prints is a fact about the live house.** It reads git and the
  instruction files only.

## What it prints

```
BRANCH     casaray-v3/agent-x  [origin/feature/casaray-v3-build: 0 ahead, 0 behind, as of the last fetch]
RULES      CasaRay V3: short-lived agent branch  (v3-specialist)
TREE       clean
HISTORY    500 commits visible (full history)

MAY WRITE  design/casaray-v3/**, src/casaray_v3/**, scripts/v3/**, tests/v3/**, docs/casaray-v3/**, ...
MAY PUSH   origin <this branch> (your own casaray-v3/agent-* branch only)
MUST NOT   any commit, merge, rebase, push or pull request against ha-deploy or a recovery/* branch
GATES      python3 scripts/v3/build_dashboard.py --check ...
TASKS      casaray-v3, tooling: 5 awaiting your decision · 5 in progress · 7 ready · ...
CONTRADICTIONS BETWEEN INSTRUCTION FILES       (only when a superseded statement has reappeared)
  C10  superseded rule text: ...   Superseded by AGENTS.md: ...
NOT CHECKED  remote freshness (offline by design); live Home Assistant state ...
```

`--json` gives the same facts for a script. `--branch NAME` simulates a branch,
which is how the self-test and any "what would apply on X" question are answered.

## Safeguards

- **No write of any kind, no network.** Every git call passes an allowlist
  (`rev-parse`, `status`, `log`, `rev-list`, `diff`, `ls-files`,
  `branch --show-current`). `fetch`, `commit`, `push`, `checkout`, `reset`,
  `config`, `remote`, `tag`, `stash`, `add`, `branch <name>` and `--output` are
  refused, and `--selftest` proves each refusal.
- **Idempotent.** Run it as often as you like; the worktree and the git index are
  byte-identical afterwards (also tested).
- **The credential scan is minimal and looks only at lines you are about to add.**
  It never prints the matched text. It is not a substitute for section 5 of
  `scripts/ha_validate.sh`, which scans the tracked tree.

## Validation

`python3 .claude/skills/session-orient/scripts/orient.py --selftest` builds a
throwaway repository and checks 142 behaviours, including the refusals above. It
needs only Python 3 and git. Last result is in `SKILL_VALIDATION_REPORT.md`.

## Maintenance

The rule table is the `REGIMES` list in `scripts/orient.py` together with
`references/regimes.md`; change them in the same commit. Each rule set records
the text it was written from, and the tool warns when that text changes. When you
add a rule set, add a branch case and a classification case to `--selftest`.
Never add a network call or a write.

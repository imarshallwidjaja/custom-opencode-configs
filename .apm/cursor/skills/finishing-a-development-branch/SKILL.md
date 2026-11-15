---
name: finishing-a-development-branch
description: Use when implementation is complete and verified; presents safe git integration choices for merge, pull request, preservation, or discard.
---

# Finishing A Development Branch

## Overview

Complete development work by verifying the branch, presenting clear git options, and executing only the user's chosen path.

## Step 1: Verify

Before presenting completion options, run the relevant test, build, lint, or file-specific validation commands for the change.

If checks fail, stop and report the failures. Do not offer merge or pull request options until the branch is in a known state.

## Step 2: Inspect Git State

Run:

```bash
git status --short
git log --oneline --decorate -10
git diff --stat <base-branch>...HEAD
git diff <base-branch>...HEAD
```

Identify the likely base branch with repository conventions or `git merge-base` against common base branches such as `main` or `master`.

Inspect the branch diff before recommending merge, pull request, or discard actions. Status and recent commits are not enough because they do not show the actual content being integrated or removed.

## Step 3: Present Options

If the user already chose an exact integration and cleanup path, or the integration authority was settled before the work was placed (for example an approved local commit or squash path), skip this menu and execute that authorization after the required checks. Existing authorization satisfies confirmation for the named branches, worktrees, and actions; ask again only if the scope changed, ownership is uncertain, or new destructive risk was not covered. When no commit permission exists, do not commit to reach a menu choice: integrate as uncommitted changes only when the destination holds no conflicting user work, and otherwise ask at this decision.

Before integrating a worker's result (a commit, or an uncommitted change set applied to the destination), compare the destination path, full ref, and commit immediately before you integrate with the checkpoint A recorded when the work was placed, or with the newer target T when a reconciliation already merged T. Integrate only the verified source pin the worker returned, not a HEAD you discovered later. If the destination moved in a way that touches the change, overlaps it, or cannot be judged, stop. When the same path and ref moved, record the newly observed target T (path, full ref, immutable commit) separately from A. With commit authority, after the previous writer has ended, a fresh `forager` gets a reconciliation assignment carrying A, the current verified source pin S, and T (see `subagent-delegation`): it merges T's commit into S without rewriting source history and returns a fresh pin S'; the combined delta is reviewed and S' is verified before integration. Without commit authority, no worker merges or commits; settle the drift with the operator. A different path or ref, or unrelated history, also stops for an operator decision. Never overwrite A or T with a later observation: a further move needs a new decision and a new checkpoint.

Declare the history intent for each repository before integrating:

- **Private history**: unpublished commits created for this work under authority settled before placement. It may be squashed into one polished commit, or rebased when every commit is independently valuable.
- **Published history**: any source commit already pushed, shared, or relied on elsewhere. Its ancestry must survive: integrate it with a normal merge that keeps those commits and their messages. Never recreate it by squash, rebase, cherry-pick, or message rewriting.

With several repositories, keep a map from repository to its checkpoint A, any newer target T kept separately, and its verified pin, integrate and check each one, and report each outcome separately, including partial ones. Nothing here is atomic.

Integration into the immediate target completes the work. When the operator also named an onward destination, such as `main` after a work branch, deliver to it as a separate run of the Integration Procedure below, with the immediate target's result as the source. That run is its own leg with its own destination checkpoint (procedure step 2); the immediate leg's A stays as provenance and is never compared with the onward destination. A request to implement and land the work there authorizes this step; otherwise report it as pending.

When no integration path is authorized yet, present these choices plainly:

1. Merge back to the base branch locally.
2. Push and create a pull request.
3. Keep the branch and worktree as-is.
4. Discard this work.

Do not choose for the user unless they already gave explicit instructions.

## Step 4: Execute The Choice

### Merge Locally

Follow the Integration Procedure below. Confirm the branch diff matches the intended change before switching branches, and update the base branch first only if the user expects that workflow. A worktree commit does not authorize the merge by itself.

Cursor's `/apply-worktree` brings a worktree's changes into the main checkout. This package has no observable proof that it preserves commits or ancestry, so use it only for private history, and run the ancestry check in the Integration Procedure whenever published commits are involved.

### Push And Create Pull Request

- Inspect the diff and commit list before pushing.
- Push the branch.
- Create a pull request with a concise summary and test plan.
- Keep the branch available for review.

### Keep As-Is

- Report the branch name and worktree path.
- Do not delete anything.

### Discard

- Inspect the branch diff before asking for discard confirmation.
- Require explicit confirmation before deleting commits, branches, or worktrees.
- State exactly what will be removed.
- Do not use destructive commands without confirmation.

## Integration Procedure

The parent runs this procedure for every local integration: a worker result into its immediate target, a direct merge to `main`, and onward delivery from a work branch to a further destination. Only the parent integrates, under the authority settled before placement.

1. **Identify the candidate.** With commit authority, the candidate is the verified source pin (one commit per repository). Without it, the candidate is the verified dirty result: the verified history of its source base plus the attributable staged, unstaged, deleted, and untracked files. The work's authorization decides which source-base commits belong to the outcome, such as commits created for this work or a prerequisite the operator named; other commits on that base and unrelated files stay out. A HEAD never stands in for an uncommitted candidate, and no step here creates a commit the settled authority does not allow, including an empty or implicit one.
2. **Record this leg's checkpoint.** Each run of this procedure is one integration leg with its own intended destination. When the work was placed for this destination, the checkpoint is A, or T after a reconciliation, under the drift policy in the Rules' Git And SCM section. An onward leg, or a source that was not placed for this destination, has no placement checkpoint here. Record the destination's path, full ref, and current commit as this leg's checkpoint before preparing the candidate, and confirm them against the destination the operator named. Keep the immediate leg's A as provenance and never compare this destination's path or ref with it; the legs target different checkouts by design. A path or ref that differs from this leg's intended destination stops for an operator decision. The baseline below is this checkpoint.
3. **Check the destination.** Untracked or ignored files the incoming change does not touch may stay. An incoming path that collides with them, tracked dirty changes, or an in-progress merge, rebase, or similar operation blocks integration until resolved.
4. **Prepare the combined candidate in isolation.** The destination checkout stays unchanged by this procedure until step 7: preparation, conflict resolution, and fixes all happen in an isolated placement. For an immediate target, use the worker's isolated placement when it holds the complete candidate on this leg's checkpoint, A or a verified reconciled T. For onward delivery, including a delivery to `main`, prepare it in a temporary placement created from the baseline. Combining lanes, or a candidate on a different base, also gets a temporary placement created from the baseline. Work the operator already authorized in place is the existing result this procedure starts from; it does not authorize new writes to the destination before step 7. For a commit candidate, bring its commits in under the declared history intent. Before any ancestry-preserving carry, a fast-forward or a normal merge, list every commit it would make newly reachable (`git rev-list <baseline>..<source-tip>`) and confirm that each one is inside the authorized scope. When preserving an authorized commit would also carry an unauthorized ancestor, stop before changing the destination and report that the authorized scope and the ancestry cannot both hold; never drop the ancestor, recreate the authorized commit from a diff, or treat carrying the ancestor as a wider scope. For a dirty candidate, find the merge base of its source base and the baseline, and account for the authorized committed delta before the dirty delta. Private commits, without commit authority, are materialized with the dirty changes as one uncommitted change set when the settled authority allows uncommitted integration. Published or continuing commits keep their ancestry: when the baseline is their ancestor, every newly reachable commit is authorized, and the settled authority covers advancing the destination ref, a fast-forward carries them with no new commit; when carrying them needs a merge commit that no authority allows, stop before changing the destination and report that decision. Never recreate them from a diff or squash. Then apply the staged and unstaged diff, including deletions, copy the untracked files a diff omits, and leave unrelated files alone. Resolve conflicts by what both sides were meant to do, including conflicts Git does not flag.
5. **Review the combined candidate** against the baseline. Onward delivery gets `code-reviewer` and `simplicity-reviewer` together on the same combined candidate; an immediate integration gets the reviews the Rules' Review Routing requires. Review evidence still counts while the candidate and range it covered are unchanged. A fresh `forager` fixes accepted material findings in that isolated placement, never in the destination checkout, once any earlier writer has finished, and whatever a fix or conflict resolution changed is reviewed again.
6. **Verify** the required checks on the combined candidate.
7. **Integrate into the destination checkout** under the settled authority and the history intent of the original source history. Immediately before integrating, after review and checks, recheck the destination against this leg's checkpoint. If it moved, do not adopt the new commit. Every leg follows the drift policy in the Rules' Git And SCM section: a different path or ref, or unrelated history, stops for an operator decision, and without commit authority, report the drift and wait for the operator's decision before rebuilding, reconciling, or integrating. With commit authority and the same intended path and ref, record the observed target T for this leg separately from its checkpoint, rebuild or reconcile the combined candidate on T in an isolated placement, and review and verify it again; for the immediate leg, the drift paragraph under Step 3 (Present Options) governs worker-source reconciliation. A temporary placement does not make carried history private: preserve ancestry when that history is published, continuing, or otherwise valuable. With commit authority, squash private history when worker commit churn is not useful, or merge published history normally (for example `git merge --no-ff <branch>`). Without it, carry only what step 4 prepared: any authorized fast-forward, then the reviewed attributable change set as uncommitted changes, and only when the destination holds no conflicting user work.
8. **Check the actual destination result.** Run the required checks on the destination after integrating. For published history, run `git merge-base --is-ancestor <published-tip> <destination>` and require exit status 0. File-tree equality does not prove ancestry. If the check fails, stop and keep the source branch and worktree.
9. **Hold the source, then clean up.** Hold the original source branch until the destination checks pass. Then remove only the temporary branches, worktrees, and copies this work owns that the integration superseded, within existing cleanup authority, or keep the source under a named hold that states its obligation, owner, and release condition. Never force-delete unrelated ignored or user files; keep anything ambiguous and report it. Do not push unless asked.
10. **Record the result identity.** Report the destination identity used and the integrated result: the resulting commit, or, when the destination stays uncommitted, the base identity plus the applied file set.

Shape of a two-leg uncommitted delivery (fictional repository):

```text
Request: implement on the work branch, then land it in main. No commit authority was given for this run.
Leg 1 (immediate): placement /work/client-worktrees/timeouts targets /work/client on refs/heads/work/timeouts. Checkpoint A: /work/client, refs/heads/work/timeouts, c4b19e0. A fresh forager fixes a review finding in that placement, and the fix is reviewed again there; /work/client stays at c4b19e0 with no new writes. Only after review, checks, and a recheck against A is the verified result applied to /work/client.
Source for leg 2: /work/client on refs/heads/work/timeouts. Its base c4b19e0 is a private commit that adds the timeout schema, created for this work under earlier authority and absent from main. Uncommitted on that base: modified packages/client/src/config.ts (staged), deleted packages/client/src/legacy-timeout.ts (unstaged), untracked packages/client/fixtures/negative.json. Unrelated: an untracked notes.txt and commit 77ab210 below c4b19e0, neither created for this work.
Leg 2 (onward): record main's own checkpoint: /work/client-main, refs/heads/main, 9f3c2a1, clean. It is not compared with A. The merge base of c4b19e0 and 9f3c2a1 is 3e1f0b7; between them, c4b19e0 is authorized and 77ab210 is not.
Combined candidate: a temporary worktree at 9f3c2a1. Apply the diff of c4b19e0 alone, then the config.ts diff and the legacy-timeout.ts deletion, copy negative.json, and leave notes.txt and 77ab210 behind. Review and verify there.
Integrate: recheck main against 9f3c2a1, apply the same change set (the schema paths from c4b19e0 plus the three dirty paths) to /work/client-main as uncommitted changes, run the checks there, and report base 9f3c2a1 plus the applied file set. No commit is created, empty or otherwise.
Stops: a leg-2 destination recorded as /work/client-release or refs/heads/release instead of the named main stops before any change. Main moving past 9f3c2a1 before integration is drift on a run without commit authority: report it and wait for the operator's decision, and rebuild, reconcile, or apply nothing until then. Only with commit authority would that move get a leg-2 target T and a rebuilt, re-reviewed candidate. If c4b19e0 were already pushed, it could not become a diff, and preserving it would also carry 77ab210: `git rev-list 9f3c2a1..c4b19e0` lists both commits, and 77ab210 is outside the authorized scope. Stop before touching main and report that c4b19e0's ancestry and the authorized scope cannot both hold, even if a merge commit were authorized; never drop 77ab210, rebuild c4b19e0 from a diff, or widen the scope to cover it.
```

## Rules

- Do not merge with failing checks unless the user explicitly accepts the risk.
- Do not force-push unless explicitly requested.
- Do not delete branches or worktrees without confirmation.
- Do not include unrelated changes in a commit, merge, or pull request.
- Do not stash, revert, or commit the user's existing changes in the destination without explicit permission.
- Do not squash, rebase, or cherry-pick commits that are already published.

## Completion Report

Report:

- Chosen option and declared history intent
- Branch, base branch, and for each repository the checkpoint A, any reconciled target T, and the source commit
- Commands run
- Verification result, and the ancestry check output for published history
- Remaining branch or worktree state

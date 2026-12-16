# Start here — design system takeover

Status: verified technical handover candidate; see STATUS.md for evidence and remaining release gates.

## First session
1. Read [AGENTS.md](../../AGENTS.md), [HANDOFF.md](../HANDOFF.md), [GOAL-7](../GOAL-7-quality-ux-production.md), [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md).
2. Read [LESSONS.md](../LESSONS.md), [ERRORS-LOG.md](../ERRORS-LOG.md), [RULES.md](../RULES.md), [BUILD-RULES.md](../BUILD-RULES.md), [preflight.md](../preflight.md).
3. Check the current commit, package.json and CI; install dependencies and run documented checks. Record failures without weakening tests.
4. Use [ROADMAP.md](ROADMAP.md) and [STATUS.md](STATUS.md) to resume the first available task. Missing corporate access is a blocker for that task only.

## Architecture
Figma Foundations → DTCG tokens → generated CSS and Flutter JSON. Components are specified in Figma and repository contracts; React and Vue share CSS. Read [README.md](../../README.md), [HOW-IT-WORKS.md](../HOW-IT-WORKS.md), [design.md](../../design.md), [api.md](../api.md), [rules.json](../rules.json), [patterns.md](../patterns.md). Existing production libraries remain authoritative for current products until cutover is approved.

## Independent copy
Use an approved destination owned by your organization. Copy the permitted Git branches, tags and history; verify the selected handover branch and commit. Import issues, reviews and external artifacts separately when required. Do not require the original owner's credentials or push corporate-only work into a public source. The recipient authorizes their own GitHub, Codex and organizational integrations.

For a fresh, empty approved private GitHub repository (after history/license/security review), copy all ordinary branches and tags from the public reference with `git clone --bare <source-url> ds.git`, then `git -C ds.git push <empty-private-destination-url> 'refs/heads/*:refs/heads/*' 'refs/tags/*:refs/tags/*'`. If Git LFS is used, transfer and verify those objects as well. Compare heads/tags with the source and fresh-clone the destination. Do not use force push or overwrite a populated destination. Select `handover/codex-ready-20261215` in Codex, or an independently verified successor. Use current project CI/package versions for the environment (Node 22, Python 3, npm ci).

## Rapid prototyping
See [AI-PLAYBOOK.md](AI-PLAYBOOK.md) for model-neutral workflows and [PROTOTYPE-KIT.md](PROTOTYPE-KIT.md) for the pinned tracked-source context exporter. Existing Claude artifact integration is described in [claude-ds.md](../claude-ds.md). Do not confuse a portable repo with a verified full export of live external artifacts.

## Start prompt
Read AGENTS.md and docs/handover/START-HERE.md. Verify the checked-out state, then continue the roadmap in order. Work autonomously on unblocked items, retain evidence, and update STATUS.md. Do not claim production readiness until all applicable gates pass.

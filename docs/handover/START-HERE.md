# Start here — design system takeover

Status: handover preparation, not a released or accepted production version.

## First session
1. Read [AGENTS.md](../../AGENTS.md), [HANDOFF.md](../HANDOFF.md), [GOAL-7](../GOAL-7-quality-ux-production.md), [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md).
2. Read [LESSONS.md](../LESSONS.md), [ERRORS-LOG.md](../ERRORS-LOG.md), [RULES.md](../RULES.md), [BUILD-RULES.md](../BUILD-RULES.md), [preflight.md](../preflight.md).
3. Check the current commit, package.json and CI; install dependencies and run documented checks. Record failures without weakening tests.
4. Use [ROADMAP.md](ROADMAP.md) and [STATUS.md](STATUS.md) to resume the first available task. Missing corporate access is a blocker for that task only.

## Architecture
Figma Foundations → DTCG tokens → generated CSS and Flutter JSON. Components are specified in Figma and repository contracts; React and Vue share CSS. Read [README.md](../../README.md), [HOW-IT-WORKS.md](../HOW-IT-WORKS.md), [design.md](../../design.md), [api.md](../api.md), [rules.json](../rules.json), [patterns.md](../patterns.md). Existing production libraries remain authoritative for current products until cutover is approved.

## Independent copy
Use an approved destination owned by your organization. Copy the permitted Git branches, tags and history; verify the selected handover branch and commit. Import issues, reviews and external artifacts separately when required. Do not require the original owner's credentials or push corporate-only work into a public source. The recipient authorizes their own GitHub, Codex and organizational integrations.

## Rapid prototyping
See [AI-PLAYBOOK.md](AI-PLAYBOOK.md) for model-neutral workflows and [PROTOTYPE-KIT.md](PROTOTYPE-KIT.md) for the pinned tracked-source context exporter. Existing Claude artifact integration is described in [claude-ds.md](../claude-ds.md). Do not confuse a portable repo with a verified full export of live external artifacts.

## Start prompt
Read AGENTS.md and docs/handover/START-HERE.md. Verify the checked-out state, then continue the roadmap in order. Work autonomously on unblocked items, retain evidence, and update STATUS.md. Do not claim production readiness until all applicable gates pass.

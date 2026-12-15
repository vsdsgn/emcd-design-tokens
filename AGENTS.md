# Design system — agent entry point

Start at [handover guide](docs/handover/START-HERE.md). Work from the current checked-out commit, not from old chat context.

## Required reading
Read docs/HANDOFF.md, docs/OPEN-QUESTIONS.md, docs/HOW-IT-WORKS.md, docs/LESSONS.md, docs/RULES.md, docs/BUILD-RULES.md and docs/preflight.md. Search docs/ERRORS-LOG.md for relevant IDs; retain original records. Read design.md, llms.txt and the component contracts relevant to your task. Existing CLAUDE.md is a legacy adapter; use shared rules regardless of agent. Named historical approvers, personal infrastructure and budgets are historical, not current authority. Confirm organizational roles before privileged actions.

## Working agreement
- Continue existing architecture; do not rewrite or invent production APIs.
- Verify git state, baseline and concurrent writers; use an isolated branch. Never overwrite dirty work, force push, merge or publish without appropriate authorization.
- Preserve error and lesson IDs. Record a discovered defect before continuing; derive a root-cause lesson and regression check wherever possible.
- Pilot one or two examples, test, review, fix, retest, then scale.
- Figma Foundations defines token values; component specs and contracts define intended UI; repository defines implementations and tests. Resolve disagreement explicitly. Keep legacy compatibility until approved migration.
- Use semantic tokens and approved components, not raw values. Respect brand, theme, platform, viewport, style, surface, accessibility, motion and direction.
- Generated files must be rebuilt from canonical sources. Do not hand-edit generated outputs to bypass checks.
- Never put secrets, private resource links, unpublished corporate content or user data into a public repository. Use approved organizational resources and synthetic fixtures. Do not reuse personal credentials.
- Report actual commands, exit codes, commit, evidence and unresolved gates; unavailable checks are not passes.

## Verification
Inspect package.json and CI first. Standard checks: npm ci; npm run all; npm run contracts:check; npm run test:code; npm run parity; npm run a11y; npm run test:browsers; npm run test:perf. Install supported browser dependencies when permitted. Separate real device, screen reader, Figma publication, consumer integration and live artifact checks.

## Modes
Concept: explicitly identify deviations and unsupported components.
Production-ready: use only verified implementations and contracts; require passed checks. A prototype is not a production release.

Update the handover status and existing knowledge logs with evidence. Do not claim work continued outside the current execution environment.

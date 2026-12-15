# Model-neutral rapid prototyping

Canonical inputs: AGENTS.md, llms.txt, design.md, docs/ds-manifest.json, docs/rules.json, docs/components/, docs/api.md, docs/patterns.md, tokens/, build/, packages/react/, packages/vue/, packages/styles/, icons/, claude-ds/registry.json and claude-ds/sections/transfer-spec.md. Verify actual exports and status; generated docs may be stale.

Workflow for Codex, Claude, Gemini, Cursor and other capable agents:
1. State product, user intent, target platform, brand, theme, viewport, mode and synthetic fixture.
2. Retrieve relevant contracts and patterns; use semantic tokens and existing components. Select a supported runtime (React or Vue); inspect actual API. Never assume Flutter component parity from token exports.
3. Build runnable interactive preview with loading, empty, error, success and relevant edge states; keyboard and reduced-motion support. No live financial actions or personal data.
4. Validate against rules and contracts; render responsive light/dark and applicable RTL. Run relevant automated checks and inspect screenshots.
5. Deliver code, preview instructions, component/token mapping, deviations, evidence and transfer specification using existing transfer-spec.md.
Concept mode permits documented deviations. Production-ready mode requires supported implementations and evidence; unsupported features downgrade to Concept.

Portable Kit target: versioned manifest and contracts, token CSS/JSON, runtime and type definitions, approved icons/assets, patterns, examples, starter, validator and provenance (commit/hash). Generate from canonical repo; do not duplicate manual sources. Optional vendor adapters and MCP are delivery layers, not source of truth. For text-only models provide selected context; execution and rendering require a capable environment.

Claude continuity: preserve live artifact and artifact-only content using authorized export; inspect docs/claude-ds.md and existing generators, reconcile snapshots, keep adapter until verified. No claim of cross-agent parity without a reproducible benchmark.

# Portable Prototype Kit (initial context exporter)

The repository already contains React/Vue implementations, CSS, token outputs, component contracts, and Claude-specific previews. The initial exporter bundles these tracked sources at an immutable Git commit into a directory with SHA-256 checksums. It is not a full live Claude export, an npm distribution, or proof of product readiness.

## Export
From the repository root in an approved checkout:
```sh
node scripts/export-prototype-kit.mjs ../ds-kit
```
The output directory must not exist. Export ignores dirty files, untracked files, hidden paths and private directories. It uses an explicit allowlist of tracked directories and files; it does not guarantee that their contents are appropriate for external distribution. Review the output before sharing. LFS pointer files fail closed. KIT-MANIFEST.json records source commit, path, byte count and SHA-256. Do not assume the manifest is a security review.

## Use
For code agents use the full checkout and [AGENTS.md](../../AGENTS.md). For limited-context models use the exported design.md, llms.txt, docs/api.md and relevant component contracts. Read packages/README.md for the supported framework API and theme/brand/platform attributes. Existing code imports and prototype fixtures remain the primary runnable examples. The export includes runtime source, not installed dependencies; do not expect offline browser execution from the pack alone.

## Pilot
Use an approved synthetic monitoring flow. Build and test one representative interaction in React or Vue using actual components, not hand-drawn replacements. Provide responsive/reduced-motion/keyboard verification, component map, and transfer specification. Compare with a second agent environment before claiming portability. Existing browser regressions are evidence for specific implementation behavior only, not a verified pilot result.

## Outstanding
Full live Claude artifact export, license and resource inventory, runnable self-contained starter, internal catalog and independent cross-agent benchmark remain separate gates. Use [AI-PLAYBOOK.md](AI-PLAYBOOK.md) and [ROADMAP.md](ROADMAP.md).

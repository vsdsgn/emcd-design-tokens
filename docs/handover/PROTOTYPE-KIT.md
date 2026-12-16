# Portable Prototype Kit (initial context exporter)

The repository already contains React/Vue implementations, CSS, token outputs, component contracts, and Claude-specific previews. The initial exporter bundles these tracked sources at an immutable Git commit into a directory with SHA-256 checksums. It is not a full live Claude export, an npm distribution, or proof of product readiness.

## Export
From the repository root in an approved checkout:
```sh
node scripts/export-prototype-kit.mjs ../ds-kit
```
The output directory must not exist. Export ignores dirty files, untracked files, hidden paths and private directories. It uses an explicit allowlist of tracked directories and files; it does not guarantee that their contents are appropriate for external distribution. Review the output before sharing. LFS pointer files fail closed. KIT-MANIFEST.json records source commit, path, byte count and SHA-256. Do not assume the manifest is a security review.

## Use
For code agents use the full checkout and [AGENTS.md](../../AGENTS.md). For limited-context models use the exported design.md, llms.txt, docs/api.md and relevant component contracts. Read packages/README.md for the supported framework API and theme/brand/platform attributes. Existing code imports and prototype fixtures remain the primary runnable examples. The export includes runtime source and a locked dependency manifest, not installed dependencies. The existing synthetic Q6 React fixture can be run from the exported pack after installing dependencies.

## Runnable reference fixture
From the exported directory, execute in an approved environment:
```sh
npm --prefix tests/code ci
python3 -m http.server 8765 --bind 127.0.0.1
```
Open `http://127.0.0.1:8765/tests/q6/?s=monitoring&charts=2&points=100` in the local browser. Other fixture scenarios: `s=b2c`, `s=workers`, `s=withdraw`, `s=mobile`. Optional query parameters: `theme=dark`, `dir=rtl`, `fit=1`. The existing fixture uses synthetic data and React source. Don't expose the local HTTP server to other hosts or use it as production hosting. The root package.json is retained as context; its full build scripts require the full repository.

## Pilot
Use an approved synthetic monitoring flow. Build and test one representative interaction in React or Vue using actual components, not hand-drawn replacements. Provide responsive/reduced-motion/keyboard verification, component map, and transfer specification. Compare with a second agent environment before claiming portability. Existing browser regressions are evidence for specific implementation behavior only, not a verified pilot result.

## Outstanding
Full live Claude artifact export, license and resource inventory, new product-ready starter beyond the existing reference fixture, internal catalog and independent cross-agent benchmark remain separate gates. Use [AI-PLAYBOOK.md](AI-PLAYBOOK.md) and [ROADMAP.md](ROADMAP.md).

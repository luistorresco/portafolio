# Plan: Security advisories — no applicable code in this repo

## Goal
Address the reported `launch-editor` and `esbuild` Deno-module advisories.

## Findings
- This repository (`portfolio-frontend`) contains no `launch-editor` or `esbuild` Deno source.
- `launch-editor` is a transitive dependency of Vite/Astro (node_modules only, not vendored).
- `esbuild` Deno module is not used anywhere in this project.

## Decision
No source changes are required in this repository. The relevant code lives in upstream packages (`vite`, `astro`, `esbuild`).

## Recommended actions (out of scope for this repo)
1. Bump `astro`/`vite` to releases containing patched `launch-editor` (>= 2.14.3 / patched middleware).
2. If Deno + esbuild is used elsewhere, upgrade esbuild to a version with integrity checks in `lib/deno/mod.ts`.

## Validation
- `npm ls launch-editor` to confirm resolved versions.
- Re-run `npm audit`.

## Open questions
- None.

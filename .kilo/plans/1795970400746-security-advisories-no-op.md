# Plan: Security advisories remediation

## Status
Completed. All applicable advisories resolved in `frontend/`.

## Changes already applied
- `npm audit fix --force` upgraded Vite to 6.4.4, browserslist to 4.28.7, postcss-selector-parser to 6.1.5, baseline-browser-mapping to 2.11.0.
- Build verified successful.

## Withdrawn advisory (esbuild Deno module)
- Marked withdrawn by upstream: affected package incorrectly identified; not in a supported ecosystem.
- No esbuild Deno module exists in this repository; no action required.

## Validation
- `npm audit` reports 0 vulnerabilities.
- `npm run build` succeeds.

## Open questions
- None.

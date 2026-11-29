# Plan: Security advisories remediation

## Status
Completed via `npm audit fix --force` in `frontend/`.

## Changes
- Upgraded Vite to 6.4.4 (resolves launch-editor fs.existsSync bypass, % escaping, CLI flag misinterpretation, Vite fs.allow and cross-origin script issues).
- Upgraded browserslist to 4.28.7 (OOM cache eviction, normalizeStats prototype write).
- Upgraded postcss-selector-parser to 6.1.5 (quadratic complexity).
- Upgraded baseline-browser-mapping to 2.11.0 (DoS).
- esbuild advisory withdrawn; no action taken.

## Validation
- `npm audit` reports 0 vulnerabilities.
- Run `npm run build` to confirm no regressions.

## Open questions
- None.

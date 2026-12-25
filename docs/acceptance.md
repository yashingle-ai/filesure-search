# Acceptance and verification

The PDF's 112 proposed cases are the implementation baseline, not FileSure's private evaluation list. Keep original source documents and data unchanged.

## Final local verification — 25 December 2026

Environment: Windows, Node 24.22.1, Chrome 159.0.8154.108; uncommitted local workspace.

| Check                            | Result                                                                                                                                             |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clean `npm ci` from the lockfile | Passed; npm audit reported 0 vulnerabilities.                                                                                                      |
| `npm test`                       | 169 tests passed in 4 files.                                                                                                                       |
| `npm run lint`                   | Passed with ESLint 10.                                                                                                                             |
| TypeScript and production build  | Passed through `npm run build`.                                                                                                                    |
| `npm run format:check`           | Passed.                                                                                                                                            |
| `npm run test:e2e`               | 25 production-browser tests passed.                                                                                                                |
| Automated accessibility          | No detected violations in the four scanned states.                                                                                                 |
| Visual inspection                | Reviewed 320, 390, 900 and 1280 px layouts; rechecked the corrected 900 px width.                                                                  |
| Dataset integrity                | Original, public and built copies are byte-identical; original SHA-256 remains `fad7d590ec092e0fd3c67a2cd499b39f7e7a84906cfc5357fde6277b1a572e09`. |

These results do not claim production hosting, physical-device or screen-reader verification. Browser screenshots are generated under ignored `test-results/` directories.

## Phase 1

Implemented automated coverage: data loading and retry (104, 105), optional/required cells (106), supplied-file counts (107, 108), and shared request caching (the data-layer portion of 109).

Additional fixtures alter copies of actual CSV rows in memory only: BOM/CRLF, blank lines, header whitespace/order, missing/extra/duplicate headers, malformed quoting/row width, quoted commas/quotes/newlines, impossible calendar dates and leap day, negative/fractional/exponent/unsafe capital, incomplete CINs, case-insensitive duplicate CINs, network/HTTP failure, and HTTP 200 containing HTML.

**057 correction:** `Bluepeak Infra` with Active returns CINs `U26441RJ1988PLC100137` and `U20298TN2003PTC150690`. The third Infra record, `U86225WB2009PTC173706`, is Amalgamated. Phase 1 verifies this data fact; the search-level assertion follows in Phase 2.

## Coverage mapping

| PDF IDs          | Evidence                                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 001–023, 025–026 | `src/search/search.test.ts`: actual-data result counts, CINs, scores and rank order.                                                                                      |
| 024, 027         | `src/App.test.tsx`: former-name explanation and omission of blank aliases.                                                                                                |
| 028–036          | Search tests: literal/approximate CINs, all single-edit operations, normalization and exact identity precedence, including a similar-CIN fixture.                         |
| 037–052          | Search tests: near-twins, legal forms, per-CIN identity, stable ties, spacing/case/abbreviation normalization.                                                            |
| 053–061          | Search tests plus browser filter tests; 057 is explicitly corrected.                                                                                                      |
| 062–064          | Component/browser tests: filter changes, query clear, Clear filters and Reset all.                                                                                        |
| 065–084          | Search tests: exact-versus-approximate scoring, rejection, browse mode and invalid/long/Unicode input.                                                                    |
| 085–087          | Component/browser tests: safe HTML text, newest-input behaviour and newline paste.                                                                                        |
| 088–090          | Component/browser tests: labelled controls, counts and distinct recovery states.                                                                                          |
| 091–094          | Browser layout assertions and reviewed screenshots at 320, 390, 900 and 1280 px; longest supplied name, full CIN visibility, touch sizes and aligned desktop dates.       |
| 095–098          | Component/browser tests: missing aliases, four distinct status styles, INR grouping and date rendering in Kolkata, Los Angeles and Auckland time zones.                   |
| 099              | Browser test: actual Tab/Enter navigation through search, clear, filters, copy and pagination.                                                                            |
| 100–103          | Component/browser tests: full counts, 60-page traversal with 600 unique CINs, page reset and focus restoration.                                                           |
| 104–109          | Loader/component/browser tests: slow load, failed request/retry, schema/cell validation, all 600 records preserved, 20 mobile-width searches without another CSV request. |
| 110–112          | Local production preview checks pass for CSV contents and refresh. Public deployment, signed-out public URL and deployed CSV checks remain pending.                       |

Additional automated accessibility scans use axe WCAG 2 A/AA and WCAG 2.1 AA tags across loaded, former-name, empty and invalid states. No violations were detected in the first complete browser run. Real screen-reader and physical-phone/Safari checks remain manual release work.

Extra search/UI cases: distinct token assignment, no current/former cross-field borrowing, exact CIN hidden by filters, all one-edit CIN operations, 120/121 code-point boundaries, Unicode compatibility normalization, punctuation mixed with digits, incomplete legal suffix, clipboard failure, and safe literal highlights.

Do not mark browser or production cases passed based only on unit tests. Record actual failed IDs, browser/viewport and corrected behaviour during verification.

## Decisions and actual corrections

- CSV and source assignment files remain unchanged. Test fault fixtures alter copies of supplied records only in memory; no fixture companies are included in the runtime directory.
- Length validation counts Unicode code points, not JavaScript UTF-16 units. The raw overlong text remains editable.
- Mixed punctuation in CIN candidates is rejected; spaces and hyphens are permitted. Name punctuation normalizes to word separators.
- Empty-state recovery checks whether the query matches without filters before blaming filters.
- Phase 1 initially exposed a test-harness mistake: Vitest spread an array fixture into arguments. Wrapping each header array in an object fixed the fixture; TypeScript and the test run both caught it.
- Visual review exposed Tailwind's built-in `container` class narrowing the 900 px layout. Renaming the application class to `page-container` removed the conflict; browser assertions now check the required width.
- npm 10 crashed in peer-dependency resolution during the first install. Temporary npm 12 resolved the graph. System Node/npm were not replaced.
- One initial browser worker stalled during cleanup after all four phase-one checks passed. A clean repeat completed successfully. Later browser runs use a bounded global timeout and two workers.

## Release checklist

- [ ] Public GitHub repository contains all source, lockfile, tests, README and required chat exports.
- [ ] Production host uses Node 24, `npm ci`, `npm run build` and `dist`.
- [ ] Production URL opens signed out (111).
- [ ] Deployed CSV is the unchanged 600-record source (110).
- [ ] Refresh on the public root works (112).
- [ ] Physical phone and Safari smoke checks completed.
- [ ] README includes live and public repository links.
- [ ] All unedited AI conversations are accessible; no invented or reconstructed transcript.
- [ ] Applicant video includes screen, face, voice, design decision, code and an evidenced AI correction; duration at most 10 minutes.
- [ ] Submission completed by 26 December 2026, 11:59 pm IST, and confirmation retained.

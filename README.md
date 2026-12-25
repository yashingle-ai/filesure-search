# FileSure company search

A public, browser-side company directory built against the supplied 600 fictional records. React, TypeScript, Vite, Tailwind CSS and Papa Parse. No server, database, API keys or runtime AI requests.

## Local development

Use Node.js 24.x (see `.nvmrc`). On Windows PowerShell, use `npm.cmd` if execution policy blocks `npm.ps1`.

```text
npm ci
npm run dev
npm test
npm run lint
npm run build
npm run preview
```

Run `npm run build` before `npm run test:e2e`; the browser suite uses the production preview. Install its Chromium browser once with `npx playwright install chromium`. To use an existing Chrome installation on Windows instead:

```powershell
$env:PLAYWRIGHT_CHANNEL = 'chrome'
npm.cmd run test:e2e
```

`npm run format` formats source/configuration; `npm run format:check` verifies formatting. The first install encountered an npm 10 resolver crash. A temporary npm 12.2.3 installation resolved dependencies without changing global tools; the committed lockfile records the resolved graph. If the same resolver error appears on a fresh install, use Node 24 and `npx --yes npm@12.2.3 ci`.

The original `companies.csv`, assignment PDF and project note are preserved at the repository root. `public/companies.csv` is an exact byte-for-byte copy used by the app. Regression tests compare both copies and the original file checksum. Never merge records by company name: the full CIN is the identity.

## Data contract

Load the same-origin CSV once per successful application load. Concurrent callers share the request. A failed request or parse is not cached, so Retry can recover. Validate all seven unique headers, required cells, row widths, quoting, full CINs, duplicate normalized CINs, real calendar dates and non-negative safe integer capital. Blank `old_name` becomes null. Preserve original display names and derive sorted filter choices from the full data.

Validation errors report logical CSV record numbers (header = 1, skipped blank records excluded), not physical lines inside quoted multiline values. The UI presents a recovery action; the console receives the detailed diagnostic.

Dataset baseline: 600 CINs, 424 unique current names, 90 former names, 10 states, 4 statuses. Names are intentionally duplicated and must not be discarded.

## Acceptance correction

PDF test **057** is incorrect: `Bluepeak Infra` + `Active` must return **two**, not three. `U86225WB2009PTC173706` is Amalgamated. The original CSV and PDF remain unchanged. Tests document the corrected expectation.

## Deployment and submission

Target: Vercel static hosting from a public GitHub repository. Set Node to 24.x, install with `npm ci`, build with `npm run build`, and publish `dist`. No environment variables are needed. For GitHub Pages under a repository subpath, configure Vite's `base`; dataset loading already respects `import.meta.env.BASE_URL`.

Before submission, check production access signed out, root refresh, and `/companies.csv` returning the complete CSV. Confirm the README's final live and source links. Include all unedited AI conversations (this conversation too), and a video at most 10 minutes with screen, face and voice, a design decision, a code walkthrough and a genuine AI mistake with its correction. Do not invent prior chat evidence.

Deadline in the assignment: 26 December 2026, 11:59 pm IST. Deployment and submission are pending; no public URL exists yet.

## Search behaviour

Names are Unicode NFKC-normalized, lowercased and split on punctuation/whitespace. Whole-token `pvt` and `ltd` expand to `private` and `limited`. Trailing legal suffixes are separated while `India` remains meaningful. Display text stays unchanged.

Score current and former names independently. Exact current names score 100; exact former names score 99. Otherwise:

```text
score = 80 * averageWordSimilarity + order + coverage + legalSuffix - formerPenalty
```

An exact word scores 1; a prefix scores 0.9. Accepted typos score `1 - distance / max(word lengths)`, using optimal string alignment distance so adjacent swaps cost one. Query words of 1–3 characters allow no edits, 4–7 allow one, and 8+ allow two. Every distinct query word must match a different word in the same field. Evaluate valid assignments including the order bonus, rather than matching greedily.

Order contributes 10 for consecutive positions, 5 for increasing positions with gaps, or 0 otherwise. Full core coverage adds 5, matching legal suffix adds 3, and former names subtract 1. Legal-only fallback scores 60; unfinished full-name prefixes and compact-spacing fallbacks score 70, each minus the former penalty. Fallbacks apply only after normal pairing fails.

Exact CIN lookup takes global precedence and returns only that company if it passes the filters. Fragments use literal prefix (95) or substring (90) matching. Non-exact 20–22 character CIN candidates permit one edit (85); all near-complete non-exact results carry a verification warning. Short CIN fragments are never fuzzy-matched. A lone `U` stays on the name path.

Retain the strongest field per CIN. Sort by unrounded relevance, registered name, state and CIN using an `en-IN` collator. All selected filters must match. Browse mode uses the same alphabetical tie keys. Paginate only after counting and sorting, ten records at a time. Active status, age and capital do not influence relevance.

## Structure

- `src/data/`: parsing, validation, shared loading and retry state.
- `src/search/`: normalization, distance, field scoring, CIN lookup, filtering and ranking; pure functions independent of React.
- `src/components/`: labelled controls, safe literal highlights, company details, feedback and pagination.
- `src/App.tsx`: input/filter/page state and memoized search results.
- `src/**/*.test.*`: data, ranking and UI regression tests using the actual CSV.
- `e2e/`: production-browser interaction, layout, accessibility and reliability checks.
- `.github/workflows/ci.yml`: clean install, unit tests, lint, build and browser checks on Node 24.

## Scope and limits

This is a fictional sample directory, not an MCA verification service. Digit-containing queries route to CIN matching because the supplied names contain no digits. LLP identifiers, transliteration and numeric company names need a future contract change. The 120-character limit counts Unicode code points after trimming and before NFKC normalization; punctuation-only input is invalid. CIN input accepts ASCII letters/digits after compatibility normalization, removing spaces/hyphens; other symbols are rejected.

The dataset loads once per page session. Reload the page after deploying a changed dataset. All 600 records are public static assets. Clipboard access depends on the browser; failure leaves selectable CIN text and a recovery message. Automated accessibility checks supplement keyboard and visual inspection; they do not establish complete WCAG conformance. Mobile viewport tests run in desktop Chrome and do not replace testing on a physical phone or Safari.

## Implementation progress

- Phase 1 complete: setup, CSV validation, load/error/retry UI; 53 unit/component tests and 4 browser checks at its gate.
- Phase 2 complete: pure search and filters; 150 cumulative unit/component tests at its gate.
- Phase 3 implemented: responsive interface, accessibility, copy/highlighting, recovery and pagination. Final verification is recorded in `docs/acceptance.md`.
- Final local checks passed: 169 unit/component tests, 25 production-browser tests, lint, TypeScript/build, formatting and a clean lockfile install. Dataset integrity checks pass.
- Pending external work: public GitHub push, hosting deployment, signed-out production checks, full chat export and applicant video/submission.

See `docs/acceptance.md` for acceptance coverage and outstanding release checks.

# ORBIT

ORBIT is a static-first daily calculus and math-puzzle platform built with React, strict TypeScript, and Vite. It is designed around one differentiator: answer keys and worked steps are checked before the static build can ship.

## Quick start

Requires Node.js 24 or newer (also used by CI and the GitHub Pages deploy workflow).

```sh
npm ci
npm run dev
```

Open the Vite URL and use the app without an account. Progress is stored in IndexedDB, with a localStorage fallback. The app includes a keyboard-friendly math input, hints, solution steps, calculator routes, an archive, review queue, technique map, share tools, and a local problem-submission verifier.

## Commands

```sh
npm run lint
npm run typecheck
npm run test:coverage
npm run verify:content
npm run build
npm run budget
npm run test:e2e
npm run lighthouse
```

`npm run build` runs the content verifier first, then Vite, then creates static SEO pages. Playwright E2E runs against the production preview, so run `npm run build` first. If Chromium is not installed, run `npx playwright install chromium`; on a fresh Linux host also install its OS libraries with `npx playwright install --with-deps chromium`. The Lighthouse wrapper discovers Playwright's installed Chrome automatically.

## Deployment

- **Vercel / custom root domain:** build with `SITE_URL=https://your-domain.example BASE_PATH=/ npm run build`.
- **GitHub Pages project site:** build with `SITE_URL=https://username.github.io BASE_PATH=/repository-name/ npm run build`. The build emits a `404.html` client-route fallback; problem and technique routes are real generated static pages. The router and share links preserve the configured project prefix.
- **Vercel:** `vercel.json` rewrites client-only routes to the app shell while leaving generated problem and technique pages static.
- The service worker is intentionally small and hand-written. The first visit needs a network; after assets are cached, today's set, calculators, and reproducible archive content work offline.

## Verification contract

`npm run verify:content` checks all 318 library problems and every attached solution-step claim. Calculus answers are tested by numerical differentiation at deterministic pseudo-random real inputs; limit, truth-table, and engineering problems use topic-specific verification. Runtime answer checking accepts equivalent expression forms numerically. This is a finite numerical verifier, not a formal proof system. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the grammar, sampling model, offline model, and known limitations.

## Content and feature honesty

The library contains 300 original template records (50 per topic) plus 18 method-specific calculus exercises. Since 5 December 2026 the full daily edition has 18 problems, one per topic and difficulty. The original three core challenges still determine the streak; the historical archive before that date retains its original sets. Endless play derives parameterized variants and verifies them before display. Calculators intentionally reject unsupported integrals instead of guessing. Head-to-head is a shareable puzzle link, not synchronized multiplayer. Submission auto-check runs locally and exports a review packet; this static repository has no moderation backend. The one-page comparison is in [`docs/COMPARISON.md`](docs/COMPARISON.md) and at `/compare`.

## Measured checks

Historical baseline measurements before the expanded daily edition (new results are tracked in GitHub Actions):

- **`npm run check`: passed.** ESLint, TypeScript, all content checks, production build, and bundle budget passed. Content: 300 problems / 900 solution steps verified across six topics.
- **Vitest: 30/30 passed.** CAS + verifier coverage: 96.23% statements, 91.80% branches, 100% functions, 97.77% lines. Per-file branch coverage is 91.92% for the CAS and 91.46% for the answer verifier (the configured gate is 90%).
- **Playwright: 3/3 passed** against the production preview at both `/` and a built `/orbit/` project prefix.
- **Home cold-start bundle:** 87,987 bytes initial JavaScript gzip against the 120,000-byte budget; 6,088 bytes CSS gzip.
- **Lighthouse mobile, two runs:** performance 100/100, accessibility 100/100, best practices 100/100, SEO 100/100 on both. LCP was 696 ms and 619 ms (≤1,500 ms gate); FCP 696 ms and 619 ms, TBT 2 ms and 15 ms, CLS 0 on both. Raw reports are generated into `lighthouse-report/` and kept out of source control.
- **Dependency audit:** `npm audit --omit=dev` reports 0 production vulnerabilities. The full development-tool audit still reports 4 moderate findings in Lighthouse CI's transitive tooling; no high or critical findings remain.

Lighthouse 13 also reports an experimental “agentic browsing” category (50/100 for the current build); it is not one of the four project score gates above and is still marked under development by Lighthouse.

## Visual Math Lab

The `/lab/` route includes a real-valued expression plot and numerical tangent, analytic signed integrals with midpoint rectangle sums for three smooth preset functions, Maclaurin polynomials for sine/cosine/exponential, and a rotatable orthographic 3D wireframe of three preset surfaces. It is local-first and lazy-loaded. Sampling is not a formal continuity or differentiability proof; the surface uses SVG wireframes rather than a WebGL renderer.

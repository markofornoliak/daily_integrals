# ORBIT architecture

## Product boundary

ORBIT is a static-first, no-login daily calculus and math-puzzle app. The browser owns the profile; there is no application server, account service, or network-dependent answer check. The six seed topics are integrals, derivatives, limits, differential equations, logic, and engineering. A UTC date deterministically selects an easy, medium, and hard puzzle, so the same set is reproducible offline.

## Request and rendering flow

- **React + TypeScript + Vite.** Routes are a small History API router with a `BASE_PATH`-aware URL layer for GitHub Pages project sites. The home page is statically rendered into `dist/index.html` with the stylesheet inlined; a tiny bootstrap observes LCP and defers React startup until the page's largest paint has settled. Static links work before hydration, and the app hydrates the home markup only when its generated UTC day is current. Other routes are `React.lazy` chunks, and KaTeX is split into a separate chunk imported only by math routes.
- **Math rendering.** Expressions are parsed into a small AST; `MathView` converts the AST to KaTeX HTML + MathML and supplies an accessible label. A custom keyboard inserts math tokens at the cursor.
- **Compute isolation.** `src/workers/cas.worker.ts` receives typed requests for answer checks, calculators, submissions, and generated puzzles. `workerClient` falls back to the same pure functions where workers are unavailable.
- **Local-first profile.** IndexedDB stores attempts, per-topic Elo-style ratings, daily completion, streak/freeze state, spaced-review intervals, per-technique accuracy, and theme. If IndexedDB is blocked, a localStorage fallback is attempted. JSON export/import is supported.
- **Offline.** The handwritten service worker caches the app shell and successfully requested same-origin assets. Today's set is selected from the bundled problem bank; archive dates are reproducible from the same bank. A first visit still needs a network connection to download the app.

## The small CAS

`src/cas/ast.ts` contains the tokenizer, implicit multiplication, Pratt-style parser, evaluator, simplifier, and expression/LaTeX printer. Its real-variable grammar supports numbers, `x`, `pi`, `e`, arithmetic and powers, plus `sin`, `cos`, `tan`, `exp`, `ln`/`log`, `sqrt`, `abs`, and `atan`. `src/cas/cas.ts` implements symbolic derivatives, a bounded set of antiderivatives, and a small distributive expander. Unsupported integration forms return an explicit error rather than a guessed result. `src/cas/logic.ts` has a separate propositional parser and exhaustive truth-table evaluator.

This is deliberately not a general CAS. Numeric sampling is not a formal proof and is not cryptographically sound; expressions with singularities or very narrow exceptional behavior can evade a finite test. The app describes limits as estimates. The verifier uses deterministic pseudo-random points for reproducible builds, skips samples where either expression is outside the real domain, and requires a minimum number of valid comparisons.

## Verification and content pipeline

Each seeded `Problem` has an expected result, three hints, three solution steps, and a verification claim attached to every step. `scripts/verify-content.ts` runs before Vite build and exits non-zero if:

1. a problem answer fails its topic's verifier;
2. any step claim fails;
3. a topic/difficulty population or the 300-problem minimum is missing.

- Derivative answers: the engine numerically differentiates the source at deterministic random points and compares that to the proposed expression.
- Indefinite integrals and `y' = f(x)`: it numerically differentiates the proposed primitive and compares it to `f(x)`. Additive constants disappear under differentiation, so `+ C`, any constant offset, or a particular primitive are accepted.
- Limits: two-sided samples approaching the point are compared with the claimed value.
- Logic: all truth assignments are enumerated.
- Engineering: unit-stripped arithmetic expressions are evaluated and compared.

The build-time verifier validates the shipped key, not every conceivable user string. At runtime, equivalent derivative forms are accepted by numeric differentiation; equivalent primitives by numeric differentiation of the submitted answer. The fixed-seed validator uses 24 valid comparisons where the domain allows it and requires at least 14 samples.

The content file provides 300 seeded problems (50 per topic, with 17 easy, 17 medium, and 16 hard per topic) and `generateParametricProblem` builds seed-parameterized variants for endless play. Generated variants are re-verified inside the worker before return. Problem templates are programmatically authored; they are not individually human-reviewed.

## Static SEO

After Vite emits the app, `scripts/prerender.ts` creates one HTML directory per seeded problem and technique, includes visible no-JS fallback content, canonical URLs, `Quiz`/`LearningResource` JSON-LD, SVG Open Graph images, `robots.txt`, a sitemap, and a GitHub Pages `404.html` route shell. The repository's `vercel.json` rewrites client-only routes to the shell without overriding generated problem and technique documents. Set `SITE_URL` to the real deployment origin. Set `BASE_PATH=/repository/` for GitHub Pages project sites; use `/` for a domain root or Vercel.

## Learning and game state

- A wrong answer is classified heuristically (sign, chain-rule factor, product-rule omission, or a generic algebra check) and enters a local review schedule.
- Successful reviews schedule approximately 1 day, 3 days, then an ease-adjusted interval. The schedule is transparent and has no paywall.
- Topic ratings use the Elo expected-score equation with a small K factor; challenge selection maps rating bands to easy, medium, or hard.
- A streak advances only when all three current UTC daily puzzles are correct. One missed day can consume a freeze token; archive mode never updates the streak. The initial profile begins with two tokens; a seven-day streak can earn one (capped at three).
- Head-to-head is a shareable same-question link, not a live synchronized match. Share text and a locally rendered PNG contain no answer.

## Deployment and quality gates

`npm run build` verifies content, builds the static app, and prerenders SEO pages. `BASE_PATH` and `SITE_URL` are build-time environment variables. `npm run budget` measures gzip size of the home route's real cold-start JavaScript: the deferred mount chunk and its static dependencies, plus the small HTML entry script, but not page chunks that load only after navigation. The 120 KB JavaScript budget is separate from the reported CSS size. CI runs ESLint, strict TypeScript, Vitest coverage thresholds for `src/cas/**` and `src/lib/verifier.ts`, content validation, production build, the bundle budget, Playwright smoke tests, and Lighthouse assertions. The home page is statically rendered at build time with its critical CSS inlined; a small entry script defers React hydration until after the first paint. Lighthouse scores are measurements; they must not be inferred from configuration. The README records the actual local run when available.

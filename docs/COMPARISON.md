# ORBIT vs the supplied dailyintegral.com baseline

| Feature | Baseline in the request | ORBIT build | Honest gap |
|---|---|---|---|
| Daily topics | Integral, derivative, differential, limit, logic, engineering, LilyPath | 18 UTC-reset puzzles across six topics, three core streak challenges | No LilyPath; six topics |
| Archive | Date archive | Offline-ready reproducible sets and local heatmap | Generated from seed content, not an editorial historical calendar |
| Streaks | Streaks | Local streak, freeze tokens, archive does not count | No account sync or server recovery |
| Calculators | Symbolic calculators | Free local derivative, selected integral, numeric limit, simplify, expand | Bounded CAS; not a full symbolic system |
| Equivalence | Symbolic calculators | Numeric derivative / primitive checks at seeded random real points | Strong finite sampling, not formal proof |
| Worked solutions | Daily puzzles | Three build-verified steps per problem | Seed templates are not individually human-authored |
| Hints / diagnosis | Not stated in baseline | Three-step hint ladder and heuristic diagnosis | Diagnosis cannot infer every misconception |
| Adaptivity / review | Streaks and user features | Topic Elo-style ratings, local review queue, technique mastery | No cross-device data |
| Modes | Daily, endless, timed, head-to-head | Daily, endless, five-minute sprint, shareable same-puzzle link | No live match sync or leaderboard |
| Offline / account | Subscriptions | No account wall; IndexedDB; service-worker shell | No subscriptions, server accounts, or cloud sync |
| Sharing | Streaks | Spoiler-free text grid and generated PNG | Scores are not server verified |
| Submissions | User-submitted problems | Local auto-verifier and downloadable JSON packet | No shared moderation queue or connected human review |
| SEO | Landing pages | 300 problem pages, technique pages, JSON-LD, sitemap, OG SVG | Indexing / traffic are not guaranteed |
| Library | Daily/archive problems | 300 original seed records and 18 new method-specific exercises plus parameterized families | Less editorial depth; no LilyPath |
| Performance | Not stated | Code-split Vite app, worker checks, Lighthouse CI gate | Only actual Lighthouse runs count; see README |

**Scope note:** the comparison column for dailyintegral.com is the feature list supplied in the project brief; it is not an independent audit of the live site.

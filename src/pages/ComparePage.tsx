import { Icon } from '../components/Icons'
import { Link } from '../lib/navigation'

const rows: [string, string, string, string][] = [
  ['Daily experience', 'Daily integral, derivative, differential, limit, logic, engineering, and LilyPath puzzles', 'Three UTC-reset puzzles: easy / medium / hard; no hidden navigation', 'ORBIT has a smaller, explicit 3-puzzle daily set; LilyPath is not implemented.'],
  ['Archive', 'Date archive', 'Offline-ready date calendar with reproducible past sets and local heatmap', 'ORBIT’s archive is generated from seeded content rather than an editorial historical calendar.'],
  ['Streaks', 'Streaks', 'Local streak, up to three earned/starting freeze tokens; archive never counts', 'No account sync or server-side recovery.'],
  ['Calculators', 'Symbolic calculators', 'Free local derivative, selected integral, numeric limit, simplify, expand; verified steps', 'ORBIT’s lightweight CAS has bounded rules; it is not a general-purpose computer algebra system.'],
  ['Answer equivalence', 'Calculators and accepted answers', 'Random-point numeric differentiation / primitive checks; equivalent syntax accepted', 'Numerical sampling is strong regression evidence, not a formal proof; rare adversarial forms can evade sampling.'],
  ['Worked solutions', 'Learning pages / puzzles', 'Three displayed steps; build rejects any failed claim before publish', 'Seed problems are generated from reviewed templates, not individually human-authored.'],
  ['Hints and diagnosis', 'Puzzle guidance', 'Three-level hint ladder; common sign, chain, product, and algebra diagnosis', 'Diagnosis is heuristic and does not infer every misconception.'],
  ['Adaptive learning', 'Streaks and history', 'Per-topic Elo-style rating, missed-problem review queue, tag mastery map', 'All profiles and schedules are local to one browser.'],
  ['Modes', 'Daily, endless, timed, head-to-head', 'Daily, endless, 5-minute sprint, and shareable same-problem challenge links', 'No live duel synchronization, ranking, or cross-device result matching.'],
  ['Offline / account', 'Subscriptions and user features', 'No login wall; IndexedDB-first progress; cached app shell and bundled archive data', 'No subscription, account system, cloud sync, or multi-device restore.'],
  ['Share cards', 'Streaks / sharing', 'Spoiler-free text grid and downloadable PNG card', 'Images are generated in-browser; shared score verification is not server-backed.'],
  ['User submissions', 'User-submitted problems', 'Local numeric auto-check plus downloadable JSON review packet', 'A shared moderation queue and human review service need a backend and are not connected.'],
  ['SEO', 'SEO landing pages', 'Build-generated problem and technique pages, canonical URLs, Quiz/LearningResource JSON-LD, sitemap, OG SVGs', 'Static page generation is implemented; search indexing and traffic are not guaranteed.'],
  ['Problem library', 'Daily puzzle archive', '300 build-time verified problems across 6 topics and 3 difficulty levels; parameterized practice families', 'LilyPath and editorially curated, open-ended content depth remain gaps.'],
  ['Performance claims', 'Not specified in the brief', 'Vite code-splitting, worker verification, static-first delivery, CI Lighthouse budget', 'Actual Lighthouse results are reported in README only after a local run; a target is not a measurement.'],
]

export default function ComparePage() {
  return <div className="shell">
    <div className="page-top"><div className="breadcrumb"><Link to="/">Today</Link><Icon name="chevron" size={12} /><span>Comparison</span></div><h1 className="page-title">ORBIT, against the brief.</h1><p className="page-subtitle">A compact, honest comparison to the baseline in the build request. The dailyintegral.com column reflects that supplied feature list, not an independent current-site audit.</p></div>
    <section className="page-body comparison-card" style={{ padding: 8 }}>
      <div className="table-wrap"><table className="compare-table"><thead><tr><th>Area</th><th>Baseline described</th><th>ORBIT in this build</th><th>Honest gap</th></tr></thead><tbody>{rows.map(([area, baseline, orbit, gap]) => <tr key={area}><td>{area}</td><td>{baseline}</td><td className={gap.startsWith('No ') || gap.startsWith('ORBIT’s') ? 'status-partial' : 'status-good'}>{orbit}</td><td className="status-gap">{gap}</td></tr>)}</tbody></table></div>
      <div className="comparison-note">A green cell means the described local feature exists in the source build—not that it is a formal proof, a production service, or independently audited against a live third-party site.</div>
    </section>
  </div>
}

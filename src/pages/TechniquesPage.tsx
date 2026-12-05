import { problems } from '../data/problems'
import { TOPIC_LABELS, type Topic } from '../data/types'
import { Link, useOrbit } from '../lib/navigation'
import { techniqueMastery } from '../lib/progress'
import { Icon } from '../components/Icons'

const DESCRIPTIONS: Record<string, string> = {
  'power rule': 'Move fluently between powers, coefficients, and their antiderivatives.',
  'chain rule': 'Differentiate a composition by tracking the inside and outside functions.',
  'product rule': 'Handle products without dropping either cross-term.',
  'integration by parts': 'Trade a difficult product integral for a simpler one.',
  'u-substitution': 'Spot an inner function and compensate for its derivative.',
  'truth tables': 'Check a proposition across every possible assignment.',
  'unit analysis': 'Keep quantities and units consistent through an engineering calculation.',
  'factorization': 'Rewrite an expression to expose factors and removable discontinuities.',
  'continuity': 'Use continuity to evaluate limits by direct substitution.',
  'standard trigonometric limit': 'Recognize the core sine-over-angle limit and its scaled variants.',
  'linearity': 'Break sums into smaller, independent calculus steps.',
  'quotient rule': 'Differentiate a ratio carefully—or simplify it first.',
}

const slugify = (tag: string) => tag.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function TechniquesPage() {
  const { state, route } = useOrbit()
  const allTags = [...new Set(problems.flatMap((problem) => problem.tags))].sort((a, b) => a.localeCompare(b))
  const focusedTag = route.kind === 'techniques' ? route.tag : undefined
  const tags = focusedTag ? allTags.filter((tag) => tag.toLowerCase() === focusedTag.toLowerCase()) : allTags
  const heading = focusedTag && tags.length ? tags[0]! : undefined
  const selectedProblems = heading ? problems.filter((problem) => problem.tags.includes(heading)) : []
  const topics = [...new Set(selectedProblems.map((problem) => problem.topic))]

  return <div className="shell">
    <div className="page-top">
      <div className="breadcrumb"><Link to="/">Today</Link><Icon name="chevron" size={12} /><span>Technique map</span>{heading && <><Icon name="chevron" size={12} /><span>{heading}</span></>}</div>
      <div className="page-heading-row" style={{ marginTop: 12 }}><div><span className="eyebrow eyebrow-accent">LEARNING THAT BUILDS</span><h1 className="page-title">{heading ? `${heading}.` : 'Techniques, not just answers.'}</h1><p className="page-subtitle">{heading ? DESCRIPTIONS[heading.toLowerCase()] ?? 'Build fluency by practicing this idea in different forms.' : 'A map of the ideas behind the puzzles. Mastery is estimated from your own correct and incorrect attempts.'}</p></div>{heading && <Link className="button-secondary" to="/techniques">All techniques</Link>}</div>
    </div>
    <div className="page-body">
      {heading ? <>
        <div className="dashboard-row" style={{ marginTop: 0, marginBottom: 22 }}>
          <div className="dashboard-panel"><span className="eyebrow">YOUR MASTERY</span><div className="streak-content"><span className="streak-number">{techniqueMastery(state, heading)}%</span><span className="streak-sub">{state.techniques[heading]?.correct ?? 0} correct of {state.techniques[heading]?.attempts ?? 0} attempts</span></div><div className="mastery-bar"><div className="mastery-fill" style={{ width: `${techniqueMastery(state, heading)}%` }} /></div></div>
          <div className="dashboard-panel"><span className="eyebrow">CONNECTED TOPICS</span><h3 style={{ margin: '10px 0', font: '400 23px var(--serif)' }}>{topics.map((topic) => TOPIC_LABELS[topic as Topic]).join(' · ')}</h3><p className="panel-caption">This technique appears in {selectedProblems.length} seeded problems across {topics.length} topic{topics.length === 1 ? '' : 's'}.</p></div>
        </div>
        <div className="archive-set">{selectedProblems.slice(0, 12).map((problem) => <Link key={problem.id} className="archive-problem" to={`/play/${problem.slug}?mode=endless`}><span><strong>{problem.title}</strong><br /><small>{TOPIC_LABELS[problem.topic]} · {problem.technique}</small></span><span className={`level-pill level-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span></Link>)}</div>
      </> : <div className="technique-grid">{tags.map((tag) => {
        const associated = problems.filter((problem) => problem.tags.includes(tag))
        const mastery = techniqueMastery(state, tag)
        return <Link key={tag} to={`/technique/${slugify(tag)}`} className="technique-card">
          <span className="eyebrow">{associated.length} VERIFIED PROBLEMS</span><h3>{tag}</h3><p>{DESCRIPTIONS[tag.toLowerCase()] ?? 'Practice this idea in multiple contexts and difficulty levels.'}</p>
          <div className="mastery-bar"><div className="mastery-fill" style={{ width: `${mastery}%` }} /></div><div className="mastery-caption"><span>{mastery ? `${mastery}% mastery` : 'Not enough practice yet'}</span><span>{new Set(associated.map((problem) => problem.topic)).size} topics</span></div>
        </Link>
      })}</div>}
    </div>
  </div>
}

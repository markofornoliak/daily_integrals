import { getProblem } from '../data/problems'
import { TOPIC_LABELS } from '../data/types'
import { formatDay } from '../lib/date'
import { dueReviewIds } from '../lib/progress'
import { Link, useOrbit } from '../lib/navigation'
import { Icon } from '../components/Icons'

export default function ReviewPage() {
  const { state } = useOrbit()
  const now = Date.now()
  const due = new Set(dueReviewIds(state, now))
  const items = Object.entries(state.review).sort((a, b) => a[1].dueAt - b[1].dueAt)
  const next = items.filter(([, item]) => item.dueAt > now).slice(0, 6)

  return <div className="shell">
    <div className="page-top">
      <div className="breadcrumb"><Link to="/">Today</Link><Icon name="chevron" size={12} /><span>Review queue</span></div>
      <h1 className="page-title">Make yesterday useful.</h1>
      <p className="page-subtitle">Missed ideas return here, then spread out as you get them right. This private queue is saved on your device and never used to sell you anything.</p>
    </div>
    <div className="page-body">
      <div className="page-heading-row" style={{ marginBottom: 16 }}><div><span className="eyebrow eyebrow-accent">{due.size} READY NOW</span><h2 className="serif" style={{ margin: '8px 0', fontWeight: 400, fontSize: 28 }}>Your review queue</h2></div><span className="muted" style={{ fontSize: 11 }}>{items.length} idea{items.length === 1 ? '' : 's'} scheduled</span></div>
      {due.size > 0 ? <div className="review-list">{[...due].map((id) => {
        const problem = getProblem(id)
        const item = state.review[id]
        if (!problem || !item) return null
        return <article className="review-item" key={id}><div><span className="eyebrow">{TOPIC_LABELS[problem.topic]} · MISSED BEFORE</span><h3>{problem.title}</h3><p>{problem.technique} · {item.repetitions} successful review{item.repetitions === 1 ? '' : 's'} so far</p></div><Link className="button-primary" to={`/play/${problem.slug}?mode=review`}>Review now <Icon name="arrow" size={14} /></Link></article>
      })}</div> : <div className="empty-state"><span className="empty-icon"><Icon name="spark" size={27} /></span><h3>All clear for now.</h3><p>When you miss a puzzle, ORBIT adds it here. A good review moves the next reminder farther away.</p><Link to="/play?mode=endless&topic=integral" className="button-secondary">Practice a little <Icon name="arrow" size={13} /></Link></div>}
      {next.length > 0 && <section style={{ marginTop: 28 }}><span className="eyebrow">COMING UP</span><div className="archive-set" style={{ marginTop: 10 }}>{next.map(([id, item]) => {
        const problem = getProblem(id)
        if (!problem) return null
        return <div key={id} className="archive-problem"><span><strong>{problem.title}</strong><br /><small>{TOPIC_LABELS[problem.topic]}</small></span><small>Due {formatDay(new Date(item.dueAt).toISOString().slice(0, 10), { day: 'numeric', month: 'short' })}</small></div>
      })}</div></section>}
      <div className="comparison-note" style={{ marginTop: 22 }}>The schedule is simple and transparent: an incorrect review returns to the queue; correct reviews move to roughly 1, 3, then ease-adjusted days. You can practice anything else at any time.</div>
    </div>
  </div>
}

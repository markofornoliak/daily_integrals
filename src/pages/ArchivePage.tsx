import { useMemo, useState } from 'react'
import { dailyTopicSetForDate, formatDay, utcDateKey } from '../lib/date'
import { TOPIC_LABELS } from '../data/types'
import { Link, useOrbit } from '../lib/navigation'
import { Icon } from '../components/Icons'

const monthKey = (date: Date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`

export default function ArchivePage() {
  const { state } = useOrbit()
  const today = utcDateKey()
  const [selected, setSelected] = useState(today)
  const [month, setMonth] = useState(monthKey(new Date(`${today}T12:00:00.000Z`)))
  const monthDate = new Date(`${month}-01T00:00:00.000Z`)
  const year = monthDate.getUTCFullYear()
  const monthNumber = monthDate.getUTCMonth()
  const daysInMonth = new Date(Date.UTC(year, monthNumber + 1, 0)).getUTCDate()
  const firstOffset = (new Date(Date.UTC(year, monthNumber, 1)).getUTCDay() + 6) % 7
  const cells = useMemo(() => Array.from({ length: Math.ceil((firstOffset + daysInMonth) / 7) * 7 }, (_, index) => {
    const date = index - firstOffset + 1
    return date < 1 || date > daysInMonth ? null : `${month}-${String(date).padStart(2, '0')}`
  }), [daysInMonth, firstOffset, month])
  const selectedSet = dailyTopicSetForDate(selected)
  const selectedCompleted = state.dailyCompleted[selected] ?? []
  const prevMonth = () => {
    const date = new Date(`${month}-01T00:00:00.000Z`)
    date.setUTCMonth(date.getUTCMonth() - 1)
    setMonth(monthKey(date))
  }
  const nextMonth = () => {
    const date = new Date(`${month}-01T00:00:00.000Z`)
    date.setUTCMonth(date.getUTCMonth() + 1)
    if (monthKey(date) <= monthKey(new Date(`${today}T00:00:00.000Z`))) setMonth(monthKey(date))
  }
  const futureMonth = monthKey(new Date(`${month}-01T00:00:00.000Z`)) >= monthKey(new Date(`${today}T00:00:00.000Z`))
  const monthsWithActivity = new Set(Object.keys(state.dailyCompleted).filter((day) => state.dailyCompleted[day]?.length))

  return <div className="shell">
    <div className="page-top">
      <div className="breadcrumb"><Link to="/">Today</Link><Icon name="chevron" size={12} /><span>Archive</span></div>
      <h1 className="page-title">A calendar of small wins.</h1>
      <p className="page-subtitle">Replay any past set whenever you like. Archive attempts are practice only—they never add to or interrupt your streak.</p>
    </div>
    <div className="page-body archive-layout">
      <section className="archive-card" aria-label="Daily puzzle archive calendar">
        <div className="calendar-header"><h3>{new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(monthDate)}</h3><div className="calendar-nav"><button type="button" onClick={prevMonth} aria-label="Previous month"><Icon name="chevron" style={{ transform: 'rotate(180deg)' }} size={14} /></button><button type="button" onClick={nextMonth} disabled={futureMonth} aria-label="Next month"><Icon name="chevron" size={14} /></button></div></div>
        <div className="calendar-grid" role="grid"><div className="calendar-weekday">M</div><div className="calendar-weekday">T</div><div className="calendar-weekday">W</div><div className="calendar-weekday">T</div><div className="calendar-weekday">F</div><div className="calendar-weekday">S</div><div className="calendar-weekday">S</div>
          {cells.map((day, index) => {
            if (!day) return <span key={`blank-${index}`} aria-hidden="true" />
            const isFuture = day > today
            const classes = ['calendar-day', day === today ? 'calendar-day-today' : '', day === selected ? 'calendar-day-selected' : '', monthsWithActivity.has(day) ? 'calendar-day-complete' : '', isFuture ? 'calendar-day-muted' : ''].filter(Boolean).join(' ')
            return <button key={day} type="button" className={classes} aria-label={`${formatDay(day, { day: 'numeric', month: 'long', year: 'numeric' })}${monthsWithActivity.has(day) ? ', completed' : ''}`} aria-pressed={day === selected} disabled={isFuture} onClick={() => setSelected(day)}>{Number(day.slice(-2))}</button>
          })}
        </div>
        <div className="calendar-legend"><span className="heat-dot" /> A little orbit completed <span className="muted">·</span> Activity stays on this device</div>
      </section>
      <section className="archive-card archive-selected" aria-labelledby="archive-set-title">
        <span className="eyebrow eyebrow-accent">THE SET FOR</span><h3 id="archive-set-title">{formatDay(selected, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
        <p>{selected === today ? 'Today’s complete daily edition.' : 'This date’s reproducible, offline-ready set.'} Play at your own pace; it will not affect your streak.</p>
        <div className="archive-set">{selectedSet.map((problem) => <Link key={problem.id} className="archive-problem" to={`/play/${problem.slug}?mode=archive&day=${selected}`}><span><strong>{problem.title}</strong><br /><small>{TOPIC_LABELS[problem.topic]} · {problem.technique}</small></span><span className={`level-pill level-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span></Link>)}</div>
        <p style={{ marginTop: 16 }}>{selectedSet.filter((p) => selectedCompleted.includes(p.id)).length} of {selectedSet.length} recorded complete on this device.</p>
        <Link to="/" className="text-link">Back to today <Icon name="arrow" size={13} /></Link>
      </section>
    </div>
  </div>
}

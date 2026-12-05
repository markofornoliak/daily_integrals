import { useEffect, useState } from 'react'
import { problems } from '../data/problems'
import { TOPICS, TOPIC_LABELS, type Topic } from '../data/types'
import { feedbackCopy, nextFeedback } from '../data/feedbackPhrases'
import { addDays, dayDistance, dailySetForDate, dailyTopicSetForDate, formatCountdown, formatDay, millisecondsToUtcReset, utcDateKey } from '../lib/date'
import { Link, useOrbit } from '../lib/navigation'
import { Icon } from '../components/Icons'

const RING = 2 * Math.PI * 58
const SYMBOLS: Record<Topic, string> = { integral: '∫', derivative: 'd/dx', limit: 'lim', differential: 'dy/dx', logic: '∀', engineering: 'Σ' }
const DESCRIPTIONS: Record<Topic, string> = { integral: 'Recover a function from its rate of change.', derivative: 'Explore motion, slope and sensitivity.', limit: 'Find what happens as a value is approached.', differential: 'Recover solutions from their derivatives.', logic: 'Test propositions and find counterexamples.', engineering: 'Apply mathematics to physical systems.' }

export default function HomePage() {
  const { state, loaded } = useOrbit()
  const today = utcDateKey()
  const daily = dailySetForDate(today)
  const completed = state.dailyCompleted[today] ?? []
  const topicSet = dailyTopicSetForDate(today)
  const topicCompleted = topicSet.filter((p) => completed.includes(p.id)).length
  const [remaining, setRemaining] = useState(millisecondsToUtcReset())
  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(millisecondsToUtcReset()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const solvedCount = state.attempts.filter((attempt) => attempt.correct).length
  // Derive the consecutive correct-answer count from existing saved attempts.
  let cleanRun = 0
  for (let i = state.attempts.length - 1; i >= 0 && state.attempts[i]?.correct; i--) cleanRun++
  const gap = state.streak.lastCompletedDate ? dayDistance(state.streak.lastCompletedDate, today) : 0
  const streakExpired = state.streak.current > 0 && (gap > 2 || (gap === 2 && state.streak.freezeTokens === 0))
  const streakEvent = streakExpired ? 'lost' : state.streak.current >= 7 ? 'milestone' : cleanRun > 0 ? 'clean' : null
  const [streakFeedback, setStreakFeedback] = useState('')
  useEffect(() => {
    setStreakFeedback(loaded && streakEvent ? nextFeedback(streakEvent) : '')
  }, [loaded, streakEvent, cleanRun, state.streak.current, gap])
  const dailyCompletedCount = daily.filter((problem) => completed.includes(problem.id)).length
  const challenge = daily[1] ?? problems[0]!
  const previousDay = addDays(today, -1)

  return <div className="shell">
    <section className="home-hero" aria-labelledby="home-title">
      <div className="hero-copy">
        <span className="eyebrow eyebrow-accent"><span className="kicker-dot" /> DAILY PRACTICE · {formatDay(today, { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}</span>
        <h1 id="home-title">Make a little progress.<br /><em>Every day.</em></h1>
        <p>Explore six branches of mathematical thinking. Start with the three core challenges, then take on a full daily expedition. No account wall, no locked solutions.</p>
        <div className="hero-meta">
          <span><Icon name="check" size={14} /> {dailyCompletedCount} of 3 today</span>
          <span><Icon name="book" size={14} /> {problems.length} library problems</span>
          <span><Icon name="clock" size={14} /> about 5 minutes</span>
        </div>
      </div>
      <div className="hero-orbit" aria-hidden="true">
        <span className="orbit-ring orbit-ring-c" />
        <span className="orbit-ring orbit-ring-a"><span className="orbit-point" /></span>
        <span className="orbit-ring orbit-ring-b"><span className="orbit-point" /></span>
        <span className="orbit-center">
          <svg className="hero-ring" viewBox="0 0 132 132">
            <defs><linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--accent)" /><stop offset="1" stopColor="var(--accent-2)" /></linearGradient></defs>
            <circle className="hero-ring-track" cx="66" cy="66" r="58" />
            <circle className="hero-ring-fill" cx="66" cy="66" r="58" strokeDasharray={RING} strokeDashoffset={RING * (1 - dailyCompletedCount / 3)} />
          </svg>
          <span className="hero-ring-text"><b>{dailyCompletedCount}/3</b><span>today</span></span>
        </span>
      </div>
    </section>

    <section aria-labelledby="daily-heading">
      <div className="section-heading">
        <div><span className="eyebrow">{formatDay(today, { weekday: 'long' }).toUpperCase()} · THE DAILY SET</span><h2 id="daily-heading">Today’s orbit</h2><p>{streakFeedback || feedbackCopy.dailyIntro}</p></div>
        <Link to="/archive" className="text-link">Browse archive <Icon name="arrow" size={14} /></Link>
      </div>
      <div className="daily-grid">
        {daily.map((problem) => {
          const isComplete = completed.includes(problem.id)
          return <Link key={problem.id} to={`/play/${problem.slug}?mode=daily`} className={`daily-card ${isComplete ? 'daily-card-complete' : ''}`}>
            <div className="daily-card-top"><span className={`level-pill level-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>{isComplete && <span className="daily-check"><Icon name="check" size={17} /></span>}</div>
            <h3>{problem.title}</h3>
            <p>{TOPIC_LABELS[problem.topic]} · {problem.technique}</p>
            <div className="daily-card-bottom"><span>{isComplete ? 'Solved today' : 'Open puzzle'}</span><span className="daily-card-arrow"><Icon name="arrow" size={14} /></span></div>
          </Link>
        })}
      </div>
    </section>

    <section className="topic-expedition" aria-labelledby="expedition-heading">
      <div className="section-heading"><div><span className="eyebrow eyebrow-accent">THE COMPLETE DAILY EDITION · 06 DISCIPLINES</span><h2 id="expedition-heading">Explore the mathematical universe.</h2><p>Choose your field and level. The entire edition is free, with worked solutions.</p></div><span className="expedition-count">{topicCompleted}/{topicSet.length} solved</span></div>
      <div className="expedition-grid">{TOPICS.map((topic, index) => {
        const set = topicSet.filter((p) => p.topic === topic)
        if (!set.length) return null
        return <article className="expedition-card" key={topic} data-topic={topic}><div className="expedition-top"><span className="expedition-symbol" aria-hidden="true">{SYMBOLS[topic]}</span><span className="eyebrow">FIELD 0{index + 1}</span></div><h3>{TOPIC_LABELS[topic]}</h3><p>{DESCRIPTIONS[topic]}</p><div className="expedition-links">{set.map((p) => <Link key={p.id} className="expedition-link" to={`/play/${p.slug}?mode=daily`}><span><span className={`level-pill level-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span><strong>{p.title}</strong></span><Icon name={completed.includes(p.id) ? 'check' : 'arrow'} size={15} /></Link>)}</div></article>
      })}</div>
    </section>

    <section className="dashboard-row" aria-label="Your progress and daily reset">
      <div className="dashboard-panel">
        <div className="panel-head"><div><span className="eyebrow">A STEADY PRACTICE</span><h3>Your streak</h3></div><Icon name="flame" size={22} style={{ color: 'var(--accent)' }} /></div>
        <div className="streak-content"><span className="streak-number">{state.streak.current}</span><div><div className="streak-sub">day{state.streak.current === 1 ? '' : 's'} · best {state.streak.best}</div><div className="freeze-pips" role="img" aria-label={`${state.streak.freezeTokens} streak freezes remaining`}>{Array.from({ length: 3 }, (_, index) => <span key={index} className={`freeze-pip ${index >= state.streak.freezeTokens ? 'freeze-pip-empty' : ''}`} />)}</div><span className="streak-sub">{state.streak.freezeTokens} gentle pause token{state.streak.freezeTokens === 1 ? '' : 's'}</span><div className="streak-sub">{cleanRun} {feedbackCopy.cleanLabel}</div></div></div>
      </div>
      <div className="dashboard-panel">
        <div className="panel-head"><div><span className="eyebrow">SHARED RESET · UTC</span><h3>Next set arrives in</h3></div><Icon name="clock" size={22} style={{ color: 'var(--accent)' }} /></div>
        <div className="timer-value" aria-live="off" suppressHydrationWarning>{formatCountdown(remaining)}</div><div className="panel-caption">Your archive and practice remain available between resets.</div>
      </div>
    </section>

    <section aria-labelledby="modes-heading">
      <div className="section-heading"><div><span className="eyebrow">PICK YOUR PACE</span><h2 id="modes-heading">More ways to think</h2></div><span className="muted" style={{ fontSize: 12 }}>{solvedCount} correct answer{solvedCount === 1 ? '' : 's'} so far</span></div>
      <div className="quick-modes">
        <Link to="/play?mode=endless&topic=integral" className="mode-card"><span className="mode-icon"><Icon name="shuffle" size={18} /></span><div><div className="mode-title">Endless practice</div><div className="mode-caption">Fresh, parameterized questions. Difficulty adapts to you.</div></div></Link>
        <Link to="/play?mode=timed&topic=derivative" className="mode-card"><span className="mode-icon"><Icon name="clock" size={18} /></span><div><div className="mode-title">5-minute sprint</div><div className="mode-caption">A little focus, with the clock on your side.</div></div></Link>
        <Link to={`/play/${challenge.slug}?mode=duel`} className="mode-card"><span className="mode-icon"><Icon name="share" size={18} /></span><div><div className="mode-title">Challenge a friend</div><div className="mode-caption">Share the same puzzle link. No sign-in or spoilers.</div></div></Link>
        <Link to="/review" className="mode-card"><span className="mode-icon"><Icon name="refresh" size={18} /></span><div><div className="mode-title">Review queue</div><div className="mode-caption">Bring missed ideas back at a useful interval.</div></div></Link>
      </div>
    </section>

    <section aria-labelledby="tools-heading">
      <div className="section-heading"><div><span className="eyebrow">OPEN TO EVERYONE</span><h2 id="tools-heading">A good place to start</h2></div></div>
      <div className="quick-modes">
        <Link to="/lab" className="mode-card"><span className="mode-icon"><Icon name="orbit" size={18} /></span><div><div className="mode-title">Visual Math Lab</div><div className="mode-caption">Explore slopes, areas, Taylor series and 3D surfaces interactively.</div></div></Link>
        <Link to="/calculators" className="mode-card"><span className="mode-icon"><Icon name="calculator" size={18} /></span><div><div className="mode-title">Calculators</div><div className="mode-caption">Differentiate, integrate, estimate limits, simplify, expand.</div></div></Link>
        <Link to="/techniques" className="mode-card"><span className="mode-icon"><Icon name="target" size={18} /></span><div><div className="mode-title">Technique map</div><div className="mode-caption">See what is clicking—and what deserves another look.</div></div></Link>
        <Link to={`/play/${dailySetForDate(previousDay)[0].slug}?mode=archive&day=${previousDay}`} className="mode-card"><span className="mode-icon"><Icon name="calendar" size={18} /></span><div><div className="mode-title">Yesterday’s set</div><div className="mode-caption">Archive practice never changes your daily streak.</div></div></Link>
        <Link to="/submit" className="mode-card"><span className="mode-icon"><Icon name="plus" size={18} /></span><div><div className="mode-title">Submit a problem</div><div className="mode-caption">Auto-verify a calculus question and export its review packet.</div></div></Link>
      </div>
    </section>
  </div>
}

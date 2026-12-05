import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { getProblem, generateParametricProblem } from '../data/problems'
import { parseExpression, toLatex } from '../cas/ast'
import { TOPIC_LABELS, type Problem, type Topic } from '../data/types'
import { MathKeyboard } from '../components/MathKeyboard'
import { MathView, RawMath } from '../components/MathView'
import { Icon } from '../components/Icons'
import { sendWorkerRequest } from '../lib/workerClient'
import { dailyTopicSetForDate, formatDay, utcDateKey } from '../lib/date'
import { recordAttempt } from '../lib/progress'
import { challengeUrl, downloadShareCard, spoilerFreeShareText } from '../lib/share'
import { Link, useOrbit } from '../lib/navigation'
import type { VerificationResult } from '../data/types'
import { feedbackCopy, nextFeedback } from '../data/feedbackPhrases'

const topicFrom = (value: string | undefined): Topic => ['integral', 'derivative', 'limit', 'differential', 'logic', 'engineering'].includes(value ?? '') ? value as Topic : 'integral'

function displayExpression(problem: Problem): string {
  const expression = toLatex(parseExpression(problem.source))
  if (problem.topic === 'limit') return `\\lim_{x\\to ${problem.point ?? 0}} ${expression}`
  if (problem.topic === 'differential') return `\\frac{dy}{dx} = ${expression}`
  if (problem.topic === 'integral') return `\\int ${expression} \\, dx`
  if (problem.topic === 'derivative') return `\\frac{d}{dx}\\left(${expression}\\right)`
  return expression
}

export default function ProblemPage() {
  const { state, updateState, route: currentRoute } = useOrbit()
  const route = currentRoute.kind === 'play' ? currentRoute : null
  const routeKind = currentRoute.kind
  const routeSlug = route?.slug
  const routeSeed = route?.seed
  const routeTopic = route?.topic
  const mode = route?.mode ?? 'daily'
  const [problem, setProblem] = useState<Problem | null>(null)
  const [generationError, setGenerationError] = useState('')
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<VerificationResult | null>(null)
  const [checking, setChecking] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [hintLevel, setHintLevel] = useState(0)
  const [hintFeedback, setHintFeedback] = useState('')
  const [answerFeedback, setAnswerFeedback] = useState('')
  const [hardFeedback, setHardFeedback] = useState('')
  const [copied, setCopied] = useState(false)
  const [timer, setTimer] = useState(300)
  const [elapsed, setElapsed] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const startedAt = useRef(Date.now())

  useEffect(() => {
    let cancelled = false
    setAnswer('')
    setResult(null)
    setChecking(false)
    setShowSolution(false)
    setHintLevel(0)
    setHintFeedback('')
    setAnswerFeedback('')
    setHardFeedback('')
    setCopied(false)
    setGenerationError('')
    setProblem(null)
    startedAt.current = Date.now()
    setElapsed(0)
    setTimer(300)
    if (routeKind !== 'play') return () => { cancelled = true }
    const existing = routeSlug ? getProblem(routeSlug) : undefined
    const generatedSlug = Boolean(routeSlug?.includes('-family-'))
    if (existing && !generatedSlug) {
      if (existing.difficulty === 'Hard') setHardFeedback(nextFeedback('hard'))
      setProblem(existing)
      return () => { cancelled = true }
    }
    const topic = topicFrom(routeTopic ?? existing?.topic)
    const slugSeed = routeSlug?.split('-family-')[1]
    const seed = routeSeed ?? (slugSeed ? Number.parseInt(slugSeed, 36) : Math.floor(Date.now() / 137))
    sendWorkerRequest({ kind: 'generate', topic, seed }).then((response) => {
      if (cancelled) return
      if (response.kind === 'generate') {
        if (response.problem.difficulty === 'Hard') setHardFeedback(nextFeedback('hard'))
        setProblem(response.problem)
      }
    }).catch((error: unknown) => {
      if (!cancelled) {
        const fallback = generateParametricProblem(topic, seed)
        if (fallback.difficulty === 'Hard') setHardFeedback(nextFeedback('hard'))
        setProblem(fallback)
        setGenerationError(error instanceof Error ? error.message : 'Generated fallback problem loaded.')
      }
    })
    return () => { cancelled = true }
  }, [routeKind, routeSlug, routeSeed, routeTopic, mode])

  useEffect(() => {
    if (problem) document.title = `${problem.title} · ORBIT`
  }, [problem])

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setElapsed(Date.now() - startedAt.current)
      if (mode === 'timed') setTimer((remaining) => Math.max(0, remaining - 1))
    }, 1000)
    return () => window.clearInterval(timerId)
  }, [mode])

  const day = route?.day ?? utcDateKey()
  const daily = useMemo(() => dailyTopicSetForDate(day), [day])
  const completed = (state.dailyCompleted[day] ?? []).filter((id) => daily.some((p) => p.id === id))
  const timeExpired = mode === 'timed' && timer <= 0

  const submitAnswer = async (event: FormEvent) => {
    event.preventDefault()
    if (!problem || checking || result?.correct || timeExpired) return
    setChecking(true)
    const checked = await sendWorkerRequest({ kind: 'verify', problem, answer })
    if (checked.kind !== 'verify') {
      setAnswerFeedback(feedbackCopy.unavailable)
      setResult({ correct: false, message: 'The calculation worker returned an unexpected result.' })
      setChecking(false)
      return
    }
    setAnswerFeedback(nextFeedback(checked.result.correct ? 'correct' : 'wrong'))
    setResult(checked.result)
    if (checked.result.correct) setShowSolution(true)
    updateState((current) => recordAttempt(current, { problem, answer, correct: checked.result.correct, elapsedMs: Date.now() - startedAt.current, mode, dateKey: day }))
    setChecking(false)
  }

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      const field = document.createElement('textarea')
      field.value = text
      document.body.append(field)
      field.select()
      document.execCommand('copy')
      field.remove()
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  const challenge = async () => {
    if (!problem) return
    const link = challengeUrl(problem)
    await copyText(`Try this ORBIT problem with me — no spoilers: ${link}`)
  }

  const modeLabel = mode === 'daily' ? `DAILY SET · ${formatDay(day, { day: 'numeric', month: 'long' }).toUpperCase()}`
    : mode === 'archive' ? `ARCHIVE PRACTICE · ${formatDay(day, { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}`
      : mode === 'duel' ? 'FRIEND CHALLENGE · SAME PUZZLE LINK'
        : mode === 'timed' ? '5-MINUTE SPRINT'
          : mode === 'review' ? 'SPACED REVIEW'
            : 'ENDLESS PRACTICE · ADAPTIVE LEVEL'

  const nextProblem = problem && mode === 'daily' ? daily.find((item) => !completed.includes(item.id) && item.id !== problem.id) : undefined

  if (!problem) return <div className="shell"><div className="loading-state">{generationError || 'Building a verified problem…'}</div></div>

  return <div className="shell">
    <div className="page-top">
      <div className="breadcrumb"><Link to="/">Today</Link><Icon name="chevron" size={12} /><span>{TOPIC_LABELS[problem.topic]}</span><Icon name="chevron" size={12} /><span>{problem.difficulty}</span></div>
      <div className="page-heading-row" style={{ marginTop: 12 }}>
        <div><span className="eyebrow eyebrow-accent"><span className="kicker-dot" /> {modeLabel}</span><h1 className="page-title">{problem.title}</h1><p className="page-subtitle">{problem.prompt}</p></div>
        <div className="problem-meta"><span className={`level-pill level-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span></div>
      </div>
    </div>
    <div className="mode-banner"><span>{mode === 'archive' ? 'Archive play is practice only—it never changes your streak.' : mode === 'duel' ? 'Both solvers get the same question. Your results stay on this device.' : mode === 'timed' ? 'A five-minute sprint. Stop whenever you like; no streak pressure.' : mode === 'review' ? 'Revisit a missed idea. A correct review pushes it further into your schedule.' : mode === 'endless' ? `Topic rating ${state.ratings[problem.topic] ?? 1000} · difficulty adjusts as you practice.` : `Daily progress · ${completed.length} of ${daily.length} complete`}</span>{mode === 'timed' && <span className="mode-clock" aria-live="off">{String(Math.floor(timer / 60)).padStart(2, '0')}:{String(timer % 60).padStart(2, '0')}</span>}</div>

    <div className="problem-layout">
      <div>
        <article className="problem-card">
          <div className="eyebrow">{problem.difficulty === 'Hard' && hardFeedback ? hardFeedback : problem.topic === 'logic' ? 'PROPOSITION' : problem.topic === 'engineering' ? 'APPLIED MATHEMATICS' : 'WORK THE IDEA'}</div>
          <div className="problem-tags">{problem.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
          <div className="problem-prompt">{problem.topic === 'logic' ? 'Classify the proposition. Is it true for every possible assignment of its variables?' : problem.topic === 'engineering' ? problem.prompt : problem.topic === 'limit' ? 'Find the two-sided limit. Look for a common structure before substituting.' : problem.topic === 'differential' ? 'Find the general family of functions that satisfies the differential equation.' : problem.topic === 'integral' ? 'Find any antiderivative. Equivalent forms are welcome.' : 'Find the derivative. Equivalent forms are welcome.'}</div>
          <div className="problem-expression" aria-label="Problem expression">{problem.topic === 'logic' ? <code className="logic-expression">{problem.source.replaceAll('&', '∧').replaceAll('|', '∨').replaceAll('!', '¬').replaceAll('<->', '↔').replaceAll('->', '→')}</code> : <RawMath latex={displayExpression(problem)} label={problem.prompt} />}</div>

          <form className="answer-area" onSubmit={submitAnswer}>
            <label className="answer-label" htmlFor="answer-input">{problem.answerLabel}{problem.unit ? ` · include or omit ${problem.unit}` : ''}</label>
            <div className="answer-row"><input id="answer-input" ref={inputRef} className="answer-input" value={answer} onChange={(event) => { setAnswer(event.target.value); setResult(null) }} autoComplete="off" spellCheck={false} aria-describedby="answer-help" placeholder={problem.topic === 'logic' ? 'tautology / not a tautology' : problem.topic === 'limit' || problem.topic === 'engineering' ? 'e.g. 12 or 3/2' : 'e.g. 3*x^2'} /><button className="answer-submit" disabled={checking || result?.correct || timeExpired}>{checking ? 'Checking…' : timeExpired ? 'Time is up' : result?.correct ? 'Verified' : 'Check answer'}<Icon name={result?.correct ? 'check' : 'arrow'} size={15} /></button></div>
            <span id="answer-help" className="muted" style={{ display: 'block', marginTop: 9, fontSize: 12.5 }}>Expressions are checked numerically, not by matching how they are typed. {problem.topic === 'integral' || problem.topic === 'differential' ? 'An additive constant is optional.' : ''}</span>
            {problem.topic !== 'logic' && <MathKeyboard value={answer} onChange={(value) => { setAnswer(value); setResult(null) }} inputRef={inputRef} />}
          </form>

          {result && <div className={`answer-feedback ${result.correct ? 'feedback-correct' : 'feedback-wrong'}`} role="status" aria-live="polite"><strong>{answerFeedback}</strong>{result.correct ? `${result.message} ${result.checksPassed ? `${result.checksPassed} numeric checks passed.` : ''}` : <>{result.diagnosis ?? result.message}</>}</div>}
          {timeExpired && <div className="answer-feedback feedback-wrong" role="status"><strong>Sprint complete.</strong>Your practice and review queue are saved locally.</div>}

          <div className="problem-action-row">
            {mode === 'daily' && nextProblem && result?.correct && <Link className="button-primary" to={`/play/${nextProblem.slug}?mode=daily`}>Next daily puzzle <Icon name="arrow" size={14} /></Link>}
            {mode === 'daily' && result?.correct && !nextProblem && <span className="button-secondary"><Icon name="check" size={14} /> Daily set complete</span>}
            {mode === 'duel' && <button type="button" className="button-secondary" onClick={challenge}><Icon name="share" size={15} /> {copied ? 'Challenge link copied' : 'Share this challenge'}</button>}
            {mode === 'daily' && <button type="button" className="button-secondary" onClick={() => copyText(spoilerFreeShareText(state, day))}><Icon name="share" size={15} /> {copied ? 'Text card copied' : 'Share spoiler-free grid'}</button>}
            {mode === 'daily' && <button type="button" className="button-secondary" onClick={() => downloadShareCard(day, `${completed.length} / ${daily.length} daily puzzles solved`)}><Icon name="download" size={15} /> Download share image</button>}
            {!showSolution && <button type="button" className="button-quiet" onClick={() => setShowSolution(true)}>Show worked solution</button>}
            {mode === 'archive' && <Link className="button-quiet" to="/archive">Back to archive</Link>}
          </div>
        </article>

        {showSolution && <section className="solution-panel" aria-labelledby="solution-title">
          <div className="solution-head"><div><span className="eyebrow">THE WORKING</span><h3 id="solution-title">A checked path through it</h3></div><span className="verified-mark"><Icon name="check" size={14} /> Every step verified</span></div>
          {problem.solution.map((step, index) => <div className="solution-step" key={`${step.title}-${index}`}>
            <span className="step-index">{String(index + 1).padStart(2, '0')}</span><div><h4>{step.title}</h4><p>{step.explanation}</p><div className="solution-formula">{problem.topic === 'logic' || problem.topic === 'engineering' || problem.topic === 'limit' ? <code>{step.expression}</code> : <MathView expression={step.expression} label={step.expression} />}</div><span className="verified-mark"><Icon name="check" size={12} /> {problem.topic === 'logic' ? 'Truth table verified' : problem.topic === 'engineering' ? 'Calculation verified' : 'Verified numerically'}</span></div>
          </div>)}
          {problem.topic === 'integral' || problem.topic === 'differential' ? <p className="muted" style={{ fontSize: 11 }}>The complete family includes an arbitrary constant, + C. The checker accepts any constant offset.</p> : null}
          <div className="solution-formula">{problem.topic === 'logic' ? problem.expected : problem.topic === 'engineering' ? `${problem.expected} ${problem.unit ?? ''}` : <MathView expression={problem.expected} label={`${problem.answerLabel}: ${problem.expected}`} />}</div>
        </section>}
      </div>

      <aside className="learning-card" aria-labelledby="hint-title">
        <span className="eyebrow eyebrow-accent">THREE-STEP HINT LADDER</span><h3 id="hint-title">{feedbackCopy.hintTitle}</h3><p>{hintFeedback || feedbackCopy.hintIntro}</p>
        <div className="hint-list">{problem.hints.map((hint, index) => <div key={hint} className={`hint-button ${hintLevel > index ? 'hint-button-revealed' : ''}`} aria-label={`Hint ${index + 1}${hintLevel > index ? `: ${hint}` : ': locked'}`}><span className="hint-number">{hintLevel > index ? <Icon name="check" size={11} /> : index + 1}</span><span>{hintLevel > index ? hint : 'Reveal this hint'}</span></div>)}</div>
        {hintLevel < 3 && <button className="button-secondary solution-toggle" type="button" onClick={() => { setHintFeedback(nextFeedback('hint')); setHintLevel((value) => Math.min(3, value + 1)) }}>Reveal hint {hintLevel + 1} <Icon name="arrow" size={13} /></button>}
        {mode === 'daily' && <div className="panel-caption" style={{ marginTop: 16 }}>A miss goes into your private spaced-review queue. No leaderboard, no penalty.</div>}
        {mode === 'timed' && <div className="panel-caption" style={{ marginTop: 16 }}>Elapsed: {Math.floor(elapsed / 1000)} seconds. Timer pauses only when you leave the page.</div>}
        {mode === 'endless' && <div className="panel-caption" style={{ marginTop: 16 }}>This practice mode adjusts around your local {TOPIC_LABELS[problem.topic].toLowerCase()} rating. Your history stays on this device.</div>}
      </aside>
    </div>
  </div>
}

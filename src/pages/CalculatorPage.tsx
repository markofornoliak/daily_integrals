import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from '../components/Icons'
import { MathKeyboard } from '../components/MathKeyboard'
import { RawMath } from '../components/MathView'
import { Link, useOrbit } from '../lib/navigation'
import { sendWorkerRequest, type CalculatorOperation, type CalculatorResult } from '../lib/workerClient'

const operations: { id: CalculatorOperation; label: string; description: string }[] = [
  { id: 'integral', label: 'Integral', description: 'Supported elementary primitives, verified by numeric differentiation.' },
  { id: 'derivative', label: 'Derivative', description: 'Symbolic rules checked against numeric differentiation.' },
  { id: 'limit', label: 'Limit', description: 'Two-sided numerical estimate around a finite real point.' },
  { id: 'simplify', label: 'Simplify', description: 'Safe constant folding and algebraic identities.' },
  { id: 'expand', label: 'Expand', description: 'Distribute products and expand small integer powers.' },
]

export default function CalculatorPage() {
  const { route, navigate } = useOrbit()
  const initial = route.kind === 'calculator' && operations.some((item) => item.id === route.operation) ? route.operation as CalculatorOperation : 'derivative'
  const [operation, setOperation] = useState<CalculatorOperation>(initial)
  const [expression, setExpression] = useState('sin(3*x)')
  const [point, setPoint] = useState('0')
  const [result, setResult] = useState<CalculatorResult | null>(null)
  const [calculating, setCalculating] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (route.kind === 'calculator' && operations.some((item) => item.id === route.operation)) setOperation(route.operation as CalculatorOperation)
  }, [route])
  const run = async (event: FormEvent) => {
    event.preventDefault()
    setCalculating(true)
    setResult(null)
    const response = await sendWorkerRequest({ kind: 'calculate', operation, expression, ...(operation === 'limit' ? { point: Number(point) } : {}) })
    setResult(response.kind === 'calculate' ? response.result : { ok: false, message: 'Unexpected worker response.' })
    setCalculating(false)
  }
  const choose = (next: CalculatorOperation) => {
    setOperation(next)
    setResult(null)
    navigate(`/calculator/${next}`)
  }
  const operationInfo = operations.find((item) => item.id === operation)!

  return <div className="shell">
    <div className="page-top">
      <div className="breadcrumb"><Link to="/">Today</Link><Icon name="chevron" size={12} /><span>Free tools</span></div>
      <h1 className="page-title">Calculus, made legible.</h1>
      <p className="page-subtitle">Free, local-first calculators that show a checked path—not just a box with an answer. No sign-in, usage counter, or server round-trip.</p>
    </div>
    <div className="page-body calculator-layout">
      <section className="calculator-card" aria-label="Calculus calculator">
        <div className="calc-tabs" role="tablist" aria-label="Calculator operation">
          {operations.map((item) => <button key={item.id} role="tab" aria-selected={operation === item.id} type="button" className={`calc-tab ${operation === item.id ? 'calc-tab-active' : ''}`} onClick={() => choose(item.id)}>{item.label}</button>)}
        </div>
        <form onSubmit={run}>
          <label className="field-label" htmlFor="calculator-expression">Expression in x</label>
          <input id="calculator-expression" ref={inputRef} className="field-input" value={expression} onChange={(event) => { setExpression(event.target.value); setResult(null) }} placeholder="e.g. x^2 + sin(3*x)" autoComplete="off" spellCheck={false} />
          <MathKeyboard value={expression} onChange={(value) => { setExpression(value); setResult(null) }} inputRef={inputRef} />
          {operation === 'limit' && <div className="field-group" style={{ maxWidth: 210, marginTop: 13 }}><label className="field-label" htmlFor="limit-point">x approaches</label><input id="limit-point" type="number" step="any" className="field-input" value={point} onChange={(event) => { setPoint(event.target.value); setResult(null) }} /></div>}
          <div className="calculator-controls"><div className="field-group"><div className="muted" style={{ fontSize: 10, lineHeight: 1.5 }}>{operationInfo.description}</div></div><button type="submit" className="button-primary" disabled={calculating || !expression.trim()}>{calculating ? 'Working…' : `Run ${operationInfo.label.toLowerCase()}`}<Icon name="arrow" size={14} /></button></div>
        </form>
        {result && <div className="calculator-result" role="status" aria-live="polite">
          <span className={`eyebrow ${result.ok ? 'eyebrow-accent' : ''}`}>{result.ok ? 'VERIFIED RESULT' : 'CALCULATION STOPPED'}</span>
          {result.ok && result.latex ? <div className="result-formula"><RawMath latex={result.latex} label={`${operationInfo.label}: ${result.answer}`} /></div> : <p style={{ color: 'var(--bad)', fontSize: 12 }}>{result.message}</p>}
          {result.steps?.map((step, index) => <div className="result-step" key={step}><strong>{String(index + 1).padStart(2, '0')}</strong> &nbsp;{step}</div>)}
        </div>}
      </section>
      <aside className="calculator-aside">
        <span className="eyebrow eyebrow-accent">A SMALL, HONEST CAS</span>
        <h3>Local. Transparent. Bounded.</h3>
        <p>The ORBIT engine is a lightweight real-valued TypeScript CAS. Every returned derivative or primitive is independently sampled numerically before display.</p>
        <ul><li>Arithmetic, powers, sin, cos, tan, exp, ln, sqrt, abs, atan</li><li>Symbolic rules for common powers, affine compositions, and selected products</li><li>Limits are numerical estimates, not formal proofs</li><li>Integral rules are intentionally finite; unsupported forms stop with an explanation</li></ul>
        <Link to="/techniques" className="button-secondary">Explore the techniques <Icon name="arrow" size={13} /></Link>
      </aside>
    </div>
  </div>
}

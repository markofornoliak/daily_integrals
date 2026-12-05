import { useState, type FormEvent } from 'react'
import { Icon } from '../components/Icons'
import { Link } from '../lib/navigation'
import { sendWorkerRequest } from '../lib/workerClient'

export default function SubmitPage() {
  const [topic, setTopic] = useState<'integral' | 'derivative'>('integral')
  const [expression, setExpression] = useState('x*sin(x)')
  const [answer, setAnswer] = useState('sin(x) - x*cos(x)')
  const [working, setWorking] = useState(false)
  const [result, setResult] = useState<{ accepted: boolean; message: string } | null>(null)
  const run = async (event: FormEvent) => {
    event.preventDefault()
    setWorking(true)
    setResult(null)
    const response = await sendWorkerRequest({ kind: 'submit', topic, expression, answer })
    setResult(response.kind === 'submit' ? response.result : { accepted: false, message: 'Unexpected verification response.' })
    setWorking(false)
  }
  const downloadPacket = () => {
    const packet = { app: 'ORBIT', status: 'auto-verified · awaiting human review', submittedAt: new Date().toISOString(), topic, expression, proposedAnswer: answer, checks: 'deterministic random-point numeric verification' }
    const blob = new Blob([JSON.stringify(packet, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `orbit-problem-submission-${Date.now()}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return <div className="shell">
    <div className="page-top">
      <div className="breadcrumb"><Link to="/">Today</Link><Icon name="chevron" size={12} /><span>Contribute</span></div>
      <h1 className="page-title">Bring a good problem.</h1>
      <p className="page-subtitle">Every calculus submission must pass ORBIT’s numeric verifier before it can be considered. This static demo runs the check locally and exports a review packet.</p>
    </div>
    <div className="page-body submit-layout">
      <section className="submit-card">
        <form onSubmit={run}>
          <label className="field-label" htmlFor="submission-topic">Problem type</label>
          <select id="submission-topic" className="field-select" value={topic} onChange={(event) => { setTopic(event.target.value as 'integral' | 'derivative'); setResult(null) }}><option value="integral">Indefinite integral</option><option value="derivative">Derivative</option></select>
          <label className="field-label" htmlFor="submission-expression">Expression in x</label>
          <textarea id="submission-expression" className="field-textarea" value={expression} onChange={(event) => { setExpression(event.target.value); setResult(null) }} spellCheck={false} />
          <label className="field-label" htmlFor="submission-answer">Proposed {topic === 'integral' ? 'antiderivative' : 'derivative'}</label>
          <textarea id="submission-answer" className="field-textarea" value={answer} onChange={(event) => { setAnswer(event.target.value); setResult(null) }} spellCheck={false} />
          <div className="calculator-controls"><span className="muted" style={{ fontSize: 10 }}>No string matching. Equivalent forms are welcome.</span><button type="submit" className="button-primary" disabled={working}>{working ? 'Verifying…' : 'Run auto-verification'}<Icon name="arrow" size={14} /></button></div>
        </form>
        {result && <div className={`submission-result ${result.accepted ? '' : 'error'}`} role="status"><strong>{result.accepted ? 'Numeric verification passed.' : 'Not ready to submit.'}</strong><br />{result.message}{result.accepted && <div style={{ marginTop: 12 }}><button type="button" className="button-secondary" onClick={downloadPacket}><Icon name="download" size={14} /> Download review packet</button></div>}</div>}
      </section>
      <aside className="submit-aside"><span className="eyebrow eyebrow-accent">OPEN CONTRIBUTIONS</span><h3>Auto-checked first.</h3><p>ORBIT differentiates a proposed primitive at seeded random real values, or numerically differentiates the source and compares it with your derivative.</p><p><strong>Honest boundary:</strong> this static, serverless build has no shared human-review queue. A passing packet is downloaded to your device; it is not silently uploaded or published.</p><p>Unsupported syntax, domain errors, and mismatched answers are rejected before a packet is offered.</p></aside>
    </div>
  </div>
}

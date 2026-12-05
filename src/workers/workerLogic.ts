import { evaluate, parseExpression, simplify, toExpressionString, toLatex } from '../cas/ast'
import { expand, integrate, differentiate } from '../cas/cas'
import { generateParametricProblem } from '../data/problems'
import { verifyAnswer, verifyClaim, verifyEquivalent, verifyLimit, verifyPrimitive, verifyDerivative, verifyProblem } from '../lib/verifier'
import type { CalculatorOperation, CalculatorResult, WorkerRequest, WorkerResponse } from '../lib/workerClient'

function calculate(operation: CalculatorOperation, input: string, point?: number): CalculatorResult {
  const expression = parseExpression(input)
  switch (operation) {
    case 'derivative': {
      const result = simplify(differentiate(expression))
      const answer = toExpressionString(result)
      const verification = verifyDerivative(input, answer)
      if (!verification.passed) return { ok: false, message: 'The proposed derivative did not pass numeric differentiation checks.' }
      return { ok: true, answer, latex: toLatex(result), steps: [`Differentiate the outer operations using the power, product, quotient, or chain rule.`, `Dₓ(${input}) = ${answer}`, `Checked with ${verification.checksPassed} numeric derivative samples.`] }
    }
    case 'integral': {
      const result = simplify(integrate(expression))
      const answer = toExpressionString(result)
      const verification = verifyPrimitive(answer, input)
      if (!verification.passed) return { ok: false, message: 'The proposed antiderivative did not pass numeric differentiation checks.' }
      return { ok: true, answer: `${answer} + C`, latex: `${toLatex(result)} + C`, steps: [`Apply a supported reverse-chain, power, linearity, or integration-by-parts rule.`, `∫ ${input} dx = ${answer} + C`, `Differentiated the primitive at ${verification.checksPassed} random sample points.`] }
    }
    case 'simplify': {
      const result = simplify(expression)
      const answer = toExpressionString(result)
      const verification = verifyEquivalent(input, answer)
      if (!verification.passed) return { ok: false, message: 'The simplification failed numeric equivalence checks.' }
      return { ok: true, answer, latex: toLatex(result), steps: ['Apply safe constant folding and identity rules.', `Simplified form: ${answer}`, `Equivalent at ${verification.checksPassed} numeric sample points.`] }
    }
    case 'expand': {
      const result = simplify(expand(expression))
      const answer = toExpressionString(result)
      const verification = verifyEquivalent(input, answer)
      if (!verification.passed) return { ok: false, message: 'The expansion failed numeric equivalence checks.' }
      return { ok: true, answer, latex: toLatex(result), steps: ['Distribute multiplication over sums and expand small integer powers.', `Expanded form: ${answer}`, `Equivalent at ${verification.checksPassed} numeric sample points.`] }
    }
    case 'limit': {
      if (point === undefined || !Number.isFinite(point)) return { ok: false, message: 'Enter a finite value for x approaching a.' }
      const samples = [1e-2, 1e-3, 1e-4, 1e-5, 1e-6].flatMap((delta) => [-delta, delta]).map((delta) => {
        try { return evaluate(expression, point + delta) } catch { return null }
      }).filter((value): value is number => value !== null && Number.isFinite(value))
      if (samples.length < 4) return { ok: false, message: 'Could not evaluate enough nearby points; check for a pole or unsupported domain.' }
      const answer = samples.slice(-4).reduce((sum, value) => sum + value, 0) / Math.min(4, samples.slice(-4).length)
      const convergence = samples.slice(-4).every((value) => Math.abs(value - answer) < 1e-3 * Math.max(1, Math.abs(answer)))
      if (!convergence) return { ok: false, message: 'Nearby values do not appear to converge to a finite two-sided limit.' }
      const check = verifyLimit(input, point, answer)
      return { ok: check.passed, answer: String(Number(answer.toPrecision(8))), steps: [`Sample from both sides of x = ${point}.`, `Approximate limit: ${answer}.`, check.message], message: check.passed ? undefined : 'Limit estimate did not pass the independent check.' }
    }
  }
}

export function handleWorkerRequest(request: WorkerRequest): WorkerResponse {
  switch (request.kind) {
    case 'verify': return { kind: 'verify', result: verifyAnswer(request.problem, request.answer) }
    case 'calculate': {
      try { return { kind: 'calculate', result: calculate(request.operation, request.expression, request.point) } }
      catch (error) { return { kind: 'calculate', result: { ok: false, message: error instanceof Error ? error.message : 'Calculation failed.' } } }
    }
    case 'submit': {
      const result = request.topic === 'integral'
        ? verifyPrimitive(request.answer, request.expression)
        : verifyDerivative(request.expression, request.answer)
      return { kind: 'submit', result: { accepted: result.passed, message: result.passed ? `Auto-check passed: ${result.checksPassed} numeric samples matched.` : result.message } }
    }
    case 'generate': {
      const problem = generateParametricProblem(request.topic, request.seed)
      if (!verifyProblem(problem).passed || problem.solution.some((step) => !verifyClaim(step.verification).passed)) throw new Error('Generated problem failed its verification and was not published.')
      return { kind: 'generate', problem }
    }
  }
}

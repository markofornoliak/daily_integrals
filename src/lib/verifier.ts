import { evaluate, parseExpression } from '../cas/ast'
import { normalizeLogicAnswer, parseLogic, truthTable } from '../cas/logic'
import type { Problem, VerificationClaim, VerificationResult } from '../data/types'

export interface NumericCheck {
  passed: boolean
  checksPassed: number
  checksAttempted: number
  message: string
}

function hashSeed(text: string): number {
  let hash = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function randomGenerator(seed: number): () => number {
  let state = seed >>> 0 || 1
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function randomPoints(seed: number | string, count: number): number[] {
  const random = randomGenerator(typeof seed === 'string' ? hashSeed(seed) : seed)
  const points: number[] = []
  while (points.length < count) {
    const value = random() * 7.2 - 3.6
    if (Math.abs(value) < 0.12) continue
    points.push(value)
  }
  return points
}

function closeEnough(actual: number, expected: number, tolerance = 2e-5): boolean {
  return Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(actual), Math.abs(expected))
}

function safeEvaluate(expression: ReturnType<typeof parseExpression>, x: number): number | null {
  try {
    const value = evaluate(expression, x)
    return Number.isFinite(value) ? value : null
  } catch {
    return null
  }
}

export function numericDerivative(expression: ReturnType<typeof parseExpression>, x: number): number | null {
  const h = 1e-5 * Math.max(1, Math.abs(x))
  const left = safeEvaluate(expression, x - h)
  const right = safeEvaluate(expression, x + h)
  if (left === null || right === null) return null
  const result = (right - left) / (2 * h)
  return Number.isFinite(result) ? result : null
}

function compareAtPoints(
  seed: string,
  test: (x: number) => { actual: number; expected: number } | null,
  tolerance: number,
  requested = 24,
): NumericCheck {
  let attempted = 0
  let matches = 0
  for (const x of randomPoints(seed, 100)) {
    if (attempted >= requested) break
    const pair = test(x)
    if (!pair) continue
    attempted += 1
    if (closeEnough(pair.actual, pair.expected, tolerance)) matches += 1
  }
  const minimumChecks = Math.max(8, Math.floor(requested * 0.6))
  const ok = attempted >= minimumChecks && matches === attempted
  return {
    passed: ok,
    checksPassed: matches,
    checksAttempted: attempted,
    message: ok
      ? `Matched at ${matches} deterministic random sample points.`
      : attempted < minimumChecks
        ? `Only ${attempted} valid numeric samples; need at least ${minimumChecks}.`
        : `${attempted - matches} of ${attempted} numeric samples did not match.`,
  }
}

export function verifyEquivalent(leftText: string, rightText: string, seed = `${leftText}::${rightText}`): NumericCheck {
  try {
    const left = parseExpression(leftText)
    const right = parseExpression(rightText)
    return compareAtPoints(seed, (x) => {
      const a = safeEvaluate(left, x)
      const b = safeEvaluate(right, x)
      return a === null || b === null ? null : { actual: a, expected: b }
    }, 2e-6)
  } catch (error) {
    return { passed: false, checksPassed: 0, checksAttempted: 0, message: error instanceof Error ? error.message : 'Could not parse an expression.' }
  }
}

export function verifyDerivative(sourceText: string, expectedText: string, seed = `${sourceText}::d::${expectedText}`): NumericCheck {
  try {
    const source = parseExpression(sourceText)
    const expected = parseExpression(expectedText)
    return compareAtPoints(seed, (x) => {
      const derivative = numericDerivative(source, x)
      const answer = safeEvaluate(expected, x)
      return derivative === null || answer === null ? null : { actual: derivative, expected: answer }
    }, 3e-4)
  } catch (error) {
    return { passed: false, checksPassed: 0, checksAttempted: 0, message: error instanceof Error ? error.message : 'Could not verify derivative.' }
  }
}

export function verifyPrimitive(candidateText: string, integrandText: string, seed = `${candidateText}::int::${integrandText}`): NumericCheck {
  try {
    const candidate = parseExpression(candidateText)
    const integrand = parseExpression(integrandText)
    return compareAtPoints(seed, (x) => {
      const derivative = numericDerivative(candidate, x)
      const target = safeEvaluate(integrand, x)
      return derivative === null || target === null ? null : { actual: derivative, expected: target }
    }, 3e-4)
  } catch (error) {
    return { passed: false, checksPassed: 0, checksAttempted: 0, message: error instanceof Error ? error.message : 'Could not verify antiderivative.' }
  }
}

export function verifyLimit(sourceText: string, point: number, expected: number): NumericCheck {
  try {
    const source = parseExpression(sourceText)
    const distances = [1e-2, 3e-3, 1e-3, 3e-4, 1e-4, 3e-5, 1e-5, 3e-6, 1e-6]
    const values: number[] = []
    for (const distance of distances) {
      for (const sign of [-1, 1]) {
        const value = safeEvaluate(source, point + sign * distance)
        if (value !== null) values.push(value)
      }
    }
    const closeValues = values.slice(-4)
    const matching = closeValues.filter((value) => closeEnough(value, expected, 2e-4)).length
    const isLimit = closeValues.length >= 2 && matching >= Math.min(3, closeValues.length)
    return {
      passed: isLimit,
      checksPassed: matching,
      checksAttempted: closeValues.length,
      message: isLimit ? `Both-sided samples approach ${expected}.` : `Nearby values did not converge to ${expected}.`,
    }
  } catch (error) {
    return { passed: false, checksPassed: 0, checksAttempted: 0, message: error instanceof Error ? error.message : 'Could not verify this limit.' }
  }
}

function parseConstant(text: string): number | null {
  try {
    const expression = parseExpression(text.replace(/\s*(?:m\/s|km\/h|m\^?2|m\^?3|kg|N|J|W|Pa|V|A|ohm|Ω|g\/cm\^?3)\s*$/i, ''))
    const hasVariable = (node: typeof expression): boolean => {
      if (node.kind === 'var') return true
      if (node.kind === 'unary') return hasVariable(node.expr)
      if (node.kind === 'func') return hasVariable(node.arg)
      if (node.kind === 'binary') return hasVariable(node.left) || hasVariable(node.right)
      return false
    }
    if (hasVariable(expression)) return null
    return evaluate(expression)
  } catch {
    return null
  }
}

export function verifyNumber(expressionText: string, expected: number): NumericCheck {
  const value = parseConstant(expressionText)
  const passed = value !== null && closeEnough(value, expected, 1e-8)
  return {
    passed,
    checksPassed: passed ? 1 : 0,
    checksAttempted: 1,
    message: passed ? 'The evaluated value matches.' : 'The evaluated value does not match.',
  }
}

export function verifyTruth(formula: string, expected: boolean): NumericCheck {
  try {
    const table = truthTable(parseLogic(formula))
    const passed = table.tautology === expected
    return { passed, checksPassed: passed ? table.values.length : 0, checksAttempted: table.values.length, message: passed ? `Truth-table classification verified across ${table.values.length} rows.` : 'The truth-table classification does not match.' }
  } catch (error) {
    return { passed: false, checksPassed: 0, checksAttempted: 0, message: error instanceof Error ? error.message : 'Could not verify truth table.' }
  }
}

export function verifyClaim(claim: VerificationClaim): NumericCheck {
  switch (claim.kind) {
    case 'equivalent': return verifyEquivalent(claim.left, claim.right)
    case 'derivative': return verifyDerivative(claim.source, claim.expected)
    case 'primitive': return verifyPrimitive(claim.candidate, claim.integrand)
    case 'limit': return verifyLimit(claim.source, claim.point, claim.expected)
    case 'truth': return verifyTruth(claim.formula, claim.expected)
    case 'number': return verifyNumber(claim.expression, claim.expected)
  }
}

export function verifyProblem(problem: Problem): NumericCheck {
  switch (problem.topic) {
    case 'integral': case 'differential':
      return verifyPrimitive(problem.expected, problem.source, problem.id)
    case 'derivative':
      return verifyDerivative(problem.source, problem.expected, problem.id)
    case 'limit':
      return verifyLimit(problem.source, problem.point ?? 0, Number(problem.expected))
    case 'logic': {
      try {
        const table = truthTable(parseLogic(problem.source))
        const expected = problem.expected.trim().toLowerCase() === 'tautology'
        return { passed: table.tautology === expected, checksPassed: table.values.length, checksAttempted: table.values.length, message: table.tautology === expected ? 'Truth table verified.' : 'Truth-table answer does not agree.' }
      } catch (error) {
        return { passed: false, checksPassed: 0, checksAttempted: 0, message: error instanceof Error ? error.message : 'Could not check logic problem.' }
      }
    }
    case 'engineering': {
      const actual = parseConstant(problem.source)
      const expected = parseConstant(problem.expected)
      const passed = actual !== null && expected !== null && closeEnough(actual, expected, 1e-9)
      return { passed, checksPassed: passed ? 1 : 0, checksAttempted: 1, message: passed ? 'Engineering calculation verified.' : 'The engineering calculation does not evaluate to the answer.' }
    }
  }
}

function proportionalRatio(candidateText: string, expectedText: string, seed: string): number | null {
  try {
    const candidate = parseExpression(candidateText)
    const expected = parseExpression(expectedText)
    const ratios: number[] = []
    for (const x of randomPoints(seed, 20)) {
      const a = safeEvaluate(candidate, x)
      const b = safeEvaluate(expected, x)
      if (a === null || b === null || Math.abs(a) < 1e-7) continue
      ratios.push(b / a)
      if (ratios.length >= 8) break
    }
    if (ratios.length < 5) return null
    const mean = ratios.reduce((sum, value) => sum + value, 0) / ratios.length
    return ratios.every((value) => Math.abs(value - mean) < 1e-3 * Math.max(1, Math.abs(mean))) ? mean : null
  } catch {
    return null
  }
}

export function diagnoseAnswer(problem: Problem, answer: string): string {
  if (problem.topic === 'logic') return 'Check the truth table row by row; one counterexample is enough to disprove a tautology.'
  if (problem.topic === 'limit') return 'Try approaching the target from both sides, then simplify any removable factor before substituting.'
  if (problem.topic === 'engineering') return 'Re-check the formula, unit conversion, and whether the requested unit matches your final value.'
  try {
    parseExpression(answer)
    if (problem.topic === 'integral' || problem.topic === 'differential') {
      if (verifyPrimitive(answer, `-(${problem.source})`).passed) {
        return 'Likely sign error: differentiating your result gives the negative of the integrand.'
      }
      if (verifyPrimitive(answer, problem.source).checksAttempted < 8) return 'Check the domain and simplify the expression before differentiating it.'
      return 'Differentiate your proposed antiderivative and compare every term with the integrand. Remember that a family of solutions may include + C.'
    }
    if (verifyEquivalent(`-(${problem.expected})`, answer).passed) return 'Sign error: your expression is the negative of the derivative.'
    const ratio = proportionalRatio(answer, problem.expected, problem.id)
    if (ratio !== null && Math.abs(ratio - 1) > 0.05 && problem.tags.some((tag) => /chain/i.test(tag))) {
      return 'Likely missing chain-rule factor: multiply by the derivative of the inner function.'
    }
    if (problem.tags.some((tag) => /product/i.test(tag))) return 'Likely product-rule omission: differentiate both factors, then add the two cross-products.'
    if (problem.tags.some((tag) => /power/i.test(tag))) return 'Re-check the power rule: bring the exponent down, then reduce the exponent by one.'
  } catch {
    return 'I could not parse that expression yet. Check parentheses, use * for multiplication if needed, and try again.'
  }
  return 'Compare your expression term by term with the verified result; check signs, coefficients, and powers.'
}

export function verifyAnswer(problem: Problem, answer: string): VerificationResult {
  if (!answer.trim()) return { correct: false, message: 'Enter an answer to check.' }
  let check: NumericCheck
  try {
    switch (problem.topic) {
      case 'integral': case 'differential': check = verifyPrimitive(answer, problem.source, problem.id); break
      case 'derivative': check = verifyDerivative(problem.source, answer, problem.id); break
      case 'limit': {
        const number = parseConstant(answer)
        check = number === null
          ? { passed: false, checksPassed: 0, checksAttempted: 0, message: 'Enter a finite number for this limit.' }
          : { passed: closeEnough(number, Number(problem.expected), 2e-4), checksPassed: closeEnough(number, Number(problem.expected), 2e-4) ? 1 : 0, checksAttempted: 1, message: 'Compared with the verified limit value.' }
        break
      }
      case 'logic': {
        const answerBoolean = normalizeLogicAnswer(answer)
        const truth = truthTable(parseLogic(problem.source))
        const expectedBoolean = truth.tautology
        const passed = answerBoolean !== null && answerBoolean === expectedBoolean
        check = { passed, checksPassed: passed ? truth.values.length : 0, checksAttempted: truth.values.length, message: passed ? 'Every truth-table row agrees.' : 'The truth-table classification does not match.' }
        break
      }
      case 'engineering': check = verifyNumber(answer, Number(problem.expected)); break
    }
  } catch (error) {
    check = { passed: false, checksPassed: 0, checksAttempted: 0, message: error instanceof Error ? error.message : 'Could not check this answer.' }
  }
  return check.passed
    ? { correct: true, message: check.message, checksPassed: check.checksPassed }
    : { correct: false, message: check.message, diagnosis: diagnoseAnswer(problem, answer), checksPassed: check.checksPassed }
}

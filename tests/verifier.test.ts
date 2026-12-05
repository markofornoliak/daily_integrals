import { describe, expect, it } from 'vitest'
import { makeProblem, problems, generateParametricProblem } from '../src/data/problems'
import type { Problem, VerificationClaim } from '../src/data/types'
import { parseExpression } from '../src/cas/ast'
import { randomPoints, numericDerivative, verifyAnswer, verifyClaim, verifyDerivative, verifyEquivalent, verifyLimit, verifyNumber, verifyPrimitive, verifyProblem, verifyTruth, diagnoseAnswer } from '../src/lib/verifier'

const partial = (overrides: Partial<Problem> & Pick<Problem, 'topic' | 'source' | 'expected'>): Problem => ({
  id: 'test-problem', slug: 'test-problem', difficulty: 'Medium', title: 'Test', prompt: 'Test prompt', answerLabel: 'Answer', tags: [], technique: 'test', hints: ['a', 'b', 'c'], solution: [], family: 'test', ...overrides,
})

describe('numeric verification primitives', () => {
  it('uses deterministic random points away from zero and numeric central differences', () => {
    expect(randomPoints('seed', 20)).toEqual(randomPoints('seed', 20))
    expect(randomPoints(5, 10).every((x) => x >= -3.6 && x <= 3.6 && Math.abs(x) >= 0.12)).toBe(true)
    expect(randomPoints(0, 5)).toHaveLength(5)
    expect(numericDerivative(parseExpression('x^2'), 3)).toBeCloseTo(6, 5)
    expect(numericDerivative(parseExpression('sqrt(x)'), 0)).toBeNull()
    expect(numericDerivative(parseExpression('sqrt(-x)'), 0)).toBeNull()
  })

  it('accepts equivalent expressions and rejects incorrect or unparsable forms', () => {
    expect(verifyEquivalent('sin(x)^2 + cos(x)^2', '1').passed).toBe(true)
    expect(verifyEquivalent('(x+1)^2', 'x^2+2*x+1').passed).toBe(true)
    expect(verifyEquivalent('x^2', 'x').passed).toBe(false)
    expect(verifyEquivalent('ln(x)', '0').checksAttempted).toBeGreaterThan(0)
    expect(verifyEquivalent('x + @', 'x').passed).toBe(false)
  })

  it('checks derivatives and primitives by numerical differentiation at random points', () => {
    const derivative = verifyDerivative('sin(3*x)', '3*cos(3*x)')
    expect(derivative.passed).toBe(true)
    expect(derivative.checksPassed).toBeGreaterThanOrEqual(14)
    expect(verifyDerivative('sin(3*x)', 'cos(3*x)').passed).toBe(false)
    expect(verifyDerivative('(', 'x').passed).toBe(false)
    expect(verifyDerivative('sqrt(-1)', '0').checksAttempted).toBe(0)
    expect(verifyPrimitive('x^3/3 + 12', 'x^2').passed).toBe(true)
    expect(verifyPrimitive('cos(x)', 'sin(x)').passed).toBe(false)
    expect(verifyPrimitive('sqrt(-x)', 'x').passed).toBe(false)
    expect(verifyPrimitive('sqrt(-1)', 'x').checksAttempted).toBe(0)
    expect(verifyPrimitive('(', 'x').passed).toBe(false)
  })

  it('verifies two-sided limits, finite arithmetic, and complete truth-table classifications', () => {
    expect(verifyLimit('(x^2-1)/(x-1)', 1, 2).passed).toBe(true)
    expect(verifyLimit('sin(4*x)/x', 0, 4).passed).toBe(true)
    expect(verifyLimit('sin(x)/x', 0, 4).passed).toBe(false)
    expect(verifyLimit('1/(x-2)', 2, 10).passed).toBe(false)
    expect(verifyLimit('x+@', 0, 0).passed).toBe(false)
    expect(verifyNumber('2*(3+4)', 14).passed).toBe(true)
    expect(verifyNumber('14 V', 14).passed).toBe(true)
    expect(verifyNumber('-14 kg', -14).passed).toBe(true)
    expect(verifyNumber('sin(0)', 0).passed).toBe(true)
    expect(verifyNumber('x+1', 3).passed).toBe(false)
    expect(verifyNumber('1/0', 1).passed).toBe(false)
    expect(verifyNumber('twelve', 12).passed).toBe(false)
    expect(verifyTruth('p | !p', true).passed).toBe(true)
    expect(verifyTruth('p -> q', false).passed).toBe(true)
    expect(verifyTruth('p | !p', false).passed).toBe(false)
    expect(verifyTruth('p @ q', true).passed).toBe(false)
  })

  it('dispatches every claim kind and verifies each topic in a problem record', () => {
    const claims: VerificationClaim[] = [
      { kind: 'equivalent', left: 'x^2', right: 'x*x' },
      { kind: 'derivative', source: 'x^3', expected: '3*x^2' },
      { kind: 'primitive', candidate: 'x^3/3', integrand: 'x^2' },
      { kind: 'limit', source: 'x^2', point: 2, expected: 4 },
      { kind: 'truth', formula: 'p | !p', expected: true },
      { kind: 'number', expression: '2+3', expected: 5 },
    ]
    for (const claim of claims) expect(verifyClaim(claim).passed).toBe(true)
    expect(verifyProblem(makeProblem('integral', 0)).passed).toBe(true)
    expect(verifyProblem(makeProblem('derivative', 17)).passed).toBe(true)
    expect(verifyProblem(makeProblem('limit', 1)).passed).toBe(true)
    expect(verifyProblem(partial({ topic: 'limit', source: 'x', expected: '0' })).passed).toBe(true)
    expect(verifyProblem(makeProblem('differential', 2)).passed).toBe(true)
    expect(verifyProblem(makeProblem('logic', 3)).passed).toBe(true)
    expect(verifyProblem(makeProblem('engineering', 6)).passed).toBe(true)
    expect(verifyProblem(partial({ topic: 'integral', source: 'x', expected: 'x' })).passed).toBe(false)
    expect(verifyProblem(partial({ topic: 'logic', source: 'p @ q', expected: 'tautology' })).passed).toBe(false)
    expect(verifyProblem(partial({ topic: 'engineering', source: 'not numeric', expected: '4' })).passed).toBe(false)
    expect(verifyProblem(partial({ topic: 'engineering', source: '2+2', expected: 'not numeric' })).passed).toBe(false)
    expect(problems.length).toBeGreaterThanOrEqual(318)
  })
})

describe('runtime answer checking and misconception diagnosis', () => {
  it('accepts constants, alternate derivative forms, numerical limits, logic, and units', () => {
    const integral = makeProblem('integral', 1)
    expect(verifyAnswer(integral, `${integral.expected} + 8`).correct).toBe(true)
    const derivative = makeProblem('derivative', 17)
    expect(verifyAnswer(derivative, derivative.expected.replaceAll(' ', '')).correct).toBe(true)
    const limit = makeProblem('limit', 1)
    expect(verifyAnswer(limit, limit.expected).correct).toBe(true)
    const logic = makeProblem('logic', 0)
    expect(verifyAnswer(logic, 'yes').correct).toBe(true)
    const notTautology = makeProblem('logic', 3)
    expect(verifyAnswer(notTautology, 'no').correct).toBe(true)
    const engineering = makeProblem('engineering', 1)
    expect(verifyAnswer(engineering, `${engineering.expected} V`).correct).toBe(true)
    expect(verifyAnswer(derivative, '').correct).toBe(false)
    expect(verifyAnswer(partial({ topic: 'limit', source: 'x', expected: '1', point: 1 }), 'not a number').message).toMatch(/finite number/i)
    expect(verifyAnswer(partial({ topic: 'limit', source: 'x', expected: '1', point: 1 }), '0').correct).toBe(false)
    expect(verifyAnswer(partial({ topic: 'logic', source: 'p @ q', expected: 'tautology' }), 'yes').correct).toBe(false)
    expect(verifyAnswer(partial({ topic: 'engineering', source: '2*3', expected: '6' }), '7').correct).toBe(false)
  })

  it('names likely sign, chain-rule, product-rule, and generic mistakes', () => {
    const sinIntegral = makeProblem('integral', 1)
    expect(diagnoseAnswer(sinIntegral, 'cos(x)')).toMatch(/sign error/i)
    const chain = makeProblem('derivative', 17)
    const missingFactor = chain.source.startsWith('exp(') ? chain.source : 'exp(3*x)'
    const chainProblem = chain.source.startsWith('exp(') ? chain : partial({ topic: 'derivative', source: 'exp(3*x)', expected: '3*exp(3*x)', tags: ['chain rule'] })
    expect(diagnoseAnswer(chainProblem, missingFactor)).toMatch(/chain-rule factor/i)
    const product = partial({ topic: 'derivative', source: 'x*sin(x)', expected: 'sin(x)+x*cos(x)', tags: ['product rule'] })
    expect(diagnoseAnswer(product, 'cos(x)')).toMatch(/product-rule omission/i)
    expect(diagnoseAnswer(partial({ topic: 'derivative', source: 'x^2', expected: '2*x', tags: [] }), '3*x')).toMatch(/compare/i)
    expect(diagnoseAnswer(partial({ topic: 'derivative', source: 'x^3', expected: '3*x^2', tags: ['power rule'] }), 'x')).toMatch(/power rule/i)
    expect(diagnoseAnswer(partial({ topic: 'derivative', source: 'sin(x)', expected: 'cos(x)', tags: [] }), '-cos(x)')).toMatch(/sign error/i)
    expect(diagnoseAnswer(partial({ topic: 'integral', source: 'sqrt(x-3.599999)', expected: 'x' }), 'x')).toMatch(/domain/i)
    expect(diagnoseAnswer(chainProblem, 'not an expression')).toMatch(/could not parse/i)
    expect(diagnoseAnswer(partial({ topic: 'derivative', source: 'x', expected: '@', tags: [] }), 'x')).toMatch(/compare/i)
    expect(diagnoseAnswer(chainProblem, '0')).toMatch(/compare/i)
    expect(diagnoseAnswer(partial({ topic: 'integral', source: 'x', expected: 'x^2/2' }), 'sqrt(-1)')).toMatch(/domain/i)
    expect(diagnoseAnswer(partial({ topic: 'limit', source: 'x', expected: '1', point: 1 }), '0')).toMatch(/both sides/i)
    expect(diagnoseAnswer(partial({ topic: 'logic', source: 'p -> q', expected: 'not a tautology' }), 'yes')).toMatch(/truth table/i)
    expect(diagnoseAnswer(partial({ topic: 'engineering', source: '2*3', expected: '6' }), '5')).toMatch(/unit conversion/i)
  })
})

describe('parameterized family safety', () => {
  it.each(['integral', 'derivative', 'limit', 'differential', 'logic', 'engineering'] as const)('generates and verifies a %s variant before use', (topic) => {
    const problem = generateParametricProblem(topic, 12345)
    expect(verifyProblem(problem).passed).toBe(true)
    expect(problem.id).toContain('-family-')
    expect(problem.solution).toHaveLength(3)
  })
})

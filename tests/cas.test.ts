import { describe, expect, it } from 'vitest'
import { evaluate, formatNumber, func, parseExpression, simplify, toExpressionString, toLatex, unary, variable, type Expr } from '../src/cas/ast'
import { derivativeAsString, differentiate, expand, evaluateConstantExpression, hasZeroSlope, integralAsString, integrate, isConstantExpression, isFunctionName, numericallyEvaluatesTo, parseAndDifferentiate, parseAndExpand, parseAndIntegrate, UnsupportedIntegrationError } from '../src/cas/cas'
import { evaluateLogic, logicVariables, normalizeLogicAnswer, parseLogic, truthTable } from '../src/cas/logic'

const value = (input: string, x = 0) => evaluate(parseExpression(input), x)
const derivativeValue = (input: string, x: number) => evaluate(differentiate(parseExpression(input)), x)

describe('expression parser, evaluator, and printer', () => {
  it('handles precedence, implicit products, constants, and right-associative powers', () => {
    expect(value('2x + 3(x + 1)', 2)).toBe(13)
    expect(value('2sin(pi/2)', 4)).toBeCloseTo(2)
    expect(value('x^2^3', 2)).toBe(256)
    expect(value('t + pi - e', 3)).toBeCloseTo(3 + Math.PI - Math.E)
    expect(value('-x^2', 3)).toBe(-9)
    expect(value('2.5e2')).toBe(250)
  })

  it('parses supported functions and evaluates real values', () => {
    expect(value('sin(pi/2)')).toBeCloseTo(1)
    expect(value('cos(0)')).toBe(1)
    expect(value('tan(0)')).toBe(0)
    expect(value('exp(0)')).toBe(1)
    expect(value('ln(e)')).toBeCloseTo(1)
    expect(value('log(e)')).toBeCloseTo(1)
    expect(value('sqrt(9)')).toBe(3)
    expect(value('abs(-4)')).toBe(4)
    expect(value('atan(1)')).toBeCloseTo(Math.PI / 4)
  })

  it('rejects malformed input, unknown names, and non-real evaluations', () => {
    expect(() => parseExpression('')).toThrow(/enter an expression/i)
    expect(() => parseExpression('x @ 2')).toThrow(/unexpected input/i)
    expect(() => parseExpression('x +')).toThrow(/unexpected end/i)
    expect(() => parseExpression('(x + 1')).toThrow(/closing parenthesis/i)
    expect(() => parseExpression('sin x')).toThrow(/parentheses/i)
    expect(() => parseExpression('foo(x)')).toThrow(/unknown symbol/i)
    expect(() => evaluate(parseExpression('1/0'))).toThrow(/undefined/i)
    expect(() => value('ln(-1)')).toThrow(/undefined/i)
    expect(() => value('sqrt(-1)')).toThrow(/undefined/i)
  })

  it('normalizes integration constants and prints safe expression and LaTeX forms', () => {
    expect(value('x^2 + C', 2)).toBe(4)
    expect(toExpressionString(parseExpression('x*(x + 1)'))).toBe('x * (x + 1)')
    expect(toExpressionString(parseExpression('-(x^2)'))).toContain('-')
    expect(toLatex(parseExpression('sin(x)/2 + x^3'))).toContain('\\frac')
    expect(toLatex(parseExpression('sqrt(x)'))).toContain('\\sqrt')
    expect(formatNumber(2)).toBe('2')
    expect(formatNumber(-0)).toBe('0')
    expect(formatNumber(1 / 3)).toBe('0.33333333')
  })

  it('simplifies safe numeric identities without crossing undefined domains', () => {
    const examples: [string, string][] = [
      ['0+x', 'x'], ['x+0', 'x'], ['x-0', 'x'], ['0-x', '-x'], ['0*x', '0'],
      ['1*x', 'x'], ['x*1', 'x'], ['-1*x', '-x'], ['x*-1', '-x'], ['0/x', '0'],
      ['x/1', 'x'], ['x/-1', '-x'], ['x^0', '1'], ['x^1', 'x'], ['1^x', '1'],
      ['--x', 'x'], ['-(-2)', '2'], ['2+3', '5'], ['sin(0)', '0'],
    ]
    for (const [input, expected] of examples) expect(toExpressionString(simplify(parseExpression(input)))).toBe(expected)
    expect(toExpressionString(simplify(parseExpression('1/0')))).toContain('/')
    expect(toExpressionString(simplify(parseExpression('0^0')))).toBe('1')
  })
})

describe('symbolic differentiation', () => {
  it('covers constants, powers, unary signs, sums, products, quotients, and general powers', () => {
    expect(toExpressionString(differentiate(parseExpression('5')))).toBe('0')
    expect(derivativeValue('x', 2)).toBe(1)
    expect(toExpressionString(differentiate(variable('y')))).toBe('0')
    expect(derivativeValue('-x^3', 2)).toBeCloseTo(-12)
    expect(derivativeValue('x^3 + 2*x', 2)).toBeCloseTo(14)
    expect(derivativeValue('x*sin(x)', 0.7)).toBeCloseTo(Math.sin(0.7) + 0.7 * Math.cos(0.7))
    expect(derivativeValue('(x^2+1)/x', 2)).toBeCloseTo(0.75)
    expect(derivativeValue('x^x', 2)).toBeCloseTo(4 * (Math.log(2) + 1))
  })

  it('covers every supported function and the chain rule', () => {
    expect(derivativeValue('sin(3*x)', 0.4)).toBeCloseTo(3 * Math.cos(1.2))
    expect(derivativeValue('cos(2*x)', 0.4)).toBeCloseTo(-2 * Math.sin(0.8))
    expect(derivativeValue('tan(x)', 0.3)).toBeCloseTo(1 / Math.cos(0.3) ** 2)
    expect(derivativeValue('exp(2*x)', 0.4)).toBeCloseTo(2 * Math.exp(0.8))
    expect(derivativeValue('ln(3*x)', 1)).toBeCloseTo(1)
    expect(derivativeValue('log(x)', 2)).toBeCloseTo(0.5)
    expect(derivativeValue('sqrt(x)', 4)).toBeCloseTo(0.25)
    expect(derivativeValue('abs(x)', 3)).toBeCloseTo(1)
    expect(derivativeValue('atan(x)', 2)).toBeCloseTo(0.2)
    expect(derivativeValue('sin(4)', 2)).toBeCloseTo(0)
  })
})

describe('bounded integration and expansion', () => {
  it('integrates powers, constants, sums, scalar multiples, and x^-1', () => {
    expect(toExpressionString(integrate(parseExpression('5')))).toBe('5 * x')
    expect(value(toExpressionString(integrate(parseExpression('x^2'))), 2)).toBeCloseTo(8 / 3)
    expect(value(toExpressionString(integrate(parseExpression('x^-1'))), 2)).toBeCloseTo(Math.log(2))
    expect(value(toExpressionString(integrate(parseExpression('3*x^2 + 2*x'))), 2)).toBeCloseTo(12)
    expect(value(toExpressionString(integrate(parseExpression('-x'))), 2)).toBeCloseTo(-2)
    expect(value(toExpressionString(integrate(parseExpression('x^2 - x'))), 2)).toBeCloseTo(2 / 3)
    expect(value(toExpressionString(integrate(parseExpression('x*2'))), 2)).toBeCloseTo(4)
    expect(() => integrate(variable('y'))).toThrow(UnsupportedIntegrationError)
    expect(() => integrate(func('sin', variable('y')))).toThrow(UnsupportedIntegrationError)
    expect(() => integrate(func('sin', unary(parseExpression('2*x'))))).not.toThrow()
  })

  it('integrates affine trig/exponential forms and selected parts patterns', () => {
    const forms: [string, number, number][] = [
      ['sin(3*x + 1)', 0.4, -Math.cos(2.2) / 3],
      ['sin(2*x - 1)', 0.4, -Math.cos(-0.2) / 2],
      ['sin(x/2)', 0.4, -2 * Math.cos(0.2)],
      ['cos(2*x)', 0.4, Math.sin(0.8) / 2],
      ['exp(2*x)', 0.4, Math.exp(0.8) / 2],
      ['tan(2*x)', 0.4, -Math.log(Math.abs(Math.cos(0.8))) / 2],
      ['atan(2*x + 1)', 0.4, ((1.8 * Math.atan(1.8)) - Math.log(1 + 1.8 ** 2) / 2) / 2],
      ['ln(2*x + 1)', 0.4, (1.8 * Math.log(1.8) - 1.8) / 2],
      ['x*sin(x)', 0.4, Math.sin(0.4) - 0.4 * Math.cos(0.4)],
      ['x*exp(x)', 0.4, (0.4 - 1) * Math.exp(0.4)],
    ]
    for (const [input, point, expected] of forms) expect(value(toExpressionString(integrate(parseExpression(input))), point)).toBeCloseTo(expected)
    expect(() => integrate(parseExpression('sqrt(x)'))).toThrow(UnsupportedIntegrationError)
    expect(() => integrate(parseExpression('sin(x^2)'))).toThrow(UnsupportedIntegrationError)
    expect(() => integrate(parseExpression('x*x'))).toThrow(UnsupportedIntegrationError)
    expect(() => integrate(parseExpression('abs(x)'))).toThrow(UnsupportedIntegrationError)
  })

  it('distributes products and expands bounded integer powers', () => {
    expect(toExpressionString(expand(parseExpression('(x+1)*(x+2)')))).toContain('x * x')
    expect(value(toExpressionString(expand(parseExpression('(x+1)^3'))), 2)).toBe(27)
    expect(value(toExpressionString(expand(parseExpression('(x-2)^0'))), 4)).toBe(1)
    expect(value(toExpressionString(expand(parseExpression('(x+1)^9'))), 2)).toBe(19683)
    expect(value(toExpressionString(expand(parseExpression('x*(x+1)'))), 2)).toBe(6)
    expect(value(toExpressionString(expand(parseExpression('-(x+1)'))), 2)).toBe(-3)
    expect(value(toExpressionString(expand(parseExpression('sin(x+1)'))), 2)).toBeCloseTo(Math.sin(3))
    expect(numericallyEvaluatesTo(parseExpression('x-x'), 0)).toBe(true)
    expect(numericallyEvaluatesTo(parseExpression('x'), 1)).toBe(false)
    expect(numericallyEvaluatesTo(parseExpression('ln(x)'), 0)).toBe(false)
  })

  it('covers small public helper guards', () => {
    expect(isFunctionName('sin')).toBe(true)
    expect(isFunctionName('unknown')).toBe(false)
    expect(hasZeroSlope(parseExpression('2+3'))).toBe(true)
    expect(hasZeroSlope(parseExpression('2*x'))).toBe(false)
    expect(isConstantExpression(parseExpression('sin(3)'))).toBe(false)
    expect(isConstantExpression(parseExpression('2+3'))).toBe(true)
    expect(isConstantExpression(parseExpression('-2'))).toBe(true)
    expect(isConstantExpression(parseExpression('2^3'))).toBe(true)
    expect(isConstantExpression(parseExpression('2^x'))).toBe(false)
    expect(evaluateConstantExpression(parseExpression('2+3'))).toBe(5)
    expect(() => evaluateConstantExpression(parseExpression('x'))).toThrow(/constant/i)
    expect(derivativeAsString('x^2')).toContain('x')
    expect(integralAsString('x')).toContain('x')
    expect(parseAndDifferentiate('x^2').kind).toBe('binary')
    expect(parseAndIntegrate('x^2').kind).toBe('binary')
    expect(parseAndExpand('(x+1)^2').kind).toBe('binary')
    expect(hasZeroSlope(variable('y'))).toBe(false)
    const expression: Expr = parseExpression('x')
    expect(expression.kind).toBe('var')
  })
})

describe('propositional logic', () => {
  it('parses precedence, ASCII and Unicode operators, and evaluates assignments', () => {
    const formula = parseLogic('((p & q) -> p)')
    expect(evaluateLogic(formula, { p: true, q: false })).toBe(true)
    expect(evaluateLogic(parseLogic('p ∧ q'), { p: true, q: false })).toBe(false)
    expect(evaluateLogic(parseLogic('p ∨ ¬p'), { p: false })).toBe(true)
    expect(evaluateLogic(parseLogic('p ↔ q'), { p: true, q: true })).toBe(true)
    expect(evaluateLogic(parseLogic('p ⇒ q'), { p: true, q: false })).toBe(false)
    expect(evaluateLogic(parseLogic('p ⇔ q'), { p: false, q: true })).toBe(false)
    expect(logicVariables(parseLogic('(q & p)'))).toEqual(['p', 'q'])
  })

  it('computes tautologies, contradictions, non-tautologies, and normalized answers', () => {
    expect(truthTable(parseLogic('p | !p')).tautology).toBe(true)
    expect(truthTable(parseLogic('p & !p')).contradiction).toBe(true)
    expect(truthTable(parseLogic('p -> q')).tautology).toBe(false)
    expect(normalizeLogicAnswer('It is a tautology.')).toBe(true)
    expect(normalizeLogicAnswer('not a tautology')).toBe(false)
    expect(normalizeLogicAnswer('maybe')).toBeNull()
  })

  it('rejects malformed formulas, absent assignments, and excessive variables', () => {
    expect(() => parseLogic('')).toThrow(/enter a logical/i)
    expect(() => parseLogic('(p & q')).toThrow(/closing parenthesis/i)
    expect(() => parseLogic('p @ q')).toThrow(/unexpected input/i)
    expect(() => parseLogic('p &')).toThrow(/unexpected end/i)
    expect(() => parseLogic('&p')).toThrow(/expected a proposition/i)
    expect(() => parseLogic('p(q)')).toThrow(/unexpected token/i)
    expect(() => evaluateLogic(parseLogic('p'), {})).toThrow(/missing truth value/i)
    const many = Array.from({ length: 13 }, (_, index) => `p${index}`).join(' | ')
    expect(() => truthTable(parseLogic(many))).toThrow(/12 variables/i)
  })
})

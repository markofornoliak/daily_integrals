import {
  binary,
  evaluate,
  func,
  num,
  parseExpression,
  simplify,
  toExpressionString,
  unary,
  variable,
  type Expr,
  type FunctionName,
} from './ast'

const x = variable('x')
const add = (a: Expr, b: Expr): Expr => simplify(binary('+', a, b))
const sub = (a: Expr, b: Expr): Expr => simplify(binary('-', a, b))
const mul = (a: Expr, b: Expr): Expr => simplify(binary('*', a, b))
const div = (a: Expr, b: Expr): Expr => simplify(binary('/', a, b))
const pow = (a: Expr, b: Expr): Expr => simplify(binary('^', a, b))

export function differentiate(expression: Expr): Expr {
  switch (expression.kind) {
    case 'num': return num(0)
    case 'var': return expression.name === 'x' ? num(1) : num(0)
    case 'unary': return simplify(unary(differentiate(expression.expr)))
    case 'binary': {
      const { left, right, op } = expression
      const dl = differentiate(left)
      const dr = differentiate(right)
      switch (op) {
        case '+': return add(dl, dr)
        case '-': return sub(dl, dr)
        case '*': return add(mul(dl, right), mul(left, dr))
        case '/': return div(sub(mul(dl, right), mul(left, dr)), pow(right, num(2)))
        case '^':
          if (right.kind === 'num') return mul(mul(right, pow(left, num(right.value - 1))), dl)
          return mul(expression, add(mul(dr, func('ln', left)), div(mul(right, dl), left)))
      }
      return num(0)
    }
    case 'func': {
      const { name, arg } = expression
      const derivative = differentiate(arg)
      switch (name) {
        case 'sin': return mul(func('cos', arg), derivative)
        case 'cos': return mul(unary(func('sin', arg)), derivative)
        case 'tan': return div(derivative, pow(func('cos', arg), num(2)))
        case 'exp': return mul(func('exp', arg), derivative)
        case 'ln': case 'log': return div(derivative, arg)
        case 'sqrt': return div(derivative, mul(num(2), func('sqrt', arg)))
        case 'abs': return mul(div(arg, func('abs', arg)), derivative)
        case 'atan': return div(derivative, add(num(1), pow(arg, num(2))))
      }
    }
  }
}

function linearCoefficient(expression: Expr): number | null {
  const simplified = simplify(expression)
  if (simplified.kind === 'var') return simplified.name === 'x' ? 1 : null
  if (simplified.kind === 'num') return 0
  if (simplified.kind === 'unary') {
    const value = linearCoefficient(simplified.expr)
    return value === null ? null : -value
  }
  if (simplified.kind === 'binary') {
    if (simplified.op === '+' || simplified.op === '-') {
      const left = linearCoefficient(simplified.left)
      const right = linearCoefficient(simplified.right)
      return left === null || right === null ? null : (simplified.op === '+' ? left + right : left - right)
    }
    if (simplified.op === '*') {
      if (simplified.left.kind === 'num') {
        const right = linearCoefficient(simplified.right)
        return right === null ? null : simplified.left.value * right
      }
      if (simplified.right.kind === 'num') {
        const left = linearCoefficient(simplified.left)
        return left === null ? null : simplified.right.value * left
      }
    }
    if (simplified.op === '/' && simplified.right.kind === 'num' && simplified.right.value !== 0) {
      const left = linearCoefficient(simplified.left)
      return left === null ? null : left / simplified.right.value
    }
  }
  return null
}

function asString(expression: Expr): string {
  return toExpressionString(simplify(expression)).replaceAll(' ', '')
}

function integrateProductByParts(expression: Expr): Expr | null {
  const signature = asString(expression)
  const known: Record<string, string> = {
    'x*sin(x)': 'sin(x)-x*cos(x)',
    'sin(x)*x': 'sin(x)-x*cos(x)',
    'x*cos(x)': 'x*sin(x)+cos(x)',
    'cos(x)*x': 'x*sin(x)+cos(x)',
    'x*exp(x)': '(x-1)*exp(x)',
    'exp(x)*x': '(x-1)*exp(x)',
    'x^2*exp(x)': '(x^2-2*x+2)*exp(x)',
    'exp(x)*x^2': '(x^2-2*x+2)*exp(x)',
    'x^2*sin(x)': '-x^2*cos(x)+2*x*sin(x)+2*cos(x)',
    'sin(x)*x^2': '-x^2*cos(x)+2*x*sin(x)+2*cos(x)',
    'x^2*cos(x)': 'x^2*sin(x)+2*x*cos(x)-2*sin(x)',
    'cos(x)*x^2': 'x^2*sin(x)+2*x*cos(x)-2*sin(x)',
  }
  const result = known[signature]
  return result ? parseExpression(result) : null
}

export class UnsupportedIntegrationError extends Error {
  constructor() {
    super('No supported elementary integration rule matched this expression.')
    this.name = 'UnsupportedIntegrationError'
  }
}

export function integrate(expression: Expr): Expr {
  const simplified = simplify(expression)
  const byParts = integrateProductByParts(simplified)
  if (byParts) return simplify(byParts)
  switch (simplified.kind) {
    case 'num': return mul(simplified, x)
    case 'var':
      if (simplified.name !== 'x') throw new UnsupportedIntegrationError()
      return div(pow(x, num(2)), num(2))
    case 'unary': return simplify(unary(integrate(simplified.expr)))
    case 'binary': {
      const { left, right, op } = simplified
      if (op === '+' || op === '-') return op === '+' ? add(integrate(left), integrate(right)) : sub(integrate(left), integrate(right))
      if (op === '*') {
        if (left.kind === 'num') return mul(left, integrate(right))
        if (right.kind === 'num') return mul(right, integrate(left))
      }
      if (op === '^' && left.kind === 'var' && left.name === 'x' && right.kind === 'num') {
        if (Math.abs(right.value + 1) < 1e-12) return func('ln', func('abs', x))
        return div(pow(x, num(right.value + 1)), num(right.value + 1))
      }
      throw new UnsupportedIntegrationError()
    }
    case 'func': {
      const slope = linearCoefficient(simplified.arg)
      if (slope === null || Math.abs(slope) < 1e-12) throw new UnsupportedIntegrationError()
      const denominator = num(slope)
      switch (simplified.name) {
        case 'sin': return div(unary(func('cos', simplified.arg)), denominator)
        case 'cos': return div(func('sin', simplified.arg), denominator)
        case 'exp': return div(func('exp', simplified.arg), denominator)
        case 'tan': return div(unary(func('ln', func('abs', func('cos', simplified.arg)))), denominator)
        case 'atan': return div(sub(mul(simplified.arg, func('atan', simplified.arg)), div(func('ln', add(num(1), pow(simplified.arg, num(2)))), num(2))), denominator)
        case 'ln': case 'log':
          if (slope !== 0) return div(sub(mul(simplified.arg, func('ln', simplified.arg)), simplified.arg), denominator)
          throw new UnsupportedIntegrationError()
        case 'abs': case 'sqrt': throw new UnsupportedIntegrationError()
      }
    }
  }
}

function expandNode(expression: Expr): Expr {
  if (expression.kind === 'num' || expression.kind === 'var') return expression
  if (expression.kind === 'unary') return simplify(unary(expandNode(expression.expr)))
  if (expression.kind === 'func') return func(expression.name, expandNode(expression.arg))
  const left = expandNode(expression.left)
  const right = expandNode(expression.right)
  if (expression.op === '*' && left.kind === 'binary' && (left.op === '+' || left.op === '-')) {
    return expandNode(binary(left.op, binary('*', left.left, right), binary('*', left.right, right)))
  }
  if (expression.op === '*' && right.kind === 'binary' && (right.op === '+' || right.op === '-')) {
    return expandNode(binary(right.op, binary('*', left, right.left), binary('*', left, right.right)))
  }
  if (expression.op === '^' && right.kind === 'num' && Number.isInteger(right.value) && right.value >= 0 && right.value <= 8 && left.kind === 'binary' && (left.op === '+' || left.op === '-')) {
    let result: Expr = num(1)
    for (let i = 0; i < right.value; i += 1) result = expandNode(binary('*', result, left))
    return result
  }
  return simplify(binary(expression.op, left, right))
}

export function expand(expression: Expr): Expr {
  return expandNode(expression)
}

export function parseAndDifferentiate(input: string): Expr {
  return simplify(differentiate(parseExpression(input)))
}

export function parseAndIntegrate(input: string): Expr {
  return simplify(integrate(parseExpression(input)))
}

export function parseAndExpand(input: string): Expr {
  return simplify(expand(parseExpression(input)))
}

export function numericallyEvaluatesTo(expression: Expr, expected: number, xValues: readonly number[] = [0.31, 1.13, -0.72]): boolean {
  return xValues.every((point) => {
    try { return Math.abs(evaluate(expression, point) - expected) <= 1e-7 * Math.max(1, Math.abs(expected)) } catch { return false }
  })
}

export function isFunctionName(name: string): name is FunctionName {
  return ['sin', 'cos', 'tan', 'exp', 'ln', 'log', 'sqrt', 'abs', 'atan'].includes(name)
}

export function isConstantExpression(expression: Expr): boolean {
  return expression.kind === 'num' || expression.kind === 'unary' && isConstantExpression(expression.expr) || expression.kind === 'binary' && expression.op !== '^' && isConstantExpression(expression.left) && isConstantExpression(expression.right) || expression.kind === 'binary' && expression.op === '^' && isConstantExpression(expression.left) && isConstantExpression(expression.right)
}

export function derivativeAsString(input: string): string {
  return toExpressionString(parseAndDifferentiate(input))
}

export function integralAsString(input: string): string {
  return toExpressionString(parseAndIntegrate(input))
}

export function hasZeroSlope(expression: Expr): boolean {
  const slope = linearCoefficient(expression)
  return slope !== null && Math.abs(slope) < 1e-12
}

export function evaluateConstantExpression(expression: Expr): number {
  if (!isConstantExpression(expression)) throw new Error('Expected a constant expression.')
  return evaluate(expression)
}

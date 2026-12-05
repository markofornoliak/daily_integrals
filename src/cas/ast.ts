export type FunctionName = 'sin' | 'cos' | 'tan' | 'exp' | 'ln' | 'log' | 'sqrt' | 'abs' | 'atan'

export type Expr =
  | { readonly kind: 'num'; readonly value: number }
  | { readonly kind: 'var'; readonly name: string }
  | { readonly kind: 'unary'; readonly op: '-'; readonly expr: Expr }
  | { readonly kind: 'binary'; readonly op: '+' | '-' | '*' | '/' | '^'; readonly left: Expr; readonly right: Expr }
  | { readonly kind: 'func'; readonly name: FunctionName; readonly arg: Expr }

const FUNCTIONS = new Set<FunctionName>(['sin', 'cos', 'tan', 'exp', 'ln', 'log', 'sqrt', 'abs', 'atan'])
const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E }

export class ExpressionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ExpressionError'
  }
}

export const num = (value: number): Expr => ({ kind: 'num', value })
export const variable = (name = 'x'): Expr => ({ kind: 'var', name })
export const unary = (expr: Expr): Expr => ({ kind: 'unary', op: '-', expr })
export const binary = (op: '+' | '-' | '*' | '/' | '^', left: Expr, right: Expr): Expr => ({ kind: 'binary', op, left, right })
export const func = (name: FunctionName, arg: Expr): Expr => ({ kind: 'func', name, arg })

export function cleanExpressionInput(input: string): string {
  return input
    .replace(/\\left|\\right/g, '')
    .replace(/\\cdot|\\times/g, '*')
    .replace(/\\pi/g, 'pi')
    .replace(/[×·]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[−–]/g, '-')
    .replace(/π/g, 'pi')
    .replace(/\b(?:y|f\s*\(\s*x\s*\))\s*=/i, '')
    .replace(/\s*\+\s*(?:C|c|constant)\s*$/i, '')
    .trim()
}

function tokenize(input: string): string[] {
  const cleaned = cleanExpressionInput(input)
  const functionWithoutParens = /\b(sin|cos|tan|exp|ln|log|sqrt|abs|atan)\s+(?!\()/i.exec(cleaned)
  if (functionWithoutParens) throw new ExpressionError(`Write ${functionWithoutParens[1]!.toLowerCase()} with parentheses, for example ${functionWithoutParens[1]!.toLowerCase()}(x).`)
  const source = cleaned.replace(/\s+/g, '')
  if (!source) throw new ExpressionError('Enter an expression first.')
  const tokenPattern = /(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[A-Za-z_]\w*|[()+\-*/^,]/gy
  const tokens: string[] = []
  let cursor = 0
  for (const match of source.matchAll(tokenPattern)) {
    const index = match.index ?? 0
    if (source.slice(cursor, index).trim() !== '') throw new ExpressionError(`Unexpected input near “${source.slice(cursor, index).trim()}”.`)
    tokens.push(match[0])
    cursor = index + match[0].length
  }
  if (source.slice(cursor).trim() !== '') throw new ExpressionError(`Unexpected input near “${source.slice(cursor).trim()}”.`)
  if (tokens.length === 0) throw new ExpressionError('Enter an expression first.')

  const withImplicitProducts: string[] = []
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]!
    const previous = withImplicitProducts.at(-1)
    if (previous !== undefined) {
      const previousCanEnd = /^\d/.test(previous) || previous === ')' || /^[A-Za-z_]\w*$/.test(previous)
      const tokenCanStart = /^\d/.test(token) || token === '(' || /^[A-Za-z_]\w*$/.test(token)
      const functionCall = previous !== undefined && FUNCTIONS.has(previous as FunctionName) && token === '('
      if (previousCanEnd && tokenCanStart && !functionCall) withImplicitProducts.push('*')
    }
    withImplicitProducts.push(token)
  }
  return withImplicitProducts
}

export function parseExpression(input: string): Expr {
  const tokens = tokenize(input)
  let position = 0
  const peek = (): string | undefined => tokens[position]
  const take = (): string => {
    const token = tokens[position]
    if (token === undefined) throw new ExpressionError('Unexpected end of expression.')
    position += 1
    return token
  }

  const parsePrimary = (): Expr => {
    const token = take()
    if (token === '(') {
      const inside = parseAdditive()
      if (peek() !== ')') throw new ExpressionError('Missing closing parenthesis.')
      take()
      return inside
    }
    if (/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(token)) {
      const value = Number(token)
      if (!Number.isFinite(value)) throw new ExpressionError('Numbers must be finite.')
      return num(value)
    }
    if (/^[A-Za-z_]\w*$/.test(token)) {
      const lower = token.toLowerCase()
      if (lower in CONSTANTS) return num(CONSTANTS[lower]!)
      if (FUNCTIONS.has(lower as FunctionName)) {
        if (peek() !== '(') throw new ExpressionError(`Write ${lower} with parentheses, for example ${lower}(x).`)
        take()
        const arg = parseAdditive()
        if (take() !== ')') throw new ExpressionError(`Missing closing parenthesis after ${lower}.`)
        return func(lower as FunctionName, arg)
      }
      if (lower === 'x' || lower === 't') return variable(lower === 't' ? 'x' : 'x')
      throw new ExpressionError(`Unknown symbol “${token}”. Use x, pi, e, or a supported function.`)
    }
    throw new ExpressionError(`Unexpected token “${token}”.`)
  }

  const parsePower = (): Expr => {
    const left = parsePrimary()
    if (peek() === '^') {
      take()
      return binary('^', left, parseUnary())
    }
    return left
  }
  const parseUnary = (): Expr => {
    if (peek() === '+') {
      take()
      return parseUnary()
    }
    if (peek() === '-') {
      take()
      return unary(parseUnary())
    }
    return parsePower()
  }
  const parseMultiplicative = (): Expr => {
    let result = parseUnary()
    while (peek() === '*' || peek() === '/') {
      const op = take() as '*' | '/'
      result = binary(op, result, parseUnary())
    }
    return result
  }
  const parseAdditive = (): Expr => {
    let result = parseMultiplicative()
    while (peek() === '+' || peek() === '-') {
      const op = take() as '+' | '-'
      result = binary(op, result, parseMultiplicative())
    }
    return result
  }

  const result = parseAdditive()
  if (position < tokens.length) throw new ExpressionError(`Unexpected token “${tokens[position]}”.`)
  return result
}

export function evaluate(expression: Expr, x = 0): number {
  let result: number
  switch (expression.kind) {
    case 'num':
      result = expression.value
      break
    case 'var':
      if (expression.name !== 'x') throw new ExpressionError(`Cannot evaluate variable ${expression.name}.`)
      result = x
      break
    case 'unary':
      result = -evaluate(expression.expr, x)
      break
    case 'binary': {
      const left = evaluate(expression.left, x)
      const right = evaluate(expression.right, x)
      switch (expression.op) {
        case '+': result = left + right; break
        case '-': result = left - right; break
        case '*': result = left * right; break
        case '/': result = left / right; break
        case '^': result = left ** right; break
      }
      break
    }
    case 'func': {
      const value = evaluate(expression.arg, x)
      switch (expression.name) {
        case 'sin': result = Math.sin(value); break
        case 'cos': result = Math.cos(value); break
        case 'tan': result = Math.tan(value); break
        case 'exp': result = Math.exp(value); break
        case 'ln': case 'log': result = Math.log(value); break
        case 'sqrt': result = Math.sqrt(value); break
        case 'abs': result = Math.abs(value); break
        case 'atan': result = Math.atan(value); break
      }
      break
    }
  }
  if (!Number.isFinite(result)) throw new ExpressionError('This expression is undefined at the chosen value.')
  return result
}

function precedence(expression: Expr): number {
  if (expression.kind === 'binary') {
    if (expression.op === '+' || expression.op === '-') return 1
    if (expression.op === '*' || expression.op === '/') return 2
    return 4
  }
  if (expression.kind === 'unary') return 3
  return 5
}

function needsParens(child: Expr, parent: Expr, side: 'left' | 'right'): boolean {
  if (parent.kind === 'func') return false
  const childPrec = precedence(child)
  const parentPrec = precedence(parent)
  if (childPrec < parentPrec) return true
  if (childPrec > parentPrec || child.kind !== 'binary' || parent.kind !== 'binary') return false
  if (parent.op === '^') return side === 'left'
  if (side === 'right' && (parent.op === '-' || parent.op === '/')) return true
  if (side === 'right' && parent.op === '*' && child.op === '/') return true
  if (side === 'right' && parent.op === '/' && child.op === '*') return true
  return false
}

export function formatNumber(value: number): string {
  if (Object.is(value, -0) || Math.abs(value) < 1e-13) return '0'
  if (Math.abs(value - Math.round(value)) < 1e-12 && Math.abs(value) < 1e12) return String(Math.round(value))
  return Number(value.toPrecision(8)).toString()
}

export function toExpressionString(expression: Expr): string {
  const render = (node: Expr, parent?: Expr, side: 'left' | 'right' = 'left'): string => {
    let text: string
    switch (node.kind) {
      case 'num': text = formatNumber(node.value); break
      case 'var': text = node.name; break
      case 'unary': text = `-${render(node.expr, node, 'right')}`; break
      case 'func': text = `${node.name}(${render(node.arg)})`; break
      case 'binary': {
        const left = render(node.left, node, 'left')
        const right = render(node.right, node, 'right')
        text = `${left} ${node.op} ${right}`
        break
      }
    }
    return parent && needsParens(node, parent, side) ? `(${text})` : text
  }
  return render(expression)
}

function latexNumber(value: number): string {
  if (Object.is(value, -0) || Math.abs(value) < 1e-13) return '0'
  if (Math.abs(value - Math.round(value)) < 1e-12) return String(Math.round(value))
  return formatNumber(value)
}

export function toLatex(expression: Expr): string {
  const render = (node: Expr, parent?: Expr, side: 'left' | 'right' = 'left'): string => {
    let text: string
    switch (node.kind) {
      case 'num': text = latexNumber(node.value); break
      case 'var': text = node.name; break
      case 'unary': text = `-${render(node.expr, node, 'right')}`; break
      case 'func': {
        const name = node.name === 'ln' ? '\\ln' : node.name === 'sqrt' ? '\\sqrt' : node.name === 'atan' ? '\\arctan' : `\\${node.name}`
        text = node.name === 'sqrt' ? `\\sqrt{${render(node.arg)}}` : `${name}\\left(${render(node.arg)}\\right)`
        break
      }
      case 'binary': {
        if (node.op === '/') text = `\\frac{${render(node.left)}}{${render(node.right)}}`
        else if (node.op === '^') text = `${render(node.left, node, 'left')}^{${render(node.right)}}`
        else if (node.op === '*') text = `${render(node.left, node, 'left')}\\,${render(node.right, node, 'right')}`
        else text = `${render(node.left, node, 'left')} ${node.op} ${render(node.right, node, 'right')}`
        break
      }
    }
    return parent && needsParens(node, parent, side) ? `\\left(${text}\\right)` : text
  }
  return render(expression)
}

export function simplify(expression: Expr): Expr {
  if (expression.kind === 'num' || expression.kind === 'var') return expression
  if (expression.kind === 'unary') {
    const child = simplify(expression.expr)
    if (child.kind === 'num') return num(-child.value)
    if (child.kind === 'unary') return simplify(child.expr)
    return unary(child)
  }
  if (expression.kind === 'func') {
    const arg = simplify(expression.arg)
    if (arg.kind === 'num') {
      try { return num(evaluate(func(expression.name, arg), 0)) } catch { return func(expression.name, arg) }
    }
    return func(expression.name, arg)
  }
  const left = simplify(expression.left)
  const right = simplify(expression.right)
  if (left.kind === 'num' && right.kind === 'num') {
    try { return num(evaluate(binary(expression.op, left, right), 0)) } catch { return binary(expression.op, left, right) }
  }
  if (expression.op === '+') {
    if (isZero(left)) return right
    if (isZero(right)) return left
  }
  if (expression.op === '-') {
    if (isZero(right)) return left
    if (isZero(left)) return simplify(unary(right))
  }
  if (expression.op === '*') {
    if (isZero(left) || isZero(right)) return num(0)
    if (isOne(left)) return right
    if (isOne(right)) return left
    if (isNegativeOne(left)) return simplify(unary(right))
    if (isNegativeOne(right)) return simplify(unary(left))
  }
  if (expression.op === '/') {
    if (isZero(left)) return num(0)
    if (isOne(right)) return left
    if (isNegativeOne(right)) return simplify(unary(left))
  }
  if (expression.op === '^') {
    if (isZero(right)) return num(1)
    if (isOne(right)) return left
    if (isOne(left)) return num(1)
  }
  return binary(expression.op, left, right)
}

export const isZero = (expression: Expr): boolean => expression.kind === 'num' && Math.abs(expression.value) < 1e-13
export const isOne = (expression: Expr): boolean => expression.kind === 'num' && Math.abs(expression.value - 1) < 1e-13
const isNegativeOne = (expression: Expr): boolean => expression.kind === 'num' && Math.abs(expression.value + 1) < 1e-13

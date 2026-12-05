export type LogicExpr =
  | { readonly kind: 'atom'; readonly name: string }
  | { readonly kind: 'not'; readonly child: LogicExpr }
  | { readonly kind: 'binary'; readonly op: '&' | '|' | '->' | '<->'; readonly left: LogicExpr; readonly right: LogicExpr }

export class LogicExpressionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LogicExpressionError'
  }
}

export function parseLogic(input: string): LogicExpr {
  const source = input
    .replaceAll('∧', '&').replaceAll('∨', '|').replaceAll('¬', '!')
    .replaceAll('→', '->').replaceAll('↔', '<->').replaceAll('⇒', '->').replaceAll('⇔', '<->')
    .replace(/\s+/g, '')
  const tokenPattern = /<->|->|[()!~&|]|[A-Za-z][A-Za-z0-9_]*/gy
  const tokens: string[] = []
  let cursor = 0
  for (const match of source.matchAll(tokenPattern)) {
    const index = match.index ?? 0
    if (source.slice(cursor, index).trim()) throw new LogicExpressionError(`Unexpected input near “${source.slice(cursor, index).trim()}”.`)
    tokens.push(match[0]!)
    cursor = index + match[0]!.length
  }
  if (source.slice(cursor).trim()) throw new LogicExpressionError(`Unexpected input near “${source.slice(cursor).trim()}”.`)
  if (!tokens.length) throw new LogicExpressionError('Enter a logical proposition.')
  let position = 0
  const peek = (): string | undefined => tokens[position]
  const take = (): string => {
    const value = tokens[position]
    if (value === undefined) throw new LogicExpressionError('Unexpected end of proposition.')
    position += 1
    return value
  }
  const primary = (): LogicExpr => {
    const token = take()
    if (token === '(') {
      const result = equivalence()
      if (peek() !== ')') throw new LogicExpressionError('Missing closing parenthesis.')
      take()
      return result
    }
    if (/^[A-Za-z]/.test(token)) return { kind: 'atom', name: token }
    throw new LogicExpressionError(`Expected a proposition, not “${token}”.`)
  }
  const negation = (): LogicExpr => {
    if (peek() === '!' || peek() === '~') {
      take()
      return { kind: 'not', child: negation() }
    }
    return primary()
  }
  const conjunction = (): LogicExpr => {
    let left = negation()
    while (peek() === '&') {
      take()
      left = { kind: 'binary', op: '&', left, right: negation() }
    }
    return left
  }
  const disjunction = (): LogicExpr => {
    let left = conjunction()
    while (peek() === '|') {
      take()
      left = { kind: 'binary', op: '|', left, right: conjunction() }
    }
    return left
  }
  const implication = (): LogicExpr => {
    const left = disjunction()
    if (peek() === '->') {
      take()
      return { kind: 'binary', op: '->', left, right: implication() }
    }
    return left
  }
  const equivalence = (): LogicExpr => {
    let left = implication()
    while (peek() === '<->') {
      take()
      left = { kind: 'binary', op: '<->', left, right: implication() }
    }
    return left
  }
  const result = equivalence()
  if (position < tokens.length) throw new LogicExpressionError(`Unexpected token “${tokens[position]}”.`)
  return result
}

export function logicVariables(expression: LogicExpr): string[] {
  const found = new Set<string>()
  const visit = (node: LogicExpr): void => {
    if (node.kind === 'atom') found.add(node.name)
    else if (node.kind === 'not') visit(node.child)
    else { visit(node.left); visit(node.right) }
  }
  visit(expression)
  return [...found].sort()
}

export function evaluateLogic(expression: LogicExpr, assignment: Readonly<Record<string, boolean>>): boolean {
  switch (expression.kind) {
    case 'atom': {
      const value = assignment[expression.name]
      if (value === undefined) throw new LogicExpressionError(`Missing truth value for ${expression.name}.`)
      return value
    }
    case 'not': return !evaluateLogic(expression.child, assignment)
    case 'binary': {
      const left = evaluateLogic(expression.left, assignment)
      const right = evaluateLogic(expression.right, assignment)
      switch (expression.op) {
        case '&': return left && right
        case '|': return left || right
        case '->': return !left || right
        case '<->': return left === right
      }
    }
  }
}

export function truthTable(expression: LogicExpr): { variables: string[]; values: boolean[]; tautology: boolean; contradiction: boolean } {
  const variables = logicVariables(expression)
  if (variables.length > 12) throw new LogicExpressionError('Truth tables are limited to 12 variables.')
  const values = Array.from({ length: 2 ** variables.length }, (_, row) => {
    const assignment = Object.fromEntries(variables.map((name, i) => [name, (row & (1 << (variables.length - i - 1))) !== 0]))
    return evaluateLogic(expression, assignment)
  })
  return { variables, values, tautology: values.every(Boolean), contradiction: values.every((value) => !value) }
}

export function normalizeLogicAnswer(answer: string): boolean | null {
  const value = answer.trim().toLowerCase().replace(/[.!?]/g, '').replace(/\s+/g, ' ')
  if (['yes', 'true', 'tautology', 'it is a tautology', 'always true'].includes(value)) return true
  if (['no', 'false', 'not a tautology', 'not tautology', 'not always true', 'no, not a tautology'].includes(value)) return false
  return null
}

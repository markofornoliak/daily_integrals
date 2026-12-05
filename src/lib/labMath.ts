
import { evaluate, parseExpression, type Expr } from '../cas/ast'
import { numericDerivative } from './verifier'

export type XY = { x: number; y: number }
export type Fn = (x: number) => number | null

export function compileFunction(source: string): { expression: Expr; fn: Fn } {
  if (source.length > 180) throw new Error('Use an expression of at most 180 characters.')
  const expression = parseExpression(source)
  return { expression, fn: (x) => {
    try { const y = evaluate(expression, x); return Number.isFinite(y) ? y : null }
    catch { return null }
  } }
}

export function tangentAt(expression: Expr, x: number): { x: number; y: number; slope: number } | null {
  try {
    const y = evaluate(expression, x)
    const slope = numericDerivative(expression, x)
    if (!Number.isFinite(y) || slope === null) return null
    // A centered difference alone gives a false slope at corners such as |x|.
    const h = 1e-5 * Math.max(1, Math.abs(x))
    const left = (y - evaluate(expression, x - h)) / h
    const right = (evaluate(expression, x + h) - y) / h
    if (!Number.isFinite(left) || !Number.isFinite(right) || Math.abs(left - right) > .005 * Math.max(1, Math.abs(left), Math.abs(right))) return null
    return { x, y, slope }
  } catch { return null }
}

export function sampleSegments(fn: Fn, extent: number, samples = 320): XY[][] {
  const segments: XY[][] = []
  let current: XY[] = []
  for (let i = 0; i <= samples; i++) {
    const x = -extent + 2 * extent * i / samples
    const y = fn(x)
    const prev = current.at(-1)
    if (y === null || Math.abs(y) > extent * 2 || (prev && Math.abs(y - prev.y) > extent * .7)) {
      if (current.length > 1) segments.push(current)
      current = []
    }
    if (y !== null && Math.abs(y) <= extent * 2) current.push({ x, y })
  }
  if (current.length > 1) segments.push(current)
  return segments
}

export const AREA_FUNCTIONS = {
  sine: { label: 'sin(x)', fn: Math.sin, primitive: (x: number) => -Math.cos(x) },
  square: { label: 'x² / 4', fn: (x: number) => x*x/4, primitive: (x: number) => x*x*x/12 },
  cubic: { label: 'x³ / 8 − x', fn: (x: number) => x*x*x/8-x, primitive: (x: number) => x*x*x*x/32-x*x/2 },
} as const
export type AreaKind = keyof typeof AREA_FUNCTIONS

export function signedIntegral(kind: AreaKind, a: number, b: number): number {
  const F = AREA_FUNCTIONS[kind].primitive
  return F(b) - F(a)
}

export function midpointSum(fn: (x: number) => number, a: number, b: number, n: number): number {
  if (!Number.isInteger(n) || n < 1 || n > 10000) throw new Error('Invalid subdivision count.')
  const width = (b-a)/n
  let sum = 0
  for (let i = 0; i < n; i++) sum += fn(a + (i+.5)*width)*width
  return sum
}

export type TaylorKind = 'sin' | 'cos' | 'exp'
export function taylor(kind: TaylorKind, degree: number, x: number): number {
  let total = 0
  let term = 1
  for (let k = 0; k <= degree; k++) {
    if (k) term *= x/k
    const coefficient = kind === 'exp' ? 1 : kind === 'sin' ? [0,1,0,-1][k%4]! : [1,0,-1,0][k%4]!
    total += coefficient * term
  }
  return total
}

export type SurfaceKind = 'saddle' | 'paraboloid' | 'wave'
export function surfaceHeight(kind: SurfaceKind, x: number, y: number): number {
  return kind === 'saddle' ? (x*x-y*y)/3 : kind === 'paraboloid' ? (x*x+y*y)/4 : Math.sin(x)*Math.cos(y)
}
export function projectSurface(x: number, y: number, z: number, angle: number, elevation: number): XY {
  const a = angle * Math.PI/180, e = elevation*Math.PI/180
  const u = x*Math.cos(a)-y*Math.sin(a), v = x*Math.sin(a)+y*Math.cos(a)
  return { x: u, y: z*Math.cos(e)-v*Math.sin(e) }
}

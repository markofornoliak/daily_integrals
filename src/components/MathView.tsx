import katex from 'katex'
import 'katex/dist/katex.min.css'
import { useMemo } from 'react'
import { parseExpression, toLatex } from '../cas/ast'

export function MathView({ expression, label }: { expression: string; label?: string }) {
  const rendered = useMemo(() => {
    try {
      const latex = toLatex(parseExpression(expression))
      return katex.renderToString(latex, { throwOnError: false, output: 'htmlAndMathml', strict: 'ignore' })
    } catch {
      return katex.renderToString(`\\text{${expression.replace(/[{}\\]/g, '')}}`, { throwOnError: false, output: 'htmlAndMathml' })
    }
  }, [expression])
  return <span className="math-view" aria-label={label ?? expression} dangerouslySetInnerHTML={{ __html: rendered }} />
}

export function RawMath({ latex, label }: { latex: string; label?: string }) {
  const rendered = useMemo(() => katex.renderToString(latex, { throwOnError: false, output: 'htmlAndMathml', strict: 'ignore' }), [latex])
  return <span className="math-view" aria-label={label ?? latex} dangerouslySetInnerHTML={{ __html: rendered }} />
}

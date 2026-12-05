import { useMemo, useRef, type RefObject } from 'react'
import { MathView } from './MathView'

const keys = [
  { value: 'x', label: 'x' }, { value: 'pi', label: 'π' }, { value: '^', label: 'Power' }, { value: '/', label: 'Fraction bar' },
  { value: 'sin(', label: 'sine' }, { value: 'cos(', label: 'cosine' }, { value: 'exp(', label: 'exponential' }, { value: 'sqrt(', label: 'square root' },
  { value: '(', label: 'Open parenthesis' }, { value: ')', label: 'Close parenthesis' }, { value: '+', label: 'plus' }, { value: '-', label: 'minus' },
  { value: '*', label: 'multiply' }, { value: 'ln(', label: 'natural logarithm' }, { value: '⌫', label: 'Backspace' }, { value: 'clear', label: 'Clear input' },
]

export function MathKeyboard({ value, onChange, inputRef }: { value: string; onChange: (value: string) => void; inputRef?: RefObject<HTMLInputElement | null> }) {
  const localRef = useRef<HTMLInputElement>(null)
  const ref = inputRef ?? localRef
  const preview = useMemo(() => value.trim() || 'x', [value])
  const insert = (key: string) => {
    const input = ref.current
    if (key === 'clear') { onChange(''); input?.focus(); return }
    if (!input) { onChange(`${value}${key === '⌫' ? '' : key}`); return }
    const start = input.selectionStart ?? value.length
    const end = input.selectionEnd ?? value.length
    const next = key === '⌫'
      ? start === end ? `${value.slice(0, Math.max(0, start - 1))}${value.slice(end)}` : `${value.slice(0, start)}${value.slice(end)}`
      : `${value.slice(0, start)}${key}${value.slice(end)}`
    const position = key === '⌫' ? Math.max(0, start - (start === end ? 1 : 0)) : start + key.length
    onChange(next)
    window.requestAnimationFrame(() => {
      input.focus()
      input.setSelectionRange(position, position)
    })
  }
  return <div className="math-keyboard-wrap">
    <div className="math-preview"><span className="eyebrow">LIVE PREVIEW</span><MathView expression={preview} label={`Math preview: ${preview}`} /></div>
    <div className="math-keyboard" aria-label="Math keyboard">
      {keys.map((key) => <button key={key.value} type="button" className={key.value === 'clear' ? 'key key-muted' : 'key'} aria-label={key.label} onClick={() => insert(key.value)}>{key.value}</button>)}
    </div>
  </div>
}

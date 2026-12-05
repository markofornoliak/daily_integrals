export type Topic = 'integral' | 'derivative' | 'limit' | 'differential' | 'logic' | 'engineering'
export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export type VerificationClaim =
  | { kind: 'equivalent'; left: string; right: string }
  | { kind: 'derivative'; source: string; expected: string }
  | { kind: 'primitive'; candidate: string; integrand: string }
  | { kind: 'limit'; source: string; point: number; expected: number }
  | { kind: 'truth'; formula: string; expected: boolean }
  | { kind: 'number'; expression: string; expected: number }

export interface SolutionStep {
  title: string
  explanation: string
  expression: string
  verification: VerificationClaim
}

export interface Problem {
  id: string
  slug: string
  topic: Topic
  difficulty: Difficulty
  title: string
  prompt: string
  source: string
  expected: string
  answerLabel: string
  point?: number
  unit?: string
  tags: string[]
  technique: string
  hints: [string, string, string]
  solution: SolutionStep[]
  family: string
}

export interface VerificationResult {
  correct: boolean
  message: string
  diagnosis?: string
  checksPassed?: number
}

export const TOPICS: readonly Topic[] = ['integral', 'derivative', 'limit', 'differential', 'logic', 'engineering']
export const DIFFICULTIES: readonly Difficulty[] = ['Easy', 'Medium', 'Hard']

export const TOPIC_LABELS: Record<Topic, string> = {
  integral: 'Integrals',
  derivative: 'Derivatives',
  limit: 'Limits',
  differential: 'Differential equations',
  logic: 'Logic',
  engineering: 'Engineering',
}

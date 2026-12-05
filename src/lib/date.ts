import { originalProblems, problems } from '../data/problems'
import { DIFFICULTIES, TOPICS } from '../data/types'
import type { Difficulty, Problem, Topic } from '../data/types'

export const DAY_MS = 86_400_000

export function utcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10)
}

export function addDays(day: string, amount: number): string {
  const date = new Date(`${day}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + amount)
  return utcDateKey(date)
}

export function dayDistance(from: string, to: string): number {
  return Math.round((new Date(`${to}T00:00:00.000Z`).getTime() - new Date(`${from}T00:00:00.000Z`).getTime()) / DAY_MS)
}

function hash(text: string): number {
  let result = 2166136261
  for (let i = 0; i < text.length; i += 1) result = Math.imul(result ^ text.charCodeAt(i), 16777619)
  return result >>> 0
}

export function dailySetForDate(day = utcDateKey()): [Problem, Problem, Problem] {
  const seed = hash(`orbit-daily:${day}`)
  const select = (difficulty: Difficulty, offset: number): Problem => {
    const candidates = originalProblems.filter((problem) => problem.difficulty === difficulty)
    return candidates[(seed + offset * 7919) % candidates.length]!
  }
  return [select('Easy', 1), select('Medium', 2), select('Hard', 3)]
}

// Retain the original three streak challenges and historical IDs.
export function dailyTopicSetForDate(day = utcDateKey()): Problem[] {
  const core = dailySetForDate(day)
  if (day < '2026-12-05') return core
  return TOPICS.flatMap((topic) => DIFFICULTIES.map((difficulty) => {
    const existing = core.find((p) => p.topic === topic && p.difficulty === difficulty)
    if (existing) return existing
    const candidates = problems.filter((p) => p.topic === topic && p.difficulty === difficulty)
    const unique = [...new Map(candidates.map((p) => [p.source, p])).values()]
    return unique[hash(`orbit-topic-v1:${day}:${topic}:${difficulty}`) % unique.length]!
  }))
}

const DIFFICULTY_RATING: Record<Difficulty, number> = { Easy: 850, Medium: 1000, Hard: 1150 }

export function adaptiveProblem(topic: Topic, rating: number, seed: number): Problem {
  const candidates = problems.filter((problem) => problem.topic === topic)
  const target = rating < 925 ? 'Easy' : rating < 1080 ? 'Medium' : 'Hard'
  const filtered = candidates.filter((problem) => problem.difficulty === target)
  return filtered[Math.abs(Math.trunc(seed)) % filtered.length]!
}

export function expectedRating(difficulty: Difficulty): number {
  return DIFFICULTY_RATING[difficulty]
}

export function millisecondsToUtcReset(now = new Date()): number {
  const next = new Date(now)
  next.setUTCHours(24, 0, 0, 0)
  return Math.max(0, next.getTime() - now.getTime())
}

export function formatCountdown(milliseconds: number): string {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remaining = seconds % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`
}

export function formatDay(day: string, options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }): string {
  return new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' }).format(new Date(`${day}T12:00:00.000Z`))
}

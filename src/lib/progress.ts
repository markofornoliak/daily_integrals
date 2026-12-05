import type { Problem, Topic } from '../data/types'
import { adaptiveProblem, dayDistance, dailySetForDate, dailyTopicSetForDate, expectedRating, utcDateKey } from './date'
import type { AppState, AttemptRecord, PlayMode, ReviewItem } from './storage'

export interface AttemptInput {
  problem: Problem
  answer: string
  correct: boolean
  elapsedMs: number
  mode: PlayMode
  dateKey?: string
  now?: number
}

function nextReview(previous: ReviewItem | undefined, correct: boolean, now: number): ReviewItem {
  if (!correct) return { dueAt: now, intervalDays: 0, repetitions: 0, ease: Math.max(1.3, (previous?.ease ?? 2.5) - 0.2), missedAt: previous?.missedAt ?? now }
  const repetitions = (previous?.repetitions ?? 0) + 1
  const ease = Math.max(1.3, Math.min(3, (previous?.ease ?? 2.5) + 0.05))
  const intervalDays = repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.max(1, Math.round((previous?.intervalDays ?? 3) * ease))
  return { dueAt: now + intervalDays * 86_400_000, intervalDays, repetitions, ease, missedAt: previous?.missedAt ?? now }
}

function updateRating(state: AppState, problem: Problem, correct: boolean): AppState['ratings'] {
  const current = state.ratings[problem.topic] ?? 1000
  const expectedScore = 1 / (1 + 10 ** ((expectedRating(problem.difficulty) - current) / 400))
  const score = correct ? 1 : 0
  const updated = Math.max(400, Math.min(2000, current + 24 * (score - expectedScore)))
  return { ...state.ratings, [problem.topic]: Math.round(updated) }
}

function maybeFinishStreak(state: AppState, day: string, completed: string[]): AppState['streak'] {
  const required = dailySetForDate(day).map((problem) => problem.id)
  if (!required.every((id) => completed.includes(id))) return state.streak
  if (state.streak.lastCompletedDate === day) return state.streak
  let current = 1
  let freezeTokens = state.streak.freezeTokens
  if (state.streak.lastCompletedDate) {
    const gap = dayDistance(state.streak.lastCompletedDate, day)
    if (gap === 1) current = state.streak.current + 1
    else if (gap === 2 && freezeTokens > 0) {
      current = state.streak.current + 1
      freezeTokens -= 1
    }
  }
  if (current % 7 === 0) freezeTokens = Math.min(3, freezeTokens + 1)
  return { current, best: Math.max(state.streak.best, current), freezeTokens, lastCompletedDate: day }
}

export function recordAttempt(state: AppState, input: AttemptInput): AppState {
  const now = input.now ?? Date.now()
  const day = input.dateKey ?? utcDateKey(new Date(now))
  const attempt: AttemptRecord = {
    problemId: input.problem.id,
    date: new Date(now).toISOString(),
    mode: input.mode,
    correct: input.correct,
    answer: input.answer.slice(0, 500),
    elapsedMs: Math.max(0, input.elapsedMs),
  }
  const attempts = [...state.attempts, attempt].slice(-10_000)
  const review = { ...state.review }
  if (!input.correct || input.mode === 'review') review[input.problem.id] = nextReview(review[input.problem.id], input.correct, now)
  const techniques = { ...state.techniques }
  for (const tag of input.problem.tags) {
    const previous = techniques[tag] ?? { attempts: 0, correct: 0 }
    techniques[tag] = { attempts: previous.attempts + 1, correct: previous.correct + (input.correct ? 1 : 0) }
  }
  let dailyCompleted = state.dailyCompleted
  let streak = state.streak
  if (input.mode === 'daily' && input.correct && day === utcDateKey() && dailyTopicSetForDate(day).some((problem) => problem.id === input.problem.id)) {
    const completed = [...new Set([...(state.dailyCompleted[day] ?? []), input.problem.id])]
    dailyCompleted = { ...state.dailyCompleted, [day]: completed }
    streak = maybeFinishStreak(state, day, completed)
  }
  return {
    ...state,
    attempts,
    review,
    techniques,
    dailyCompleted,
    streak,
    ratings: updateRating(state, input.problem, input.correct),
  }
}

export function dueReviewIds(state: AppState, now = Date.now()): string[] {
  return Object.entries(state.review)
    .filter(([, item]) => item.dueAt <= now)
    .sort((a, b) => a[1].dueAt - b[1].dueAt)
    .map(([id]) => id)
}

export function techniqueMastery(state: AppState, tag: string): number {
  const record = state.techniques[tag]
  if (!record || record.attempts === 0) return 0
  return Math.round(100 * record.correct / record.attempts)
}

export function pickAdaptiveProblem(state: AppState, topic: Topic, seed: number) {
  return adaptiveProblem(topic, state.ratings[topic] ?? 1000, seed)
}

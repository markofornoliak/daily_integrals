import { describe, expect, it } from 'vitest'
import { dailySetForDate, dailyTopicSetForDate } from '../src/lib/date'
import { TOPICS, DIFFICULTIES } from '../src/data/types'
import { generateParametricProblem } from '../src/data/problems'
import { verifyProblem } from '../src/lib/verifier'

describe('daily edition', () => {
  it('covers all topic and difficulty combinations and keeps the core', () => {
    const day = '2026-12-05'
    const edition = dailyTopicSetForDate(day)
    expect(edition).toHaveLength(18)
    expect(new Set(edition.map(p => p.id)).size).toBe(18)
    for (const topic of TOPICS) for (const difficulty of DIFFICULTIES) expect(edition.filter(p => p.topic === topic && p.difficulty === difficulty)).toHaveLength(1)
    for (const core of dailySetForDate(day)) expect(edition.some(p => p.id === core.id)).toBe(true)
    expect(dailyTopicSetForDate(day)).toEqual(edition)
  })
  it('preserves historical three-problem editions', () => {
    expect(dailyTopicSetForDate('2026-12-04')).toEqual(dailySetForDate('2026-12-04'))
  })
  it('verifies continuous generated limits with different coefficients', () => {
    for (const seed of [0, 1, 2, 5, 6, 11]) expect(verifyProblem(generateParametricProblem('limit', seed)).passed).toBe(true)
  })
})

import type { AppState } from './storage'
import type { Problem } from '../data/types'
import { dailyTopicSetForDate } from './date'
import { withBasePath } from './basePath'

export function spoilerFreeShareText(state: AppState, day: string): string {
  const daily = dailyTopicSetForDate(day)
  const attempts = state.attempts.filter((attempt) => attempt.mode === 'daily' && attempt.date.startsWith(day))
  const symbols = daily.map((problem) => state.dailyCompleted[day]?.includes(problem.id) ? '🟦' : attempts.some((attempt) => attempt.problemId === problem.id) ? '🟨' : '⬜').join('')
  return `ORBIT · ${day}\n${symbols}\nDaily maths, one small orbit at a time.`
}

export function challengeUrl(problem: Problem, base = window.location.origin): string {
  const params = new URLSearchParams({ mode: 'duel' })
  const seed = problem.id.split('-family-')[1]
  if (seed) {
    params.set('seed', String(Number.parseInt(seed, 36)))
    params.set('topic', problem.topic)
  }
  const path = withBasePath(`/play/${encodeURIComponent(problem.slug)}?${params.toString()}`)
  return `${base.replace(/\/$/, '')}${path}`
}

export function downloadShareCard(day: string, progress: string): void {
  const safeProgress = progress.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char] ?? char)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#f4f1e9"/><path d="M0 106H1200M0 520H1200" stroke="#d8d4ca" stroke-width="2"/><circle cx="1000" cy="160" r="122" fill="none" stroke="#dce4fc" stroke-width="2"/><circle cx="1000" cy="160" r="86" fill="none" stroke="#3157d5" stroke-width="3"/><circle cx="1000" cy="160" r="9" fill="#3157d5"/><text x="88" y="86" font-family="Arial,sans-serif" font-size="26" font-weight="700" letter-spacing="7" fill="#3157d5">ORBIT / DAILY MATH</text><text x="88" y="230" font-family="Georgia,serif" font-size="66" fill="#20221f">A little progress,</text><text x="88" y="310" font-family="Georgia,serif" font-size="66" fill="#20221f">every day.</text><text x="88" y="405" font-family="Arial,sans-serif" font-size="34" fill="#3157d5">${safeProgress}</text><text x="88" y="490" font-family="Arial,sans-serif" font-size="22" fill="#6b6d67">${day}  ·  No spoilers, just the streak.</text><text x="88" y="574" font-family="Arial,sans-serif" font-size="18" letter-spacing="4" fill="#6b6d67">ORBIT.MATH</text></svg>`
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const image = new Image()
  image.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 630
    const context = canvas.getContext('2d')
    if (!context) return
    context.drawImage(image, 0, 0)
    canvas.toBlob((png) => {
      if (!png) return
      const downloadUrl = URL.createObjectURL(png)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `orbit-share-${day}.png`
      link.click()
      URL.revokeObjectURL(downloadUrl)
      URL.revokeObjectURL(url)
    }, 'image/png')
  }
  image.onerror = () => URL.revokeObjectURL(url)
  image.src = url
}

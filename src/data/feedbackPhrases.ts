/** Presentation copy only; rotation is local to the current app session. */
export const feedbackPhrases = {
  "correct": [
    "Correct. Do not smile yet. Next one.",
    "Correct. Clean work. Maintain it.",
    "Correct. That is the expected standard.",
    "Correct. Precision first. Continue.",
    "Correct. No loose ends. Move on.",
    "Correct. Keep every line this exact.",
    "Correct. Good. Now repeat that standard.",
    "Correct. The arithmetic survived. Next."
  ],
  "wrong": [
    "Wrong. Again. Slowly this time.",
    "Incorrect. Find the error before trying again.",
    "Wrong. Check every sign and coefficient.",
    "Incorrect. Stop guessing. Show the working.",
    "Wrong. Carelessness costs accuracy. Check again.",
    "Incorrect. Retrace the calculation from the beginning.",
    "Wrong. One careless step ruins the result.",
    "Incorrect. Read the expression properly. Recalculate."
  ],
  "hint": [
    "Hint taken. Think harder before taking another.",
    "A hint. Read it carefully, then work independently.",
    "Hint used. The next step is yours.",
    "Use that hint. Do not waste it.",
    "Hint revealed. Now justify the next line.",
    "One hint. Make the rest of the reasoning count.",
    "Hint taken. Work through it, not around it.",
    "Read the hint. Then calculate, without shortcuts."
  ],
  "lost": [
    "Streak gone. Discipline, not luck. Start again.",
    "The streak expired. Rebuild it today.",
    "Missed practice. Restore the routine, starting now.",
    "The streak is broken. Back to work.",
    "Consistency failed. Begin again. No excuses.",
    "Lost streak. The calendar does not negotiate.",
    "The routine slipped. Restore it with today's work.",
    "Streak broken. One day at a time. Focus."
  ],
  "milestone": [
    "Seven or more days. Finally some discipline. Keep going.",
    "A week or more. Maintain the standard.",
    "Consistency established. Do not become complacent.",
    "A respectable streak. Tomorrow still counts.",
    "The record is growing. Keep the routine.",
    "Good discipline. Do not waste this progress.",
    "The streak holds. Every new day matters.",
    "A solid run. Continue without lowering your standards."
  ],
  "clean": [
    "Mistake-free run. One slip resets it. Focus.",
    "Clean answers in sequence. Keep it exact.",
    "No errors in this run. Maintain that standard.",
    "Accuracy holds. Check the next calculation twice.",
    "Clean work. Do not invite a careless mistake.",
    "The run is intact. Keep every step precise.",
    "No mistakes so far. The next answer matters.",
    "A clean sequence. Stay alert, not satisfied."
  ],
  "hard": [
    "Sit up straight. Pencil ready. No mistakes today.",
    "Hard task. Read twice. Calculate once.",
    "This is demanding. Every step must be justified.",
    "Slow down. The details decide the result.",
    "No guessing. Identify the method before calculating.",
    "Hard problem. Keep the algebra under control.",
    "Expect a trap. Check the assumptions first.",
    "Concentrate. A correct method beats a hurried answer."
  ]
} as const

export type FeedbackEvent = keyof typeof feedbackPhrases
const positions: Partial<Record<FeedbackEvent, number>> = {}

export function nextFeedback(event: FeedbackEvent): string {
  const variants = feedbackPhrases[event]
  const index = positions[event] ?? 0
  positions[event] = (index + 1) % variants.length
  return variants[index]!
}

export const feedbackCopy = {
  hintTitle: 'Work before asking.',
  hintIntro: 'Attempt the problem first. Reveal hints one at a time.',
  unavailable: 'Verification unavailable.',
  dailyIntro: 'Complete the three core challenges. Maintain your streak.',
  cleanLabel: 'mistake-free',
} as const

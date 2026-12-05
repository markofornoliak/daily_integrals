import { problems } from '../src/data/problems.ts'
import { TOPICS, type Difficulty, type Topic } from '../src/data/types.ts'
import { verifyClaim, verifyProblem } from '../src/lib/verifier.ts'

const errors: string[] = []
const ids = new Set<string>()
const topicCounts = new Map<Topic, number>()
const difficultyCounts = new Map<string, number>()

for (const problem of problems) {
  if (ids.has(problem.id)) errors.push(`${problem.id}: duplicate id`)
  ids.add(problem.id)
  topicCounts.set(problem.topic, (topicCounts.get(problem.topic) ?? 0) + 1)
  const key = `${problem.topic}/${problem.difficulty}`
  difficultyCounts.set(key, (difficultyCounts.get(key) ?? 0) + 1)
  const answer = verifyProblem(problem)
  if (!answer.passed) errors.push(`${problem.id}: answer failed — ${answer.message}`)
  for (const [index, step] of problem.solution.entries()) {
    const result = verifyClaim(step.verification)
    if (!result.passed) errors.push(`${problem.id}: step ${index + 1} (“${step.title}”) failed — ${result.message}`)
  }
}

for (const topic of TOPICS) {
  const count = topicCounts.get(topic) ?? 0
  if (count < 40) errors.push(`${topic}: expected at least 40 seeded problems, found ${count}`)
  for (const difficulty of ['Easy', 'Medium', 'Hard'] as Difficulty[]) {
    if ((difficultyCounts.get(`${topic}/${difficulty}`) ?? 0) < 10) errors.push(`${topic}/${difficulty}: expected at least 10 problems`)
  }
}
if (problems.length < 300) errors.push(`Expected at least 300 problems; found ${problems.length}`)

if (errors.length) {
  console.error(`Content verification failed: ${errors.length} issue(s)`)
  for (const error of errors.slice(0, 80)) console.error(`  • ${error}`)
  if (errors.length > 80) console.error(`  … and ${errors.length - 80} more`)
  process.exit(1)
}

const topicSummary = TOPICS.map((topic) => `${topic}: ${topicCounts.get(topic)}`).join(' · ')
console.log(`Verified ${problems.length} problems and ${problems.reduce((sum, problem) => sum + problem.solution.length, 0)} solution steps.`)
console.log(topicSummary)
console.log('Each calculus key was checked with deterministic random-point numeric differentiation; limits, truth tables, and engineering values use topic-appropriate verifiers.')

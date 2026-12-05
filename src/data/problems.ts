import { studyProblems } from './studyProblems'
import { evaluate, parseExpression } from '../cas/ast'
import { TOPICS, type Difficulty, type Problem, type SolutionStep, type Topic, type VerificationClaim } from './types'

const difficultyFor = (index: number): Difficulty => index < 17 ? 'Easy' : index < 34 ? 'Medium' : 'Hard'
const coefficient = (index: number): number => 2 + (index % 4)

interface ExerciseSeed {
  source: string
  expected: string
  title: string
  prompt: string
  tags: string[]
  technique: string
  hints: [string, string, string]
  family: string
  point?: number
  unit?: string
}

function integralSeed(index: number): ExerciseSeed {
  const level = difficultyFor(index)
  const k = coefficient(index)
  if (level === 'Easy') {
    switch (index % 5) {
      case 0: {
        const n = 2 + index % 4
        return { source: `x^${n}`, expected: `x^${n + 1}/${n + 1}`, title: 'A power, one step at a time', prompt: `Find an antiderivative of ${`x^${n}`}.`, tags: ['power rule'], technique: 'Power rule', hints: ['Look for a power of x.', 'Increase the exponent by one.', 'Divide by the new exponent.'], family: 'power-rule' }
      }
      case 1: return { source: 'sin(x)', expected: '-cos(x)', title: 'A familiar sine', prompt: 'Find an antiderivative of sin(x).', tags: ['trigonometric integrals'], technique: 'Reverse chain rule', hints: ['Which familiar function differentiates to sin(x)?', 'The derivative of cos(x) is -sin(x).', 'Use -cos(x) as a primitive.'], family: 'trig-basic' }
      case 2: return { source: 'cos(x)', expected: 'sin(x)', title: 'A familiar cosine', prompt: 'Find an antiderivative of cos(x).', tags: ['trigonometric integrals'], technique: 'Reverse chain rule', hints: ['Recall the derivative of sin(x).', 'It is cos(x).', 'So sin(x) is a primitive.'], family: 'trig-basic' }
      case 3: return { source: 'exp(x)', expected: 'exp(x)', title: 'The self-reproducing exponential', prompt: 'Find an antiderivative of eˣ.', tags: ['exponential integrals'], technique: 'Exponential rule', hints: ['The exponential is its own derivative.', 'Keep the same function.', 'An antiderivative is exp(x).'], family: 'exp-basic' }
      default: return { source: '3*x^2', expected: 'x^3', title: 'A coefficient that cancels', prompt: 'Find an antiderivative of 3x².', tags: ['power rule'], technique: 'Power rule', hints: ['Integrate the power first.', 'The new power is x³/3.', 'The coefficient 3 cancels the denominator.'], family: 'power-rule' }
    }
  }
  if (level === 'Medium') {
    switch (index % 5) {
      case 0: return { source: '2*x^3 - 3*x + 1', expected: 'x^4/2 - 3*x^2/2 + x', title: 'Integrate term by term', prompt: 'Find an antiderivative of 2x³ − 3x + 1.', tags: ['power rule', 'linearity'], technique: 'Linearity + power rule', hints: ['Split the polynomial into three terms.', 'Apply the power rule to each term.', 'Keep the constant term: its primitive is x.'], family: 'polynomial' }
      case 1: return { source: `sin(${k}*x)`, expected: `-cos(${k}*x)/${k}`, title: 'Undo the inner scale', prompt: `Find an antiderivative of sin(${k}x).`, tags: ['u-substitution', 'trigonometric integrals'], technique: 'Reverse chain rule', hints: ['The sine contains an inner function.', 'Its derivative contributes a factor of the inner slope.', `Divide by ${k} to compensate.`], family: 'chain-integral' }
      case 2: return { source: `exp(${k}*x)`, expected: `exp(${k}*x)/${k}`, title: 'Exponential with a scale', prompt: `Find an antiderivative of e^(${k}x).`, tags: ['u-substitution', 'exponential integrals'], technique: 'Reverse chain rule', hints: ['The exponent has slope greater than one.', 'Differentiate exp(kx) to see the extra factor.', `Divide by ${k}.`], family: 'chain-integral' }
      case 3: return { source: `cos(${k}*x)`, expected: `sin(${k}*x)/${k}`, title: 'Scaled cosine', prompt: `Find an antiderivative of cos(${k}x).`, tags: ['u-substitution', 'trigonometric integrals'], technique: 'Reverse chain rule', hints: ['Use the sine as a primitive.', 'Differentiating sin(kx) introduces k.', `Divide by ${k}.`], family: 'chain-integral' }
      default: return { source: '3*x^2 + 2*x', expected: 'x^3 + x^2', title: 'A short polynomial', prompt: 'Find an antiderivative of 3x² + 2x.', tags: ['power rule', 'linearity'], technique: 'Linearity + power rule', hints: ['Treat each term separately.', 'Integrate x² and x.', 'The result is x³ + x², up to a constant.'], family: 'polynomial' }
    }
  }
  switch (index % 4) {
    case 0: return { source: 'x*sin(x)', expected: 'sin(x) - x*cos(x)', title: 'A product that asks for parts', prompt: 'Find an antiderivative of x sin(x).', tags: ['integration by parts'], technique: 'Integration by parts', hints: ['Choose u = x and dv = sin(x) dx.', 'Then du = dx and v = -cos(x).', 'Combine uv − ∫v du.'], family: 'parts-x-trig' }
    case 1: return { source: 'x*exp(x)', expected: '(x - 1)*exp(x)', title: 'A polynomial beside an exponential', prompt: 'Find an antiderivative of x eˣ.', tags: ['integration by parts'], technique: 'Integration by parts', hints: ['Let the polynomial be u.', 'The exponential is its own primitive.', 'One application gives (x − 1)eˣ.'], family: 'parts-x-exp' }
    case 2: return { source: 'x^2*exp(x)', expected: '(x^2 - 2*x + 2)*exp(x)', title: 'A second round of parts', prompt: 'Find an antiderivative of x² eˣ.', tags: ['integration by parts'], technique: 'Repeated integration by parts', hints: ['The polynomial degree drops with each integration by parts.', 'Differentiate x², then x.', 'The coefficients are 1, −2, and 2.'], family: 'parts-x2-exp' }
    default: return { source: '1/(1 + x^2)', expected: 'atan(x)', title: 'A standard rational shape', prompt: 'Find an antiderivative of 1/(1 + x²).', tags: ['inverse trigonometric forms'], technique: 'Recognize a standard form', hints: ['Recall the derivative of arctan(x).', 'It is 1/(1 + x²).', 'Use atan(x).'], family: 'atan-integral' }
  }
}

function derivativeSeed(index: number): ExerciseSeed {
  const level = difficultyFor(index)
  const k = coefficient(index)
  if (level === 'Easy') {
    switch (index % 5) {
      case 0: {
        const n = 2 + index % 4
        return { source: `x^${n}`, expected: `${n}*x^${n - 1}`, title: 'Power rule, clean and simple', prompt: `Differentiate x^${n}.`, tags: ['power rule'], technique: 'Power rule', hints: ['Bring the exponent down.', 'Reduce the exponent by one.', `The result is ${n}x^${n - 1}.`], family: 'power-rule' }
      }
      case 1: return { source: 'sin(x)', expected: 'cos(x)', title: 'The derivative of sine', prompt: 'Differentiate sin(x).', tags: ['trigonometric derivatives'], technique: 'Basic trigonometric derivative', hints: ['This is a basic derivative.', 'Sine differentiates to cosine.', 'The answer is cos(x).'], family: 'trig-basic' }
      case 2: return { source: 'cos(x)', expected: '-sin(x)', title: 'The sign in cosine', prompt: 'Differentiate cos(x).', tags: ['trigonometric derivatives'], technique: 'Basic trigonometric derivative', hints: ['Watch the sign.', 'Cosine differentiates to negative sine.', 'The answer is −sin(x).'], family: 'trig-basic' }
      case 3: return { source: 'exp(x)', expected: 'exp(x)', title: 'The exponential derivative', prompt: 'Differentiate eˣ.', tags: ['exponential derivatives'], technique: 'Exponential derivative', hints: ['The exponential keeps its shape.', 'No inner factor appears here.', 'The answer is exp(x).'], family: 'exp-basic' }
      default: return { source: '3*x^3', expected: '9*x^2', title: 'Power rule with a coefficient', prompt: 'Differentiate 3x³.', tags: ['power rule'], technique: 'Power rule', hints: ['Keep the coefficient.', 'Bring down the 3 from the exponent.', '3 × 3x² = 9x².'], family: 'power-rule' }
    }
  }
  if (level === 'Medium') {
    switch (index % 5) {
      case 0: return { source: `sin(${k}*x)`, expected: `${k}*cos(${k}*x)`, title: 'Chain rule inside sine', prompt: `Differentiate sin(${k}x).`, tags: ['chain rule'], technique: 'Chain rule', hints: ['Identify the outer sine and inner function.', 'The outer derivative is cos of the inside.', `Multiply by the inner derivative, ${k}.`], family: 'chain-sine' }
      case 1: return { source: `cos(${k}*x)`, expected: `-${k}*sin(${k}*x)`, title: 'Chain rule inside cosine', prompt: `Differentiate cos(${k}x).`, tags: ['chain rule'], technique: 'Chain rule', hints: ['Differentiate the outer cosine first.', 'Cosine contributes a negative sine.', `Multiply by the inner slope ${k}.`], family: 'chain-cosine' }
      case 2: return { source: `exp(${k}*x)`, expected: `${k}*exp(${k}*x)`, title: 'Chain rule in an exponent', prompt: `Differentiate e^(${k}x).`, tags: ['chain rule', 'exponential derivatives'], technique: 'Chain rule', hints: ['The outer exponential stays unchanged.', 'Differentiate the exponent.', `Multiply by ${k}.`], family: 'chain-exp' }
      case 3: return { source: '(2*x + 1)^3', expected: '6*(2*x + 1)^2', title: 'A power wrapped around a line', prompt: 'Differentiate (2x + 1)³.', tags: ['chain rule', 'power rule'], technique: 'Chain rule', hints: ['Differentiate the outer cube.', 'Keep the inner expression squared.', 'Multiply by the inner derivative, 2.'], family: 'chain-power' }
      default: return { source: `ln(${k}*x + 1)`, expected: `${k}/(${k}*x + 1)`, title: 'Logarithm with an inner function', prompt: `Differentiate ln(${k}x + 1).`, tags: ['chain rule', 'logarithmic derivatives'], technique: 'Log derivative + chain rule', hints: ['The derivative of ln(u) is u′/u.', 'Here u = kx + 1.', `The result is ${k}/(${k}x + 1).`], family: 'chain-log' }
    }
  }
  switch (index % 5) {
    case 0: return { source: 'x*sin(x)', expected: 'sin(x) + x*cos(x)', title: 'Two terms from one product', prompt: 'Differentiate x sin(x).', tags: ['product rule'], technique: 'Product rule', hints: ['There are two factors.', 'Differentiate the first and keep the second, then reverse.', 'Add cos(x)·x and 1·sin(x).'], family: 'product-sine' }
    case 1: return { source: 'x^2*cos(x)', expected: '2*x*cos(x) - x^2*sin(x)', title: 'Polynomial times cosine', prompt: 'Differentiate x² cos(x).', tags: ['product rule', 'power rule'], technique: 'Product rule', hints: ['Differentiate x² and keep cosine.', 'Then keep x² and differentiate cosine.', 'Remember the negative sign from d/dx cos(x).'], family: 'product-cosine' }
    case 2: return { source: '(x + 1)*exp(2*x)', expected: 'exp(2*x) + 2*(x + 1)*exp(2*x)', title: 'Product rule meets chain rule', prompt: 'Differentiate (x + 1)e^(2x).', tags: ['product rule', 'chain rule'], technique: 'Product rule + chain rule', hints: ['Use the product rule on the two factors.', 'The derivative of e^(2x) is 2e^(2x).', 'Keep both product-rule terms.'], family: 'product-exp' }
    case 3: return { source: '(x^2 + 1)/x', expected: '1 - 1/x^2', title: 'A quotient with a simpler shadow', prompt: 'Differentiate (x² + 1)/x.', tags: ['quotient rule', 'algebraic simplification'], technique: 'Simplify, then differentiate', hints: ['Divide each numerator term by x.', 'Rewrite as x + 1/x.', 'Differentiate to get 1 − 1/x².'], family: 'quotient' }
    default: return { source: 'x^2*sin(2*x)', expected: '2*x*sin(2*x) + 2*x^2*cos(2*x)', title: 'A product with a nested sine', prompt: 'Differentiate x² sin(2x).', tags: ['product rule', 'chain rule'], technique: 'Product rule + chain rule', hints: ['Use the product rule for x² and sin(2x).', 'Differentiate sin(2x) using the chain rule.', 'The second term includes 2x² cos(2x).'], family: 'product-chain' }
  }
}

function differentialSeed(index: number): ExerciseSeed {
  const level = difficultyFor(index)
  const seed = integralSeed(index + 11)
  const source = seed.source
  const expected = `${seed.expected} + C`
  const prompt = `Solve the initial-value-free differential equation y′ = ${source}. Give the general solution.`
  return {
    ...seed,
    source,
    expected,
    title: level === 'Hard' ? `General solution · ${seed.title}` : 'Recover the family of curves',
    prompt,
    tags: [...new Set([...seed.tags, 'differential equations'])],
    technique: `Integrate both sides · ${seed.technique}`,
    hints: ['This equation gives the slope y′ directly.', 'Find an antiderivative of the right-hand side.', 'Include the arbitrary constant + C in the general family.'],
    family: `ode-${seed.family}`,
  }
}

function limitSeed(index: number): ExerciseSeed {
  const k = 2 + index % 5
  const point = 1 + index % 4
  switch (index % 6) {
    case 0: {
      const expected = point * point + 3 * point + 2
      return { source: 'x^2 + 3*x + 2', expected: String(expected), point, title: 'A direct polynomial limit', prompt: `Evaluate lim x→${point} (x² + 3x + 2).`, tags: ['continuity', 'substitution'], technique: 'Continuity + direct substitution', hints: ['Polynomials are continuous everywhere.', 'Substitute the approaching value directly.', `Evaluate ${point}² + 3·${point} + 2.`], family: 'limit-polynomial' }
    }
    case 1: return { source: `(x^2 - ${point * point})/(x - ${point})`, expected: String(2 * point), point, title: 'A removable factor', prompt: `Evaluate lim x→${point} (x² − ${point * point})/(x − ${point}).`, tags: ['factorization', 'removable discontinuity'], technique: 'Factor, cancel, substitute', hints: ['Direct substitution gives 0/0.', 'Factor the difference of squares.', 'Cancel x − a, then evaluate x + a at a = ' + point + '.'], family: 'limit-cancel-square' }
    case 2: return { source: `sin(${k}*x)/x`, expected: String(k), point: 0, title: 'The scaled sine limit', prompt: `Evaluate lim x→0 sin(${k}x)/x.`, tags: ['standard trigonometric limit'], technique: 'Standard sine limit', hints: ['Recall lim u→0 sin(u)/u = 1.', `Factor out the inner scale ${k}.`, `The limit is ${k}.`], family: 'limit-sine' }
    case 3: return { source: 'cos(x)', expected: '1', point: 0, title: 'A cosine at the origin', prompt: 'Evaluate lim x→0 cos(x).', tags: ['continuity', 'trigonometric limits'], technique: 'Continuity + direct substitution', hints: ['Cosine is continuous at zero.', 'Substitute x = 0.', 'cos(0) = 1.'], family: 'limit-cosine' }
    case 4: return { source: `((x - ${point})*(x + 2))/(x - ${point})`, expected: String(point + 2), point, title: 'Cancel before substituting', prompt: `Evaluate lim x→${point} ((x − ${point})(x + 2))/(x − ${point}).`, tags: ['factorization', 'removable discontinuity'], technique: 'Cancel a common factor', hints: ['There is a common factor in numerator and denominator.', 'Cancel x − a for x ≠ a.', `Evaluate x + 2 at x = ${point}.`], family: 'limit-cancel-linear' }
    default: return { source: `(${k}*x + 1)^2`, expected: String((k * point + 1) ** 2), point, title: 'A continuous composite', prompt: `Evaluate lim x→${point} (${k}x + 1)².`, tags: ['continuity', 'substitution'], technique: 'Continuity + direct substitution', hints: ['A polynomial composition is continuous.', 'Substitute the approaching value.', `Square ${k}·${point} + 1.`], family: 'limit-composite' }
  }
}

const LOGIC_SEEDS: readonly { formula: string; tautology: boolean; name: string; technique: string }[] = [
  { formula: '((p & q) -> p)', tautology: true, name: 'Conjunction elimination', technique: 'Truth-table reasoning' },
  { formula: '(p | !p)', tautology: true, name: 'A proposition or its negation', technique: 'Law of excluded middle' },
  { formula: '(p & !p)', tautology: false, name: 'A proposition and its negation', technique: 'Spot a contradiction' },
  { formula: '(p -> q)', tautology: false, name: 'A conditional claim', technique: 'Find a counterexample' },
  { formula: '(((p -> q) & p) -> q)', tautology: true, name: 'Modus ponens', technique: 'Truth-table reasoning' },
  { formula: '(((p -> q) & !q) -> !p)', tautology: true, name: 'Modus tollens', technique: 'Truth-table reasoning' },
  { formula: '(p <-> p)', tautology: true, name: 'A proposition equivalent to itself', technique: 'Logical equivalence' },
  { formula: '((p & q) <-> (q & p))', tautology: true, name: 'Commutativity of conjunction', technique: 'Logical equivalence' },
  { formula: '((p | q) -> p)', tautology: false, name: 'A one-way disjunction', technique: 'Find a counterexample' },
  { formula: '((p -> q) <-> (!q -> !p))', tautology: true, name: 'A conditional and its contrapositive', technique: 'Contrapositive' },
]

function logicSeed(index: number): ExerciseSeed {
  const seed = LOGIC_SEEDS[index % LOGIC_SEEDS.length]!
  return {
    source: seed.formula,
    expected: seed.tautology ? 'tautology' : 'not a tautology',
    title: seed.name,
    prompt: `Is ${seed.formula} a tautology? Answer “tautology” or “not a tautology”.`,
    tags: ['truth tables', seed.technique.toLowerCase()],
    technique: seed.technique,
    hints: ['List every possible truth assignment for the variables.', 'A tautology must evaluate to true on every row.', seed.tautology ? 'No counterexample row exists.' : 'Look for one assignment that makes the statement false.'],
    family: `logic-${seed.name.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}`,
  }
}

function engineeringSeed(index: number): ExerciseSeed {
  const a = 4 + (index % 9)
  const b = 2 + (index % 7)
  const family = index % 7
  const seeds: ExerciseSeed[] = [
    { source: `${a * 10}/(${b * 5}/60)`, expected: '', title: 'Average speed', prompt: `A cyclist travels ${a * 10} km in ${b * 5} minutes. Find the average speed in km/h.`, tags: ['unit analysis', 'rate'], technique: 'Rate + unit conversion', hints: ['Speed is distance divided by time.', 'Convert minutes to hours first.', 'Divide the distance by the time in hours.'], family: 'engineering-speed', unit: 'km/h' },
    { source: `${a}*${b}`, expected: '', title: 'Ohm’s law', prompt: `A circuit has resistance ${a} Ω and current ${b} A. Find the voltage.`, tags: ['unit analysis', 'electrical engineering'], technique: 'Ohm’s law', hints: ['Use V = IR.', 'Multiply current by resistance.', 'The unit is volts (V).'], family: 'engineering-ohm', unit: 'V' },
    { source: `${a * 10}*${b}`, expected: '', title: 'Work done by a constant force', prompt: `A ${a * 10} N force moves an object ${b} m in the force direction. Find the work.`, tags: ['unit analysis', 'mechanics'], technique: 'Work = force × distance', hints: ['For a constant parallel force, W = Fd.', 'Multiply force by distance.', 'The unit is joules (J).'], family: 'engineering-work', unit: 'J' },
    { source: `${a * 2}/${b}`, expected: '', title: 'Mass density', prompt: `A sample has mass ${a * 2} kg and volume ${b} m³. Find its density.`, tags: ['unit analysis', 'materials'], technique: 'Density = mass / volume', hints: ['Density is mass divided by volume.', 'Keep the kg/m³ unit.', 'Compute the quotient.'], family: 'engineering-density', unit: 'kg/m³' },
    { source: `0.5*${a}*${b}^2`, expected: '', title: 'Kinetic energy', prompt: `Find the kinetic energy of a ${a} kg object moving at ${b} m/s.`, tags: ['unit analysis', 'mechanics'], technique: 'Kinetic energy', hints: ['Use Eₖ = ½mv².', 'Square the speed before multiplying.', 'The unit is joules (J).'], family: 'engineering-energy', unit: 'J' },
    { source: `${a * 100}/${b * 2}`, expected: '', title: 'Average normal stress', prompt: `A ${a * 100} N force acts on an area of ${b * 2} m². Find the average stress in Pa.`, tags: ['unit analysis', 'mechanics'], technique: 'Stress = force / area', hints: ['Stress is force divided by area.', 'Use newtons and square metres.', 'The unit is pascals (Pa).'], family: 'engineering-stress', unit: 'Pa' },
    { source: `${a}*9.81`, expected: '', title: 'Weight near Earth', prompt: `Estimate the weight of a ${a} kg mass near Earth using g = 9.81 m/s².`, tags: ['unit analysis', 'mechanics'], technique: 'Weight = mass × gravity', hints: ['Use W = mg.', 'Multiply mass by 9.81.', 'The unit is newtons (N).'], family: 'engineering-weight', unit: 'N' },
  ]
  const chosen = seeds[family]!
  const expected = String(Number(evaluate(parseExpression(chosen.source)).toPrecision(12)))
  return { ...chosen, expected }
}

function seedFor(topic: Topic, index: number): ExerciseSeed {
  switch (topic) {
    case 'integral': return integralSeed(index)
    case 'derivative': return derivativeSeed(index)
    case 'limit': return limitSeed(index)
    case 'differential': return differentialSeed(index)
    case 'logic': return logicSeed(index)
    case 'engineering': return engineeringSeed(index)
  }
}

function makeClaims(topic: Topic, source: string, expected: string, point: number | undefined): VerificationClaim {
  switch (topic) {
    case 'integral': case 'differential': return { kind: 'primitive', candidate: expected, integrand: source }
    case 'derivative': return { kind: 'derivative', source, expected }
    case 'limit': return { kind: 'limit', source, point: point ?? 0, expected: Number(expected) }
    case 'logic': return { kind: 'truth', formula: source, expected: expected === 'tautology' }
    case 'engineering': return { kind: 'number', expression: source, expected: Number(expected) }
  }
}

function makeSolution(topic: Topic, source: string, expected: string, point: number | undefined, technique: string): SolutionStep[] {
  const claim = makeClaims(topic, source, expected, point)
  const explanation = topic === 'logic'
    ? 'Evaluate every assignment; the conclusion is determined by the complete truth table.'
    : topic === 'engineering'
      ? 'Substitute the given quantities and keep the units attached to the result.'
      : topic === 'limit'
        ? 'Compare values from both sides of the target and check that they approach the same number.'
        : topic === 'integral' || topic === 'differential'
          ? 'Differentiate the proposed primitive numerically at independently chosen sample points.'
          : 'Compare the proposed derivative with a numerical derivative at independently chosen sample points.'
  const expression = topic === 'logic'
    ? expected === 'tautology' ? 'Every row is true' : 'At least one row is false'
    : topic === 'limit'
      ? `x → ${point ?? 0}: ${expected}`
      : topic === 'engineering'
        ? `${source} = ${expected}${' '}`
        : expected
  const firstClaim: VerificationClaim = topic === 'logic'
    ? claim
    : topic === 'limit'
      ? claim
      : topic === 'engineering'
        ? claim
        : { kind: 'equivalent', left: source, right: source }
  return [
    { title: 'Read the structure', explanation: `Identify the expression and the relevant method: ${technique.toLowerCase()}.`, expression: topic === 'logic' || topic === 'engineering' ? source : source, verification: firstClaim },
    { title: `Apply ${technique.toLowerCase()}`, explanation, expression, verification: claim },
    { title: 'Independent check', explanation: topic === 'integral' || topic === 'differential' ? 'The derivative of the proposed family returns the given right-hand side; any additive constant differentiates to zero.' : explanation, expression, verification: claim },
  ]
}

export function makeProblem(topic: Topic, index: number, customId?: string): Problem {
  const seed = seedFor(topic, index)
  const difficulty = difficultyFor(index % 50)
  const sequence = index + 1
  const id = customId ?? `${topic}-${String(sequence).padStart(3, '0')}`
  const point = seed.point
  return {
    id,
    slug: id,
    topic,
    difficulty,
    title: seed.title,
    prompt: seed.prompt,
    source: seed.source,
    expected: seed.expected,
    answerLabel: topic === 'integral' ? 'An antiderivative' : topic === 'derivative' ? 'The derivative' : topic === 'limit' ? 'The limit' : topic === 'differential' ? 'The general solution' : topic === 'logic' ? 'Classification' : 'Calculated value',
    ...(point === undefined ? {} : { point }),
    ...(seed.unit === undefined ? {} : { unit: seed.unit }),
    tags: seed.tags,
    technique: seed.technique,
    hints: seed.hints,
    solution: makeSolution(topic, seed.source, seed.expected, point, seed.technique),
    family: seed.family,
  }
}

export const originalProblems: Problem[] = TOPICS.flatMap((topic) => Array.from({ length: 50 }, (_, index) => makeProblem(topic, index)))
export const problems: Problem[] = [...originalProblems, ...studyProblems]

export function getProblem(idOrSlug: string): Problem | undefined {
  const seeded = problems.find((problem) => problem.id === idOrSlug || problem.slug === idOrSlug)
  if (seeded) return seeded
  const match = /^(integral|derivative|limit|differential|logic|engineering)-family-([0-9a-z]+)$/.exec(idOrSlug)
  if (!match) return undefined
  const generated = generateParametricProblem(match[1] as Topic, Number.parseInt(match[2]!, 36))
  return generated.id === idOrSlug ? generated : undefined
}

export function getProblemsByTopic(topic: Topic): Problem[] {
  return problems.filter((problem) => problem.topic === topic)
}

export function getProblemsByDifficulty(difficulty: Difficulty): Problem[] {
  return problems.filter((problem) => problem.difficulty === difficulty)
}

export function generateParametricProblem(topic: Topic, seed: number): Problem {
  const safeSeed = Number.isFinite(seed) ? Math.abs(Math.trunc(seed)) : 1
  const index = safeSeed % 50
  const id = `${topic}-family-${safeSeed.toString(36)}`
  const base = makeProblem(topic, index, id)
  const a = 2 + (safeSeed % 5)
  const b = 1 + (Math.floor(safeSeed / 5) % 6)
  const k = 2 + (Math.floor(safeSeed / 11) % 5)
  const n = 2 + (Math.floor(safeSeed / 17) % 4)
  let seedData: ExerciseSeed

  if (topic === 'integral' || topic === 'differential') {
    if (base.difficulty === 'Easy') {
      seedData = { source: `${a}*x^${n}`, expected: `${a}*x^${n + 1}/${n + 1}`, title: 'A generated power-rule integral', prompt: `Find an antiderivative of ${a}x^${n}.`, tags: ['power rule', 'generated family'], technique: 'Power rule', hints: ['Raise the power by one.', 'Divide by the new exponent.', 'Keep the coefficient and check by differentiating.'], family: 'generated-power' }
    } else if (base.difficulty === 'Medium') {
      const useExp = safeSeed % 2 === 0
      seedData = useExp
        ? { source: `exp(${k}*x)`, expected: `exp(${k}*x)/${k}`, title: 'A generated exponential integral', prompt: `Find an antiderivative of e^(${k}x).`, tags: ['u-substitution', 'exponential integrals', 'generated family'], technique: 'Reverse chain rule', hints: ['The exponent has an inner slope.', 'Differentiate exp(kx) to see its extra factor.', `Divide by ${k}.`], family: 'generated-exp' }
        : { source: `sin(${k}*x)`, expected: `-cos(${k}*x)/${k}`, title: 'A generated trigonometric integral', prompt: `Find an antiderivative of sin(${k}x).`, tags: ['u-substitution', 'trigonometric integrals', 'generated family'], technique: 'Reverse chain rule', hints: ['Use the reverse derivative of sine.', 'Account for the inner slope.', `Divide by ${k}.`], family: 'generated-sine' }
    } else {
      seedData = safeSeed % 3 === 0
        ? { source: 'x*exp(x)', expected: '(x - 1)*exp(x)', title: 'A generated integration-by-parts integral', prompt: 'Find an antiderivative of x eˣ.', tags: ['integration by parts', 'generated family'], technique: 'Integration by parts', hints: ['Choose the polynomial as u.', 'Integrate the exponential.', 'Combine uv − ∫v du.'], family: 'generated-parts' }
        : { source: 'x*sin(x)', expected: 'sin(x) - x*cos(x)', title: 'A generated product integral', prompt: 'Find an antiderivative of x sin(x).', tags: ['integration by parts', 'generated family'], technique: 'Integration by parts', hints: ['Choose u = x.', 'An antiderivative of sin(x) is −cos(x).', 'Apply uv − ∫v du.'], family: 'generated-parts' }
    }
    if (topic === 'differential') seedData = { ...seedData, expected: `${seedData.expected} + C`, title: 'A generated differential equation', prompt: `Solve y′ = ${seedData.source}. Give the general solution.`, tags: [...seedData.tags, 'differential equations'], technique: `Integrate both sides · ${seedData.technique}`, hints: ['The derivative y′ is given.', 'Integrate the right-hand side.', 'Add an arbitrary constant + C.'], family: `ode-${seedData.family}` }
  } else if (topic === 'derivative') {
    if (base.difficulty === 'Easy') seedData = { source: `${a}*x^${n}`, expected: `${a * n}*x^${n - 1}`, title: 'A generated power-rule derivative', prompt: `Differentiate ${a}x^${n}.`, tags: ['power rule', 'generated family'], technique: 'Power rule', hints: ['Bring the exponent down.', 'Reduce the power by one.', 'Keep the coefficient.'], family: 'generated-power' }
    else if (base.difficulty === 'Medium') seedData = safeSeed % 2 === 0
      ? { source: `sin(${k}*x)`, expected: `${k}*cos(${k}*x)`, title: 'A generated chain-rule derivative', prompt: `Differentiate sin(${k}x).`, tags: ['chain rule', 'generated family'], technique: 'Chain rule', hints: ['Differentiate the outer sine.', 'Keep the same inner function.', `Multiply by ${k}.`], family: 'generated-chain' }
      : { source: `exp(${k}*x)`, expected: `${k}*exp(${k}*x)`, title: 'A generated exponential derivative', prompt: `Differentiate e^(${k}x).`, tags: ['chain rule', 'exponential derivatives', 'generated family'], technique: 'Chain rule', hints: ['The outer exponential is unchanged.', 'Differentiate the exponent.', `Multiply by ${k}.`], family: 'generated-exp' }
    else seedData = { source: `(x + ${a})*sin(${k}*x)`, expected: `sin(${k}*x) + ${k}*(x + ${a})*cos(${k}*x)`, title: 'A generated product-and-chain derivative', prompt: `Differentiate (x + ${a}) sin(${k}x).`, tags: ['product rule', 'chain rule', 'generated family'], technique: 'Product rule + chain rule', hints: ['Use the product rule.', 'Differentiate the sine using the inner slope.', 'Keep both terms.'], family: 'generated-product-chain' }
  } else if (topic === 'limit') {
    if (base.difficulty === 'Easy') seedData = { source: `x^2 + ${a}*x + ${b}`, expected: String(2 * a * a + b), point: a, title: 'A generated continuous limit', prompt: `Evaluate lim x→${a} (x² + ${a}x + ${b}).`, tags: ['continuity', 'substitution', 'generated family'], technique: 'Direct substitution', hints: ['The expression is a polynomial.', 'Polynomials are continuous.', 'Substitute x = ' + a + '.'], family: 'generated-limit-poly' }
    else if (base.difficulty === 'Medium') seedData = { source: `(x^2 - ${a * a})/(x - ${a})`, expected: String(2 * a), point: a, title: 'A generated removable limit', prompt: `Evaluate lim x→${a} (x² − ${a * a})/(x − ${a}).`, tags: ['factorization', 'removable discontinuity', 'generated family'], technique: 'Factor, cancel, substitute', hints: ['Direct substitution gives 0/0.', 'Factor the difference of squares.', 'Cancel, then substitute.'], family: 'generated-limit-cancel' }
    else seedData = { source: `sin(${k}*x)/x`, expected: String(k), point: 0, title: 'A generated scaled-sine limit', prompt: `Evaluate lim x→0 sin(${k}x)/x.`, tags: ['standard trigonometric limit', 'generated family'], technique: 'Standard sine limit', hints: ['Use the standard sin(u)/u limit.', 'Factor out the inner scale.', `The value is ${k}.`], family: 'generated-limit-sine' }
  } else if (topic === 'logic') seedData = logicSeed(safeSeed % LOGIC_SEEDS.length)
  else seedData = engineeringSeed(safeSeed % 50)

  const expected = seedData.expected
  const point = seedData.point
  return {
    ...base,
    title: seedData.title,
    prompt: seedData.prompt,
    source: seedData.source,
    expected,
    ...(point === undefined ? { point: undefined } : { point }),
    ...(seedData.unit === undefined ? { unit: undefined } : { unit: seedData.unit }),
    tags: seedData.tags,
    technique: seedData.technique,
    hints: seedData.hints,
    solution: makeSolution(topic, seedData.source, expected, point, seedData.technique),
    family: seedData.family,
  }
}

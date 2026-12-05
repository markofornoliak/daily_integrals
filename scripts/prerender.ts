import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { problems } from '../src/data/problems.ts'
import { TOPIC_LABELS } from '../src/data/types.ts'
import { homePrerenderDay, renderHomeFallback } from './render-home'

const dist = path.resolve('dist')
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/')
const site = (process.env.SITE_URL || 'https://orbit-math.example').replace(/\/$/, '')
const rootUrl = `${site}${base}`
let template = await readFile(path.join(dist, 'index.html'), 'utf8')
const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
const json = (value: unknown) => JSON.stringify(value).replaceAll('<', '\\u003c')
const ensureSlash = (value: string) => value.endsWith('/') ? value : `${value}/`

function setMeta(html: string, selector: RegExp, replacement: string): string {
  return selector.test(html) ? html.replace(selector, replacement) : html.replace('</head>', `  ${replacement}\n  </head>`)
}

template = setMeta(template, /<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeHtml(rootUrl)}" />`)
template = setMeta(template, /<meta property="og:image" content="[^"]*"\s*\/>/, `<meta property="og:image" content="${escapeHtml(`${site}${base}og/orbit.svg`)}" />`)
template = template.replace('</head>', `    <script type="application/ld+json">${json({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'ORBIT · Daily math', description: 'A thoughtful daily practice in calculus and mathematical thinking.', url: rootUrl, isAccessibleForFree: true })}</script>\n  </head>`)
const stylesheetLink = template.match(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/)
if (!stylesheetLink) throw new Error('Could not find the generated application stylesheet to inline on the home page.')
const stylesheetHref = stylesheetLink[1]!.replace(base, '')
const stylesheetPath = path.join(dist, stylesheetHref.replace(/^\/+/, ''))
const homeStyles = await readFile(stylesheetPath, 'utf8')
const homeTemplate = template.replace(stylesheetLink[0], `<style>${homeStyles}</style>`)
const homePage = homeTemplate.replace('<div id="root"></div>', `<div id="root" data-prerender-day="${homePrerenderDay}">${renderHomeFallback()}</div>`)
await writeFile(path.join(dist, 'index.html'), homePage)
const notFoundPage = homeTemplate
  .replace(/<title>[\s\S]*?<\/title>/, '<title>ORBIT · Opening a page</title>')
  .replace(/<link rel="canonical" href="[^"]*"\s*\/>\s*/, '')
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/, '')
  .replace('</head>', '    <meta name="robots" content="noindex, nofollow" />\n  </head>')
  .replace('<div id="root"></div>', '<div id="root"><main class="shell loading-state" role="status">Opening this ORBIT page…</main></div>')
await writeFile(path.join(dist, '404.html'), notFoundPage)

function staticPage({ title, description, canonical, image, schema, fallback }: { title: string; description: string; canonical: string; image: string; schema: unknown; fallback: string }): string {
  let html = template
  html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
  html = setMeta(html, /<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
  html = setMeta(html, /<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`)
  html = setMeta(html, /<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`)
  html = setMeta(html, /<meta property="og:image" content="[^"]*"\s*\/>/, `<meta property="og:image" content="${escapeHtml(image)}" />`)
  html = setMeta(html, /<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeHtml(canonical)}" />`)
  html = html.replace('</head>', `    <script type="application/ld+json">${json(schema)}</script>\n  </head>`)
  html = html.replace('<div id="root"></div>', `<div id="root">${fallback}</div>`)
  return html
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

const problemUrls: string[] = []
for (const problem of problems) {
  const url = ensureSlash(`${rootUrl}problem/${problem.slug}`)
  problemUrls.push(url)
  const imagePath = `og/problems/${problem.slug}.svg`
  const imageUrl = `${site}${base}${imagePath}`
  const description = `${problem.prompt} Learn ${problem.technique.toLowerCase()} with a numerically verified, step-by-step solution. Free practice on ORBIT.`
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'LearningResource', '@id': url, name: problem.title, description, learningResourceType: 'Interactive exercise', educationalLevel: problem.difficulty, inLanguage: 'en', isAccessibleForFree: true, url },
      { '@type': 'Quiz', name: problem.title, description, educationalLevel: problem.difficulty, about: TOPIC_LABELS[problem.topic], isAccessibleForFree: true, hasPart: [{ '@type': 'Question', name: problem.prompt, acceptedAnswer: { '@type': 'Answer', text: problem.expected } }] },
    ],
  }
  const fallback = `<main class="seo-prerender" style="max-width:900px;margin:3rem auto;padding:0 1.5rem;font-family:system-ui;color:#22241f;line-height:1.7"><p style="letter-spacing:.15em;text-transform:uppercase;color:#3157d5;font-size:.75rem">ORBIT · ${escapeHtml(TOPIC_LABELS[problem.topic])} · ${escapeHtml(problem.difficulty)}</p><h1 style="font-family:Georgia,serif;font-weight:400;font-size:2.8rem">${escapeHtml(problem.title)}</h1><p>${escapeHtml(problem.prompt)}</p><p><strong>Expression:</strong> <code>${escapeHtml(problem.source)}</code></p><h2 style="font-family:Georgia,serif;font-weight:400">A checked solution</h2><ol>${problem.solution.map((step) => `<li><strong>${escapeHtml(step.title)}.</strong> ${escapeHtml(step.explanation)} <code>${escapeHtml(step.expression)}</code></li>`).join('')}</ol><details><summary>Show answer</summary><p><code>${escapeHtml(problem.expected)}</code></p></details><p><a href="${base}play/${encodeURIComponent(problem.slug)}?mode=archive">Open the interactive problem</a> · <a href="${base}">Explore today’s set</a></p><p>This ORBIT exercise is checked before it is published; calculus answers are tested at random real-valued points.</p></main>`
  const html = staticPage({ title: `${problem.title} · ${TOPIC_LABELS[problem.topic]} · ORBIT`, description, canonical: url, image: imageUrl, schema, fallback })
  const folder = path.join(dist, 'problem', problem.slug)
  await mkdir(folder, { recursive: true })
  await writeFile(path.join(folder, 'index.html'), html)
  const ogFolder = path.join(dist, 'og', 'problems')
  await mkdir(ogFolder, { recursive: true })
  const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#f5f2ea"/><path d="M0 112H1200M0 520H1200" stroke="#dcd8ce" stroke-width="2"/><circle cx="1000" cy="165" r="125" fill="none" stroke="#d8def2" stroke-width="3"/><ellipse cx="1000" cy="165" rx="120" ry="48" transform="rotate(-30 1000 165)" fill="none" stroke="#3157d5" stroke-width="3"/><circle cx="1000" cy="165" r="10" fill="#3157d5"/><text x="86" y="82" font-family="Arial,sans-serif" font-size="25" font-weight="700" letter-spacing="7" fill="#3157d5">ORBIT / ${escapeHtml(problem.difficulty.toUpperCase())} ${escapeHtml(problem.topic.toUpperCase())}</text><text x="86" y="270" font-family="Georgia,serif" font-size="62" fill="#22241f">${escapeHtml(problem.title.slice(0, 34))}</text><text x="86" y="370" font-family="Arial,sans-serif" font-size="26" fill="#555851">One thoughtful question. A verified path through it.</text><text x="86" y="480" font-family="Arial,sans-serif" font-size="20" fill="#3157d5">${escapeHtml(problem.source.slice(0, 55))}</text><text x="86" y="574" font-family="Arial,sans-serif" font-size="17" letter-spacing="4" fill="#777a72">ORBIT · FREE DAILY MATH</text></svg>`
  await writeFile(path.join(ogFolder, `${problem.slug}.svg`), ogSvg)
}

const techniqueTags = [...new Set(problems.flatMap((problem) => problem.tags))].sort()
const techniqueUrls: string[] = []
for (const tag of techniqueTags) {
  const slug = slugify(tag)
  const url = ensureSlash(`${rootUrl}technique/${slug}`)
  techniqueUrls.push(url)
  const associated = problems.filter((problem) => problem.tags.includes(tag))
  const description = `${tag} practice: ${associated.length} ORBIT exercises with progressive hints and numerically checked solutions.`
  const schema = { '@context': 'https://schema.org', '@type': 'LearningResource', name: `${tag} · ORBIT technique guide`, description, learningResourceType: 'Practice guide', isAccessibleForFree: true, inLanguage: 'en', url, teaches: tag }
  const fallback = `<main style="max-width:900px;margin:3rem auto;padding:0 1.5rem;font-family:system-ui;color:#22241f;line-height:1.7"><p style="letter-spacing:.15em;text-transform:uppercase;color:#3157d5;font-size:.75rem">ORBIT · TECHNIQUE GUIDE</p><h1 style="font-family:Georgia,serif;font-weight:400;font-size:2.8rem">${escapeHtml(tag)}</h1><p>${escapeHtml(description)}</p><h2 style="font-family:Georgia,serif;font-weight:400">Practice problems</h2><ul>${associated.slice(0, 12).map((problem) => `<li><a href="${base}problem/${encodeURIComponent(problem.slug)}/">${escapeHtml(problem.title)}</a> · ${escapeHtml(problem.difficulty)}</li>`).join('')}</ul><p><a href="${base}techniques">View all techniques</a> · <a href="${base}">Explore today’s set</a></p></main>`
  const html = staticPage({ title: `${tag} practice · ORBIT`, description, canonical: url, image: `${site}${base}og/orbit.svg`, schema, fallback })
  const folder = path.join(dist, 'technique', slug)
  await mkdir(folder, { recursive: true })
  await writeFile(path.join(folder, 'index.html'), html)
}

const labUrl = ensureSlash(`${rootUrl}lab`)
const labDescription = 'Interactive local-first mathematics laboratory for tangents, signed integrals, Taylor polynomials and rotatable 3D wireframes.'
await mkdir(path.join(dist, 'lab'), { recursive: true })
await writeFile(path.join(dist, 'lab', 'index.html'), staticPage({ title: 'Visual Math Lab · ORBIT', description: labDescription, canonical: labUrl, image: `${site}${base}og/orbit.svg`, schema: { '@context': 'https://schema.org', '@type': 'LearningResource', name: 'ORBIT Visual Math Lab', description: labDescription, isAccessibleForFree: true, url: labUrl }, fallback: `<main><h1>Visual Math Lab</h1><p>${labDescription}</p><a href="${base}">Daily practice</a></main>` }))
const sitemapUrls = [
  labUrl,
  `${rootUrl}`,
  `${rootUrl}calculators/`,
  `${rootUrl}archive/`,
  `${rootUrl}techniques/`,
  `${rootUrl}submit/`,
  `${rootUrl}compare/`,
  ...problemUrls,
  ...techniqueUrls,
]
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`).join('\n')}\n</urlset>`
await writeFile(path.join(dist, 'sitemap.xml'), sitemap)
await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site}${base}sitemap.xml\n`)
console.log(`Generated ${problemUrls.length} problem pages, ${techniqueUrls.length} technique pages, OG images, JSON-LD, and sitemap.`)
console.log(`Canonical origin: ${site}${base} (set SITE_URL and BASE_PATH when deploying)`)

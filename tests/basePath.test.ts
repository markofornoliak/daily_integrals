import { describe, expect, it } from 'vitest'
import { stripBasePath, withBasePath } from '../src/lib/basePath'

describe('deployment base paths', () => {
  it('adds a GitHub Pages project prefix once and preserves query/hash state', () => {
    expect(withBasePath('/', '/orbit/')).toBe('/orbit/')
    expect(withBasePath('/play/integral-001?mode=daily#answer', '/orbit/')).toBe('/orbit/play/integral-001?mode=daily#answer')
    expect(withBasePath('/orbit/archive', '/orbit/')).toBe('/orbit/archive')
  })

  it('strips the configured project prefix for route matching', () => {
    expect(stripBasePath('/orbit/', '/orbit/')).toBe('/')
    expect(stripBasePath('/orbit', '/orbit/')).toBe('/')
    expect(stripBasePath('/orbit/calculator/derivative', '/orbit/')).toBe('/calculator/derivative')
    expect(stripBasePath('/calculator/derivative', '/')).toBe('/calculator/derivative')
  })

  it('leaves absolute external destinations and root deployments alone', () => {
    expect(withBasePath('https://example.org/math', '/orbit/')).toBe('https://example.org/math')
    expect(withBasePath('/review?due=1', '/')).toBe('/review?due=1')
  })
})

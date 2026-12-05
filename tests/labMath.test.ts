
import { describe, expect, it } from 'vitest'
import { compileFunction, tangentAt, signedIntegral, midpointSum, sampleSegments, taylor, surfaceHeight, projectSurface } from '../src/lib/labMath'
describe('Visual Math Lab',()=>{
  it('calculates slopes and detects corners and undefined points',()=>{
    expect(tangentAt(compileFunction('x^2').expression,2)?.slope).toBeCloseTo(4,5)
    expect(tangentAt(compileFunction('abs(x)').expression,0)).toBeNull()
    expect(tangentAt(compileFunction('1/x').expression,0)).toBeNull()
  })
  it('keeps graph paths separate at an undefined point',()=>{
    const segments=sampleSegments(compileFunction('1/x').fn,4)
    expect(segments.length).toBeGreaterThanOrEqual(2)
    expect(segments.every(seg=>seg.every(p=>p.x<0)||seg.every(p=>p.x>0))).toBe(true)
  })
  it('computes signed areas and converging midpoint estimates',()=>{
    expect(signedIntegral('sine',0,Math.PI)).toBeCloseTo(2)
    expect(signedIntegral('cubic',-2,2)).toBeCloseTo(0)
    expect(signedIntegral('square',1,1)).toBe(0)
    expect(Math.abs(midpointSum(x=>x*x,0,1,80)-1/3)).toBeLessThan(.0001)
    expect(()=>midpointSum(Math.sin,0,1,0)).toThrow()
  })
  it('computes Maclaurin polynomials and surface coordinates',()=>{
    expect(taylor('sin',3,1)).toBeCloseTo(5/6)
    expect(taylor('cos',0,2)).toBe(1)
    expect(taylor('exp',16,1)).toBeCloseTo(Math.E,10)
    expect(surfaceHeight('saddle',2,1)).toBe(1)
    expect(projectSurface(1,0,0,0,30)).toEqual({x:1,y:0})
  })
})

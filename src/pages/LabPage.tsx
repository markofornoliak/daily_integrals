
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from '../lib/navigation'
import { Icon } from '../components/Icons'
import { AREA_FUNCTIONS, compileFunction, midpointSum, projectSurface, sampleSegments, signedIntegral, surfaceHeight, tangentAt, taylor, type AreaKind, type Fn, type SurfaceKind, type TaylorKind, type XY } from '../lib/labMath'
import './lab.css'

type Mode = 'tangent' | 'area' | 'taylor' | 'surface'
const modes: {id: Mode; label: string; caption: string; symbol: string}[] = [
  {id:'tangent', label:'Differential', caption:'The geometry of a derivative', symbol:'dy/dx'},
  {id:'area', label:'Integral', caption:'Accumulation and signed area', symbol:'∫'},
  {id:'taylor', label:'Series', caption:'Approximate a function', symbol:'Σ'},
  {id:'surface', label:'Surfaces', caption:'Explore a function of two variables', symbol:'z'},
]
const W = 640, H = 440, P = 38
const number = (v: number | null) => v === null || !Number.isFinite(v) ? 'Undefined' : Number(v.toPrecision(6)).toString()
function Range({id, label, value, min, max, step = .1, onChange}: {id:string; label:string; value:number; min:number; max:number; step?:number; onChange:(v:number)=>void}) {
  return <div className="lab-range"><label htmlFor={id}>{label}<output>{number(value)}</output></label><input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/></div>
}
function Metric({label, value, detail}: {label:string; value:string; detail?:string}) {
  return <div className="lab-metric"><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</div>
}
function Plot({extent, fn, overlay, children, label}: {extent:number; fn:Fn; overlay?:Fn; children?:ReactNode; label:string}) {
  const sx = (x:number) => W/2+x*(W-2*P)/(2*extent)
  const sy = (y:number) => H/2-y*(H-2*P)/(2*extent)
  const path = (points:XY[]) => points.map((p,i)=>(i?'L':'M')+sx(p.x).toFixed(2)+','+sy(p.y).toFixed(2)).join(' ')
  const ticks = Array.from({length:9},(_,i)=>(i-4)*extent/4)
  return <svg className="lab-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
    <defs><clipPath id="lab-clip"><rect x={P} y={P} width={W-2*P} height={H-2*P}/></clipPath></defs>
    {ticks.map(v=><g key={v}><path className="lab-gridline" d={`M${sx(v)} ${P}V${H-P} M${P} ${sy(v)}H${W-P}`}/>{v!==0 && <><text x={sx(v)} y={H-P+19} textAnchor="middle">{number(v)}</text><text x={P-9} y={sy(v)+4} textAnchor="end">{number(v)}</text></>}</g>)}
    <path className="lab-axis" d={`M${P} ${sy(0)}H${W-P} M${sx(0)} ${P}V${H-P}`}/><text x={W-P+8} y={sy(0)+4}>x</text><text x={sx(0)+7} y={P-10}>y</text>
    <g clipPath="url(#lab-clip)">{children}{sampleSegments(fn,extent).map((seg,i)=><path key={i} className="lab-curve" d={path(seg)}/>)}{overlay && sampleSegments(overlay,extent).map((seg,i)=><path key={i} className="lab-overlay" d={path(seg)}/>)}</g>
  </svg>
}
function GraphLab(){
  const [expression,setExpression] = useState('sin(x)')
  const [point,setPoint] = useState(1)
  const [extent,setExtent] = useState(4)
  const compiled=useMemo(()=>{try{return {data:compileFunction(expression),error:''}}catch(e){return {data:null,error:e instanceof Error?e.message:'Invalid expression'}}},[expression])
  const tangent=compiled.data?tangentAt(compiled.data.expression,point):null
  const fn=compiled.data?.fn ?? (()=>null)
  const overlay:Fn|undefined=tangent?x=>tangent.y+tangent.slope*(x-point):undefined
  return <><div className="lab-stage"><div className="lab-plothead"><span className="eyebrow">01 / FUNCTION & TANGENT</span><div className="lab-legend"><span>Function</span><span className="lab-legend-alt">Tangent</span></div></div><Plot extent={extent} fn={fn} overlay={overlay} label="Function graph and tangent at the selected point">{tangent&&<circle cx={W/2+point*(W-2*P)/(2*extent)} cy={H/2-tangent.y*(H-2*P)/(2*extent)} r="5" className="lab-point"/>}</Plot><div className="lab-metrics"><Metric label="f(x₀)" value={number(tangent?.y??fn(point))}/><Metric label="Estimated slope" value={number(tangent?.slope??null)} detail="Local finite difference"/></div></div><aside className="lab-controls"><span className="eyebrow eyebrow-accent">EXPERIMENT 01</span><h2>Find the slope.</h2><p>Change the function and move the point. The dashed line approximates the tangent where the numerical check detects a smooth local slope.</p><label htmlFor="lab-expression" className="field-label">Function in x</label><input id="lab-expression" className="field-input" maxLength={180} value={expression} onChange={e=>setExpression(e.target.value)} spellCheck={false} autoComplete="off"/><div className="lab-presets">{['sin(x)','x^2/2','exp(x)/4','abs(x)','1/x'].map(f=><button type="button" key={f} aria-pressed={expression===f} onClick={()=>setExpression(f)}>{f}</button>)}</div>{compiled.error&&<p role="status" className="lab-error">{compiled.error}</p>}<Range id="lab-point" label="Point x₀" value={point} min={-extent} max={extent} onChange={setPoint}/><Range id="lab-extent" label="Axis range" value={extent} min={2} max={10} step={1} onChange={v=>{setExtent(v);setPoint(p=>Math.max(-v,Math.min(v,p)))}}/><p className="lab-note">Try abs(x) at zero: the left and right slopes disagree. Plot sampling is approximate and may miss narrow discontinuities.</p></aside></>
}
function AreaLab(){
  const [kind,setKind]=useState<AreaKind>('sine')
  const [a,setA]=useState(0),[b,setB]=useState(3),[n,setN]=useState(8)
  const f=AREA_FUNCTIONS[kind].fn, width=(b-a)/n
  const sx=(x:number)=>W/2+x*(W-2*P)/8,sy=(y:number)=>H/2-y*(H-2*P)/8
  const exact=signedIntegral(kind,a,b), approx=midpointSum(f,a,b,n)
  return <><div className="lab-stage"><div className="lab-plothead"><span className="eyebrow">02 / SIGNED AREA</span><div className="lab-legend"><span>Function</span><span className="lab-legend-alt">Midpoint rectangles</span></div></div><Plot extent={4} fn={f} label="Function graph with signed midpoint rectangles">{Array.from({length:n},(_,i)=>{const x=a+i*width,y=f(x+width/2);return <rect key={i} className={y>=0?'lab-area-positive':'lab-area-negative'} x={sx(x)} y={Math.min(sy(0),sy(y))} width={Math.max(0,sx(x+width)-sx(x))} height={Math.abs(sy(y)-sy(0))}/>})}</Plot><div className="lab-metrics"><Metric label="Signed integral" value={number(exact)} detail="From known antiderivative"/><Metric label="Midpoint sum" value={number(approx)} detail={`Absolute error ${number(Math.abs(approx-exact))}`}/></div></div><aside className="lab-controls"><span className="eyebrow eyebrow-accent">EXPERIMENT 02</span><h2>Build the integral.</h2><p>Each rectangle represents a midpoint estimate. Below the axis its contribution is negative, not positive.</p><label htmlFor="area-function" className="field-label">Function</label><select className="field-input" id="area-function" value={kind} onChange={e=>setKind(e.target.value as AreaKind)}>{Object.entries(AREA_FUNCTIONS).map(([id,f])=><option key={id} value={id}>{f.label}</option>)}</select><Range id="area-a" label="Lower bound a" value={a} min={-3} max={b} onChange={setA}/><Range id="area-b" label="Upper bound b" value={b} min={a} max={3} onChange={setB}/><Range id="area-n" label="Rectangles" value={n} min={1} max={80} step={1} onChange={setN}/><p className="lab-note">Increase the subdivision count and compare the numerical sum with the analytic value. Equal bounds give zero.</p></aside></>
}
function TaylorLab(){
  const [kind,setKind]=useState<TaylorKind>('sin'),[degree,setDegree]=useState(3),[point,setPoint]=useState(1)
  const f=Math[kind], approx=(x:number)=>taylor(kind,degree,x)
  return <><div className="lab-stage"><div className="lab-plothead"><span className="eyebrow">03 / MACLAURIN SERIES</span><div className="lab-legend"><span>Function</span><span className="lab-legend-alt">Polynomial</span></div></div><Plot extent={4} fn={f} overlay={approx} label="Function and its Taylor polynomial around zero"><path className="lab-marker" d={`M${W/2+point*(W-2*P)/8} ${P}V${H-P}`}/></Plot><div className="lab-metrics"><Metric label="Polynomial at x" value={number(approx(point))}/><Metric label="Absolute error" value={number(Math.abs(f(point)-approx(point)))}/></div></div><aside className="lab-controls"><span className="eyebrow eyebrow-accent">EXPERIMENT 03</span><h2>Approximate the infinite.</h2><p>A Taylor polynomial uses finitely many terms to approximate a function near the expansion center x = 0.</p><label htmlFor="series-function" className="field-label">Function</label><select id="series-function" className="field-input" value={kind} onChange={e=>setKind(e.target.value as TaylorKind)}><option value="sin">sin(x)</option><option value="cos">cos(x)</option><option value="exp">exp(x)</option></select><Range id="series-degree" label="Polynomial degree" value={degree} min={0} max={16} step={1} onChange={setDegree}/><Range id="series-point" label="Evaluate at x" value={point} min={-4} max={4} onChange={setPoint}/><p className="lab-note">Some coefficients are zero: increasing the degree by one does not always change the approximation.</p></aside></>
}
function SurfaceLab(){
  const [kind,setKind]=useState<SurfaceKind>('saddle'),[angle,setAngle]=useState(40),[elevation,setElevation]=useState(28)
  const [x,setX]=useState(1),[y,setY]=useState(1)
  const project=(x:number,y:number,z:number)=>{const p=projectSurface(x,y,z,angle,elevation);return {x:W/2+p.x*70,y:H/2-p.y*70}}
  const point=project(x,y,surfaceHeight(kind,x,y))
  const grid=Array.from({length:19},(_,i)=>-2.7+i*.3)
  const line=(fixed:number,dir:number)=>grid.map((v,i)=>{const a=dir===0?fixed:v,b=dir===0?v:fixed,p=project(a,b,surfaceHeight(kind,a,b));return (i?'L':'M')+p.x.toFixed(2)+','+p.y.toFixed(2)}).join(' ')
  return <><div className="lab-stage"><div className="lab-plothead"><span className="eyebrow">04 / MULTIVARIABLE GEOMETRY</span><div className="lab-legend"><span>Surface mesh</span></div></div><svg className="lab-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Rotatable three-dimensional wireframe surface">{grid.map(v=><g key={v}><path className="lab-mesh" d={line(v,0)}/><path className="lab-mesh-alt" d={line(v,1)}/></g>)}<circle cx={point.x} cy={point.y} r="5" className="lab-point"/></svg><div className="lab-metrics"><Metric label="f(x, y)" value={number(surfaceHeight(kind,x,y))}/><Metric label="Sample point" value={`(${number(x)}, ${number(y)})`}/></div></div><aside className="lab-controls"><span className="eyebrow eyebrow-accent">EXPERIMENT 04</span><h2>Think in three dimensions.</h2><p>Rotate a sampled wireframe of z = f(x, y). The selected point reports the actual function value.</p><label htmlFor="surface-kind" className="field-label">Surface</label><select id="surface-kind" className="field-input" value={kind} onChange={e=>setKind(e.target.value as SurfaceKind)}><option value="saddle">Saddle · (x² − y²)/3</option><option value="paraboloid">Paraboloid · (x² + y²)/4</option><option value="wave">Wave · sin(x) cos(y)</option></select><Range id="surface-angle" label="Azimuth" value={angle} min={0} max={360} step={1} onChange={setAngle}/><Range id="surface-elevation" label="Elevation" value={elevation} min={10} max={80} step={1} onChange={setElevation}/><Range id="surface-x" label="Sample x" value={x} min={-2.5} max={2.5} onChange={setX}/><Range id="surface-y" label="Sample y" value={y} min={-2.5} max={2.5} onChange={setY}/></aside></>
}
export default function LabPage(){
  const [mode,setMode]=useState<Mode>('tangent')
  return <div className="shell lab-shell"><div className="page-top"><div className="breadcrumb"><Link to="/">Today</Link><Icon name="chevron" size={12}/><span>Visual Math Lab</span></div><span className="eyebrow eyebrow-accent">ORBIT / RESEARCH NOTEBOOK</span><h1 className="page-title">Mathematics in motion.</h1><p className="page-subtitle">A local, interactive laboratory. Manipulate the mathematics and see the consequences instantly.</p></div><div className="lab-tabs" aria-label="Experiments">{modes.map(m=><button type="button" key={m.id} aria-pressed={mode===m.id} onClick={()=>setMode(m.id)}><span className="lab-tab-symbol">{m.symbol}</span><span><strong>{m.label}</strong><small>{m.caption}</small></span></button>)}</div><div className="lab-workspace">{mode==='tangent'?<GraphLab/>:mode==='area'?<AreaLab/>:mode==='taylor'?<TaylorLab/>:<SurfaceLab/>}</div><section className="lab-next"><span className="eyebrow">FROM EXPLORATION TO PRACTICE</span><h2>Put the idea to work.</h2><div><Link className="button-secondary" to="/play?mode=endless&topic=derivative">Practice derivatives <Icon name="arrow" size={14}/></Link> <Link className="button-secondary" to="/play?mode=endless&topic=integral">Practice integrals <Icon name="arrow" size={14}/></Link></div></section></div>
}

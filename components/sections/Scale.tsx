import type { CSSProperties } from 'react'
import { land } from '@/components/worldLand'

// Equirectangular, cropped to latitudes 80..-58 (no Antarctica): 1000 x 384 units.
const W = 1000
const H = 384
const px = ([lon, lat]: [number, number]) => [((lon + 180) / 360) * W, ((80 - lat) / 360) * W] as const
const r1 = (n: number) => Math.round(n * 10) / 10
const landPath = land
  .map((ring) => 'M' + ring.map((p) => px(p).map(r1).join(' ')).join('L') + 'Z')
  .join('')

// The two dark dots: Montana (USA) and Monastir (Tunisia), joined by one arc.
const nodes: Record<string, [number, number]> = {
  montana: [-109.6, 47],
  monastir: [10.8, 35.8],
}
const arcs: [string, string][] = [['montana', 'monastir']]
// A quadratic arc bowed upward by a quarter of its length.
function arc(a: [number, number], b: [number, number]) {
  const [x1, y1] = px(a)
  const [x2, y2] = px(b)
  const len = Math.hypot(x2 - x1, y2 - y1)
  const cx = (x1 + x2) / 2
  const cy = Math.min(y1, y2) - len * 0.25
  return `M${r1(x1)} ${r1(y1)}Q${r1(cx)} ${r1(cy)} ${r1(x2)} ${r1(y2)}`
}

const stats = [
  { value: 'USA · Tunisia', label: 'Where we are today' },
  { value: 'Your stack', label: 'Existing tools & infrastructure' },
  { value: '24/7', label: 'Production monitoring' },
] as const

export function Scale() {
  return (
    <section id="scale" className="mx-auto max-w-7xl px-6 py-20">
      <div className="grid items-center gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
        <div data-map="" data-aura-reveal="fade-in" className="order-2 lg:order-1">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="map-svg h-[200px] w-full sm:h-[300px] lg:h-[340px]"
            aria-hidden="true"
          >
            <defs>
              <pattern id="map-dots" width="7.5" height="7.5" patternUnits="userSpaceOnUse">
                <circle cx="3.75" cy="3.75" r="1.7" fill="#a8a8a8" />
              </pattern>
              <mask id="map-land">
                <path d={landPath} fill="#fff" />
              </mask>
            </defs>
            <rect width={W} height={H} fill="url(#map-dots)" mask="url(#map-land)" />
            {arcs.map(([a, b], i) => {
              const d = arc(nodes[a], nodes[b])
              return (
                <g key={a + b} style={{ '--i': i } as CSSProperties}>
                  <path className="map-arc" d={d} pathLength={100} />
                  <path className="map-comet" d={d} pathLength={100} />
                </g>
              )
            })}
            {Object.values(nodes).map((n, i) => {
              const [cx, cy] = px(n).map(r1)
              return (
                <g key={i} className="map-node" style={{ '--i': i } as CSSProperties}>
                  <circle className="map-pulse" cx={cx} cy={cy} r="4" />
                  <circle cx={cx} cy={cy} r="5.5" fill="#0a0a0a" stroke="#fff" strokeWidth="2.5" />
                </g>
              )
            })}
          </svg>
        </div>

        <div className="order-1 lg:order-2">
          <p
            data-aura-reveal="fade-up"
            className="mb-4 font-mono text-xs leading-4 font-medium tracking-[-0.04em] text-neutral-900"
          >
            AT SCALE
          </p>
          <h2
            data-aura-reveal="fade-up"
            data-aura-delay="100"
            className="text-4xl leading-[44px] font-normal tracking-tight text-neutral-950 md:text-5xl md:leading-[52px]"
          >
            Engineered for scale.
          </h2>
          <p
            data-aura-reveal="fade-up"
            data-aura-delay="200"
            className="mt-5 max-w-md text-base leading-7 font-light text-neutral-600"
          >
            Based in the USA and Tunisia, building toward clients worldwide. We build on the infrastructure you
            already run, so the system grows with the business.
          </p>
          <dl
            data-aura-reveal="fade-up"
            data-aura-delay="300"
            className="mt-8 grid grid-cols-[1.3fr_1fr_1fr] gap-3 border-t border-neutral-200 pt-6 sm:gap-4"
          >
            {stats.map((s) => (
              <div key={s.value}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-lg leading-7 whitespace-nowrapfont-normal tracking-tight text-neutral-950">{s.value}</dd>
                <dd aria-hidden="true" className="mt-1 text-xs leading-4 font-light text-neutral-500">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

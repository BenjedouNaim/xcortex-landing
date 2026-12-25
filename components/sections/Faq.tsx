import type { CSSProperties } from 'react'
import { Icon } from '@/components/Icon'
import { land } from '@/components/worldLand'
import { faq } from '@/content/faq'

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

// The accordion is plain HTML; public/scripts/motion.js toggles it (aria-expanded, is-open, max-height).
export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-7xl px-6 pt-28 pb-24 lg:pt-36 lg:pb-32">
      <div className="grid items-start gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <h2
            data-aura-reveal="fade-up"
            className="text-[2.6rem] leading-none font-light tracking-[-0.05em] text-neutral-950 sm:text-6xl lg:text-7xl"
          >
            Questions
          </h2>
          <figure data-map="" data-aura-reveal="fade-in" className="mt-12 lg:mt-16">
            <svg
            viewBox={`0 0 ${W} ${H}`}
            className="map-svg h-auto w-full"
            aria-hidden="true"
          >
            <defs>
              <pattern id="map-dots" width="7.5" height="7.5" patternUnits="userSpaceOnUse">
                <circle cx="3.75" cy="3.75" r="1.7" fill="#8a8a8a" />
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
            <figcaption className="mt-5 text-base leading-6 font-light text-neutral-600">
              Based in the USA and Tunisia, building toward clients worldwide.
            </figcaption>
          </figure>
        </div>

        <div className="border-b border-neutral-200">
          {faq.map(({ q, a }, i) => (
            <div key={q} data-aura-reveal="fade-up" className="faq-item border-t border-neutral-200">
              <h3>
                <button
                  type="button"
                  id={`faq-button-${i}`}
                  aria-expanded="false"
                  aria-controls={`faq-panel-${i}`}
                  className="faq-trigger flex w-full items-center justify-between gap-6 py-6 text-left text-xl leading-7 font-normal tracking-tight text-neutral-950"
                >
                  {q}
                  <Icon icon="solar:add-circle-linear" className="faq-icon shrink-0 text-2xl text-neutral-500" />
                </button>
              </h3>
              <div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-button-${i}`} className="faq-body">
                <p className="max-w-xl pb-7 text-base leading-7 font-light text-neutral-600">{a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

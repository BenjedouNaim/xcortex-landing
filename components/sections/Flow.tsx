import type { CSSProperties } from 'react'
import { Icon } from '@/components/Icon'

// The transformation scene: sources -> layered intelligence -> actions (globals.css, "Capabilities flow").
// From lg up everything sits on one 1000-wide stage, so the % positions below and the SVG viewBox share units.
// Below lg the three groups stack as plain blocks and the wires are hidden.
const sources = [
  { icon: 'solar:database-linear', label: 'Databases', x: 205, y: 225 },
  { icon: 'solar:global-linear', label: 'Web & SaaS', x: 128, y: 300 },
  { icon: 'solar:code-square-linear', label: 'APIs & events', x: 238, y: 358 },
  { icon: 'solar:cloud-linear', label: 'Cloud storage', x: 150, y: 430 },
  { icon: 'solar:document-text-linear', label: 'Documents', x: 255, y: 500 },
]
const actions = [
  { icon: 'solar:check-circle-linear', title: 'Workflow automated', status: 'Executed', y: 250 },
  { icon: 'solar:bolt-linear', title: 'Systems updated', status: 'Synced', y: 350 },
  { icon: 'solar:chart-2-linear', title: 'Decision verified', status: 'Verified', y: 450 },
]
const CX = 500
const CY = 345
const inPorts = [318, 330, 342, 354, 366]
const outPorts = [330, 345, 360]
// The stage shows y 70..600 of the scene (the top is only headings).
const Y0 = 70
const H = 530
const pct = (v: number, of: number) => `${(v / of) * 100}%`
const py = (y: number) => pct(y - Y0, H)

function Wire({ d, i, dir }: { d: string; i: number; dir: 'in' | 'out' }) {
  return (
    <g className={`flow-${dir}`} style={{ '--i': i } as CSSProperties}>
      <path className="flow-base" d={d} pathLength={100} />
      <path className="flow-comet" d={d} pathLength={100} />
    </g>
  )
}

export function Flow() {
  return (
    <div data-flow="" data-aura-reveal="fade-in" className="relative">
      <div className="mx-auto max-w-3xl text-center">
        <p className="mb-4 font-mono text-xs font-medium tracking-[-0.04em] text-neutral-900">THE TRANSFORMATION</p>
        <h2 className="text-3xl leading-tight font-normal tracking-tight text-balance text-neutral-950 md:text-4xl md:leading-10 lg:text-5xl lg:leading-none">
          From information to intelligence to action.
        </h2>
      </div>

      <div className="flow-stage">
        <svg className="flow-floor" viewBox={`0 ${Y0} 1000 ${H}`} aria-hidden="true">
          <defs>
            <radialGradient id="flow-shadow">
              <stop offset="0" stopColor="#000" stopOpacity=".22" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={CX} cy={CY + 55} rx="490" ry="150" />
          <ellipse cx={CX} cy={CY + 55} rx="330" ry="100" />
          <ellipse className="flow-orbit" cx={CX} cy={CY + 55} rx="200" ry="62" />
          <ellipse cx={CX} cy={CY + 55} rx="112" ry="35" />
          <ellipse className="flow-halo" cx={CX} cy={CY + 55} rx="112" ry="35" />
          <ellipse cx={CX} cy={CY + 62} rx="150" ry="40" fill="url(#flow-shadow)" stroke="none" />
          {[[80, 470], [235, 515], [690, 470], [880, 520], [365, 455], [610, 452]].map(([x, y]) => (
            <circle key={x} className="flow-speck" cx={x} cy={y} r="2.6" />
          ))}
        </svg>

        <svg className="flow-wires" viewBox={`0 ${Y0} 1000 ${H}`} aria-hidden="true">
          {sources.map((s, i) => (
            <Wire key={s.label} i={i} dir="in" d={`M${s.x} ${s.y}C${s.x + 110} ${s.y} 300 ${inPorts[i]} 405 ${inPorts[i]}`} />
          ))}
          {actions.map((a, i) => (
            <Wire key={a.title} i={i} dir="out" d={`M595 ${outPorts[i]}C680 ${outPorts[i]} 670 ${a.y} 762 ${a.y}`} />
          ))}
          {[[318, 300], [340, 352], [672, 300], [690, 405]].map(([x, y]) => (
            <circle key={x} className="flow-knot" cx={x} cy={y} r="3.5" />
          ))}
        </svg>

        <div className="flow-group">
          <div className="flow-head" style={{ left: pct(60, 1000) }}>
            <p className="flow-step">01. Information</p>
            <h3 className="flow-title">Data sources</h3>
            <p className="flow-sub">APIs, databases, files, and more.</p>
          </div>
          <ul data-flow-in="" className="flow-sources">
            {sources.map((s, i) => (
              <li
                key={s.label}
                className="flow-tile"
                style={{ left: pct(s.x, 1000), top: py(s.y), '--i': i } as CSSProperties}
              >
                <Icon icon={s.icon} />
                <span className="sr-only">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flow-group">
          <div className="flow-head flow-head-mid" style={{ left: pct(380, 1000) }}>
            <p className="flow-step">02. Intelligence</p>
            <h3 className="flow-title">Analysis &amp; reasoning</h3>
            <p className="flow-sub">Understand · Reason · Decide</p>
          </div>
          <div className="flow-core" aria-hidden="true">
            <div data-flow-stack="" className="flow-stack">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flow-plate" data-base={i === 0 ? '' : undefined} style={{ '--i': i } as CSSProperties}>
                  <span className="flow-edge" />
                  <span className="flow-face">
                    {(i === 0 || i === 3) && (
                      <svg viewBox="-10 -10 20 20" className="flow-star">
                        <path d="M0-9C.8-2.6 2.6-.8 9 0 2.6.8.8 2.6 0 9-.8 2.6-2.6.8-9 0-2.6-.8-.8-2.6 0-9Z" />
                      </svg>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flow-group">
          <div className="flow-head" style={{ left: pct(762, 1000) }}>
            <p className="flow-step">03. Action</p>
            <h3 className="flow-title">Automated execution</h3>
            <p className="flow-sub">Work continues without a hand-off.</p>
          </div>
          <ul data-flow-out="" className="flow-actions">
            {actions.map((a, i) => (
              <li key={a.title} className="flow-card" style={{ top: py(a.y), '--i': i } as CSSProperties}>
                <span className="flow-card-icon">
                  <Icon icon={a.icon} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] leading-5 text-neutral-950">{a.title}</span>
                  <span data-flow-badge="" className="block font-mono text-[10px] leading-4 text-neutral-400">
                    <span data-flow-real="">{a.status}</span>
                    <span data-flow-pend="" aria-hidden="true" className="hidden">
                      ···
                    </span>
                  </span>
                </span>
                <svg viewBox="0 0 48 20" className="flow-spark" aria-hidden="true">
                  <path d="M1 17C8 17 9 9 16 11S25 15 30 9 40 4 47 2" pathLength={100} />
                </svg>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row lg:mt-2">
        <a
          href="#systems"
          className="group flex w-fit items-center justify-center gap-3 rounded-full bg-neutral-950 px-6 py-3 text-sm font-normal text-white shadow-[0_10px_24px_-12px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:-translate-y-0.5"
        >
          <span>See what we build</span>
          <Icon icon="solar:arrow-right-linear" className="text-lg transition-transform group-hover:translate-x-1" />
        </a>
        <a
          href="#final-cta"
          className="flex w-fit items-center justify-center rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-normal text-neutral-900 shadow-[inset_0_1px_0_white] transition-all hover:bg-neutral-50"
        >
          Start a project →
        </a>
      </div>
    </div>
  )
}

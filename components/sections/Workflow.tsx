import type { CSSProperties } from 'react'
import { Icon } from '@/components/Icon'

const steps = [
  {
    n: '01',
    icon: 'solar:magnifer-linear',
    title: 'Understand',
    body: 'Map the problem, the data, the users, and the outcome.',
    tag: 'Context defined',
  },
  {
    n: '02',
    icon: 'solar:ruler-angular-linear',
    title: 'Design',
    body: 'Architecture, intelligence layer, integrations, and boundaries.',
    tag: 'System designed',
  },
  {
    n: '03',
    icon: 'solar:code-square-linear',
    title: 'Engineer',
    body: 'Software, AI, automation, and infrastructure built for production.',
    tag: 'System built',
  },
  {
    n: '04',
    icon: 'solar:restart-circle-linear',
    title: 'Evolve',
    body: 'Measure real usage, then improve and extend.',
    tag: 'System evolving',
  },
] as const

export function Workflow() {
  return (
    <section id="workflow" className="max-w-7xl mx-auto px-6 py-20">
      <div className="text-center max-w-5xl mx-auto mb-16">
        <p
          data-aura-reveal="fade-up"
          className="font-mono text-xs font-medium tracking-[-0.04em] text-neutral-900 mb-4"
        >
          HOW WE ENGINEER
        </p>
        <h2
          data-aura-reveal="fade-up"
          data-aura-delay="100"
          className="text-4xl md:text-5xl md:leading-none lg:text-6xl lg:leading-none font-normal tracking-tight text-neutral-950 leading-[1.05] max-w-5xl mx-auto"
        >
          From problem
          <span className="block">to production.</span>
        </h2>
        <p
          data-aura-reveal="fade-up"
          data-aura-delay="200"
          className="mt-6 max-w-3xl mx-auto text-base md:text-lg md:leading-7 leading-8 text-neutral-600 font-light"
        >
          We do not start with a model. We start with the problem, design the system around it, then engineer the
          smallest reliable solution that can create real value.
        </p>
      </div>

      {/* Scroll timeline (globals.css, "Workflow timeline"): the rail fills and each step lights as it passes. */}
      <div data-wf="" className="wf">
        <svg className="wf-loop" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M390 58C380 6 20 6 10 58" pathLength={100} />
        </svg>
        <span className="wf-loop-label" aria-hidden="true">
          iterate
        </span>
        <ol className="wf-steps">
          {steps.map((s, i) => (
            <li key={s.n} className="wf-step" style={{ '--i': i } as CSSProperties}>
              <span className="wf-node" aria-hidden="true">
                <span className="font-mono text-[13px] leading-4 font-semibold">{s.n}</span>
              </span>
              <div className="wf-body">
                <div className="flex items-center gap-3 lg:justify-center">
                  <Icon icon={s.icon} className="text-xl text-neutral-900" />
                  <h3 className="text-xl leading-7 font-normal tracking-tight text-neutral-950">{s.title}</h3>
                </div>
                <p className="mt-2 text-sm leading-6 font-light text-neutral-500">{s.body}</p>
                <span className="wf-tag">
                  <span className="h-1.5 w-1.5 rounded-full bg-neutral-900" />
                  {s.tag}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-14 flex flex-col sm:flex-row justify-center items-center gap-3">
        <a
          href="#systems"
          className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 bg-linear-to-b from-white to-neutral-50 border border-neutral-200 text-neutral-700 text-sm font-normal shadow-[0_6px_16px_rgba(0,0,0,0.06),inset_0_1px_0_white] hover:from-neutral-50 hover:to-neutral-100 hover:-translate-y-0.5 transition-all duration-300"
        >
          Explore our systems →
        </a>
        <a
          href="#final-cta"
          className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 bg-linear-to-b from-neutral-900 to-black border border-neutral-800 text-white text-sm font-normal shadow-[0_10px_24px_rgba(0,0,0,0.26),inset_0_1px_0_rgba(255,255,255,0.35)] hover:from-neutral-800 hover:to-neutral-900 hover:-translate-y-0.5 transition-all duration-300"
        >
          Start a project
          <Icon icon="solar:arrow-right-linear" className="text-lg" />
        </a>
      </div>
    </section>
  )
}

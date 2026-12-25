import type { CSSProperties } from 'react'

const steps = [
  { title: 'Understand', body: 'The problem, the data, and the people doing the work today.' },
  { title: 'Design', body: 'What gets built, what it connects to, and where a person decides.' },
  { title: 'Engineer', body: 'Software, AI and automation, built to run in production.' },
  { title: 'Evolve', body: 'We watch real usage, then improve and extend it.' },
]

export function Workflow() {
  return (
    <section id="workflow" className="border-y border-neutral-200 bg-neutral-50">
      <div className="mx-auto max-w-7xl px-6 py-28 lg:py-36">
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
          <h2
            data-aura-reveal="fade-up"
            className="text-[2.6rem] leading-none font-light tracking-[-0.05em] text-neutral-950 sm:text-6xl lg:text-7xl"
          >
            From problem to production
          </h2>
          <p
            data-aura-reveal="fade-up"
            data-aura-delay="100"
            className="max-w-md text-lg leading-7 font-light text-neutral-600"
          >
            We don’t start with a model. We start with the problem, then build the smallest thing that solves it.
          </p>
        </div>

        {/* Scroll timeline (globals.css, "Workflow timeline"): the rail fills and each step lights as it passes. */}
        <div data-wf="" className="wf">
          <svg className="wf-loop" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M390 58C380 6 20 6 10 58" pathLength={100} />
          </svg>
          <span className="wf-loop-label" aria-hidden="true">
            repeat
          </span>
          <ol className="wf-steps">
            {steps.map((s, i) => (
              <li key={s.title} className="wf-step" style={{ '--i': i } as CSSProperties}>
                <span className="wf-node" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="wf-body">
                  <h3 className="text-2xl leading-8 font-normal tracking-tight text-neutral-950">{s.title}</h3>
                  <p className="mt-2 text-base leading-6 font-light text-neutral-600">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

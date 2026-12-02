import type { CSSProperties } from 'react'
import { Icon } from '@/components/Icon'

const trustPills = [
  { icon: 'solar:cpu-bolt-linear', label: 'Full-Stack Architecture' },
  { icon: 'solar:shield-check-linear', label: 'Deterministic Guardrails' },
  { icon: 'solar:restart-circle-linear', label: 'Continuous Observability' },
] as const

// Bottom (i = 0) to top. The dark plate is the model: "AI is one layer".
const layers = [
  {
    title: 'Data & Retrieval',
    body: 'Structured & unstructured data processing, vector embeddings, and real-time retrieval.',
    tags: 'Documents · Databases · Vector Embeddings',
  },
  {
    title: 'Intelligence & Context',
    body: 'LLMs, vision models, multi-agent memory, and dynamic context windows.',
    tags: 'LLM Models · Reasoning · Memory',
    ai: true,
  },
  {
    title: 'Logic & Validation',
    body: 'Deterministic business rules, verification pipelines, and security guardrails.',
    tags: 'Rules · Verification · Guardrails',
  },
  {
    title: 'Action & Interfaces',
    body: 'Tool execution, webhooks, SaaS APIs, and bespoke software interfaces.',
    tags: 'Tool Calling · Webhooks · Workflows · UI Dashboards',
  },
]

export function Architecture() {
  return (
    <section id="architecture" className="mx-auto max-w-7xl px-6 py-20">
      <div className="mx-auto mb-10 max-w-5xl text-center lg:mb-4">
        <p
          data-aura-reveal="fade-up"
          className="mb-4 font-mono text-xs font-medium tracking-[-0.04em] text-neutral-900"
        >
          THE SYSTEM
        </p>
        <h2
          data-aura-reveal="fade-up"
          data-aura-delay="100"
          className="mx-auto max-w-5xl text-4xl leading-[1.05] font-normal tracking-tight text-neutral-950 md:text-5xl md:leading-none lg:text-6xl lg:leading-none"
        >
          AI is one layer.
          <span className="block">The system is everything around it.</span>
        </h2>
        <p
          data-aura-reveal="fade-up"
          data-aura-delay="200"
          className="mx-auto mt-6 max-w-3xl text-base leading-8 font-light text-neutral-600 md:text-lg md:leading-7"
        >
          Reliable AI products require more than a model. Data, retrieval, business logic, orchestration, interfaces,
          infrastructure, and evaluation all have to work together.
        </p>
      </div>

      {/* Layer stack: CSS 3D plates that separate as the section scrolls in (globals.css, "Architecture layers"). */}
      <div className="arch-stage" data-arch>
        <div className="arch-view" aria-hidden="true">
          <div className="arch-stack">
            {layers.map((l, i) => (
              <div
                key={l.title}
                className="arch-plate"
                data-arch-plate={l.ai ? 'ai' : ''}
                style={{ '--i': i } as CSSProperties}
              >
                <span className="arch-edge" />
                <span className="arch-face" />
              </div>
            ))}
          </div>
          <span className="arch-axis" />
          <span className="arch-packet" />
        </div>
        <ol className="arch-labels">
          {[...layers].reverse().map((l, r) => {
            const i = layers.length - 1 - r
            return (
              <li
                key={l.title}
                className={`arch-label ${i % 2 ? 'arch-left' : 'arch-right'}`}
                style={{ '--i': i } as CSSProperties}
              >
                <span className="arch-lead" aria-hidden="true" />
                <div>
                  <p className="flex items-center gap-2 font-mono text-[10px] tracking-[-0.02em] text-neutral-400 lg:[.arch-left_&]:justify-end">
                    Layer 0{i + 1}
                    {l.ai && (
                      <span className="rounded-full bg-neutral-950 px-1.5 py-px text-[9px] leading-[13px] text-white">AI</span>
                    )}
                  </p>
                  <h3 className="mt-1 text-[15px] leading-6 font-normal tracking-tight text-neutral-950">{l.title}</h3>
                  <p className="mt-1 text-xs leading-5 font-light text-neutral-500">{l.body}</p>
                  <p className="mt-1.5 font-mono text-[10px] tracking-[-0.02em] text-neutral-400">{l.tags}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>

      <div data-aura-reveal="fade-up" className="mt-12 flex flex-col items-center gap-5 lg:mt-6">
        <p className="max-w-xl text-center text-sm leading-6 font-light text-neutral-500">
          Continuous evaluation and telemetry across every layer: model drift, latency, and output validation
          monitored 24/7.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {trustPills.map((pill) => (
            <span
              key={pill.label}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200/80 bg-white px-4 py-2 text-xs font-light text-neutral-600 shadow-[0_8px_20px_-16px_rgba(0,0,0,0.24),inset_0_1px_0_white]"
            >
              <Icon icon={pill.icon} className="text-base text-neutral-900" />
              {pill.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

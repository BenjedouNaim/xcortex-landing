import { Act, Build, Connect, Decide, Evolve, Understand } from '@/components/sections/SystemDiagrams'

const cards = [
  {
    title: 'Understand',
    pill: 'Perception & RAG',
    body: 'Read, classify, and search across documents and data.',
    tags: ['Document Intelligence', 'RAG', 'LLMs', 'Vision AI'],
    Diagram: Understand,
  },
  {
    title: 'Decide',
    pill: 'Reasoning & Logic',
    body: 'Context, rules, and models combined into reliable decisions.',
    tags: ['AI Agents', 'Decision Systems', 'Routing', 'BI'],
    Diagram: Decide,
  },
  {
    title: 'Act',
    pill: 'Execution & Flow',
    body: 'Workflows that run the next step in the tools you use.',
    tags: ['AI Automation', 'Agentic Workflows', 'Tool Calling', 'APIs'],
    Diagram: Act,
  },
  {
    title: 'Build',
    pill: 'Full-Stack Systems',
    body: 'Production software built around your users and data.',
    tags: ['SaaS Platforms', 'Web Apps', 'Internal Tools', 'Cloud'],
    Diagram: Build,
  },
  {
    title: 'Connect',
    pill: 'Integration Layer',
    body: 'Intelligence that works across the systems you already run.',
    tags: ['APIs', 'Databases', 'CRMs', 'Cloud Services'],
    Diagram: Connect,
  },
  {
    title: 'Evolve',
    pill: 'Continuous Delivery',
    body: 'Monitored, measured, and improved after launch.',
    tags: ['Observability', 'Evaluation', 'Optimization', 'CI/CD'],
    Diagram: Evolve,
  },
]

export function Systems() {
  return (
    <section id="systems" className="mx-auto max-w-7xl px-6 py-20">
      <div className="mx-auto mb-14 max-w-5xl text-center">
        <p
          data-aura-reveal="fade-up"
          className="mb-4 font-mono text-xs font-medium tracking-[-0.04em] text-neutral-900"
        >
          WHAT WE BUILD
        </p>
        <h2
          data-aura-reveal="fade-up"
          data-aura-delay="100"
          className="mx-auto max-w-5xl text-4xl leading-[1.05] font-normal tracking-tight text-neutral-950 md:text-5xl md:leading-none lg:text-6xl lg:leading-none"
        >
          Intelligent systems.
          <span className="block">Built for real work.</span>
        </h2>
        <p
          data-aura-reveal="fade-up"
          data-aura-delay="200"
          className="mx-auto mt-6 max-w-3xl text-base leading-8 font-light text-neutral-600 md:text-lg md:leading-7"
        >
          We combine AI, software engineering, automation, and data into systems
          that are useful in production — not just impressive in a demo.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ title, pill, body, tags, Diagram }) => (
          <div
            key={title}
            data-aura-reveal="fade-up"
            data-sys=""
            className="flex flex-col rounded-[2rem] border border-white p-3 shadow-[0_10px_28px_-18px_rgba(0,0,0,0.24),inset_0_1px_0_white] transition-all duration-300 hover:-translate-y-1"
          >
            <div className="rounded-[1.5rem] border border-neutral-100 bg-neutral-50 shadow-[inset_0_1px_0_white]">
              <Diagram />
            </div>
            <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-xl leading-7 font-normal tracking-tight text-neutral-950">{title}</h3>
                <span className="rounded-full border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[10px] leading-4 text-neutral-500">
                  {pill}
                </span>
              </div>
              <p className="mt-2 mb-5 flex-1 text-sm leading-6 font-light text-neutral-500">{body}</p>
              <div className="flex flex-wrap gap-1.5 border-t border-neutral-100 pt-4">
                {tags.map((t) => (
                  <span key={t} className="rounded-sm bg-neutral-50 px-2 py-0.5 font-mono text-[10px] leading-4 text-neutral-500">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

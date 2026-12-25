import Image from 'next/image'

// Bottom ring to top. motion.js writes the layer being read into the section's data-step (1-4) as the scene scrolls.
const layers = [
  { title: 'Data', body: 'Your documents, databases and tools, read as they are.' },
  { title: 'Model', body: 'Works out what it is looking at and what should happen next.' },
  { title: 'Rules', body: 'Your limits and approvals, checked before anything happens.' },
  { title: 'Action', body: 'The record updated, the reply sent, the job booked.' },
]

export function Stack() {
  return (
    <section id="system" data-stack="" className="stack">
      <div className="stack-pin">
        <div className="stack-text">
          <h2 className="stack-title font-light tracking-[-0.045em] text-balance text-white">
            AI is one layer. The system is everything around it.
          </h2>
          <ol className="stack-list">
            {layers.map((l) => (
              <li key={l.title} className="stack-item">
                <h3 className="stack-name font-normal tracking-tight">{l.title}</h3>
                <p className="mt-1 text-base leading-6 font-light">{l.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="stack-view">
          <Image src="/rings-stack.webp" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain" />
          <canvas data-ring="stack" aria-hidden="true" className="absolute inset-0 h-full w-full opacity-0" />
        </div>
      </div>
    </section>
  )
}

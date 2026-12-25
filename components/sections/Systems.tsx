import { Act, Build, Decide, Understand } from '@/components/sections/SystemDiagrams'
import { services } from '@/content/services'

const diagrams = [Understand, Decide, Act, Build]

export function Systems() {
  return (
    <section id="systems" className="mx-auto max-w-7xl px-6 pt-28 pb-16 lg:pt-36">
      <h2
        data-aura-reveal="fade-up"
        className="text-[2.6rem] leading-none font-light tracking-[-0.05em] text-neutral-950 sm:text-6xl lg:text-7xl"
      >
        What we build
      </h2>
      <ul className="mt-12 lg:mt-20">
        {services.map(({ name, summary }, i) => {
          const Diagram = diagrams[i]
          return (
            <li
              key={name}
              data-aura-reveal="fade-up"
              data-sys=""
              className="grid items-center gap-6 border-t border-neutral-200 py-10 md:grid-cols-[1fr_minmax(0,26rem)] md:gap-16 lg:grid-cols-[1fr_minmax(0,34rem)] lg:py-14"
            >
              <div>
                <h3 className="text-3xl leading-tight font-normal tracking-[-0.03em] text-neutral-950 lg:text-[2.75rem] lg:leading-[1.05]">
                  {name}
                </h3>
                <p className="mt-3 max-w-sm text-lg leading-7 font-light text-neutral-600">{summary}</p>
              </div>
              <Diagram />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

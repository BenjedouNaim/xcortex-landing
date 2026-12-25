import Image from 'next/image'
import { Icon } from '@/components/Icon'
import { site } from '@/content/site'

export function FinalCta() {
  return (
    <section id="final-cta" className="relative overflow-hidden bg-[#050505] text-white">
      <div className="final-grid mx-auto grid max-w-7xl items-center px-6 pt-28 pb-20 lg:min-h-[min(46rem,100svh)] lg:grid-cols-[1.15fr_1fr] lg:gap-10 lg:pt-24 lg:pb-12">
        <div className="relative z-10">
          <h2
            data-aura-reveal="fade-up"
            className="text-[3.25rem] leading-[0.95] font-light tracking-[-0.06em] sm:text-7xl lg:text-[min(6.2rem,14svh)]"
          >
            Bring us the problem.
          </h2>
          <p
            data-aura-reveal="fade-up"
            data-aura-delay="100"
            className="mt-7 max-w-md text-lg leading-7 font-light text-neutral-300"
          >
            One email is enough to start. Tell us what takes too long, and we’ll tell you what we’d build.
          </p>
          <div data-aura-reveal="fade-up" data-aura-delay="200" className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-5">
            <a
              href={`mailto:${site.email}`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 text-base font-normal text-neutral-950 transition-colors duration-300 hover:bg-neutral-200"
            >
              Start a project
              <Icon icon="solar:arrow-right-linear" className="text-lg" />
            </a>
            <span className="text-base font-light text-neutral-300 select-all">{site.email}</span>
          </div>
        </div>
        <div className="final-view relative order-first -mx-6 h-[19rem] sm:h-[24rem] lg:order-none lg:mx-0 lg:h-[min(36rem,72svh)]">
          <Image src="/rings-lock.webp" alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-contain" />
          <canvas data-ring="lock" aria-hidden="true" className="absolute inset-0 h-full w-full opacity-0" />
        </div>
      </div>
    </section>
  )
}

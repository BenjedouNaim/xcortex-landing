import { Icon } from '@/components/Icon'
import Image from 'next/image'

export function Hero() {
  return (
    <section className="relative flex w-full items-center overflow-hidden bg-white pt-32 pb-[21rem] md:pt-40 md:pb-[27rem] lg:min-h-[min(100svh,60rem)] lg:pt-28 lg:pb-12">
      <div data-intro-zoom className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[23rem] md:h-[30rem] md:-translate-x-[19%] lg:h-full lg:translate-x-0">
        <Image
          src="/hero.jpg"
          alt=""
          fill
          sizes="100vw"
          quality={70}
          preload
          fetchPriority="high"
          data-scroll-speed="-1.5"
          className="h-full w-full object-cover object-right select-none"
        />
        {/* Live rings (public/scripts/rings.js). Empty and transparent until the script fades it in over the photo. */}
        <canvas
          data-ring="hero"
          data-scroll-speed="-1.5"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-0"
        />
        <div className="absolute inset-y-0 left-0 hidden w-3/5 bg-linear-to-r from-white via-white/70 to-transparent lg:block"></div>
        <div className="absolute inset-x-0 top-0 h-24 bg-linear-to-b from-white to-transparent lg:hidden"></div>
      </div>
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
          <h1
            data-scroll-speed="0.5"
            data-aura-reveal="fade-up"
            data-aura-delay="100"
            className="text-[2.75rem] leading-[0.92] font-light tracking-[-0.075em] text-neutral-950 sm:text-[4rem] md:text-[4.8rem] lg:text-[min(5.6rem,13.5svh)] xl:text-[min(6.2rem,13.5svh)]"
            style={{ textShadow: '0 1px 1px rgba(255,255,255,0.8)' }}
          >
            <span className="sr-only">
              Xcortex, an AI software, automation and engineering agency
            </span>
            <span className="block">Intelligence.</span>
            <span className="mt-1 block sm:mt-2">Engineered.</span>
            <span className="mt-3 block sm:mt-4">
              <span
                id="hero-pill-track"
                className="max-w-full rounded-xl px-3.5 py-1.5 sm:rounded-2xl sm:px-5 sm:py-2 md:rounded-[1.25rem] md:px-6 md:py-2.5"
              >
                <span id="hero-pill-box" aria-hidden="true"></span>
                <span
                  id="hero-pill-text"
                  className="text-[1.4rem] leading-tight font-normal tracking-[-0.04em] whitespace-nowrap sm:text-[2.2rem] md:text-[2.85rem] lg:text-[min(3.1rem,7.4svh)] xl:text-[min(3.4rem,7.4svh)]"
                >
                  For what comes next.
                </span>
              </span>
            </span>
          </h1>
          <p
            data-aura-reveal="fade-up"
            data-aura-delay="200"
            className="mx-auto mt-6 max-w-md text-lg leading-7 font-light text-neutral-600 md:mt-[min(2rem,4svh)] md:text-xl md:leading-8 lg:mx-0"
          >
            We build AI software and automation that does real work inside your business.
          </p>
          <div
            data-aura-reveal="fade-up"
            data-aura-delay="300"
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-[min(2.5rem,5svh)] lg:justify-start"
          >
            <a
              href="#final-cta"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-neutral-800 bg-linear-to-b from-neutral-900 to-black px-6 py-3.5 text-sm font-normal text-white shadow-[0_10px_24px_rgba(0,0,0,0.26),inset_0_1px_0_rgba(255,255,255,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:from-neutral-800 hover:to-neutral-900 active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.18)] sm:w-auto"
            >
              Start a project
              <Icon icon="solar:arrow-right-linear" className="text-lg" />
            </a>
            <a
              href="#system"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-neutral-200 bg-linear-to-b from-white to-neutral-50 px-6 py-3.5 text-sm font-normal text-neutral-700 shadow-[0_4px_12px_rgba(0,0,0,0.05),inset_0_1px_0_white] transition-all duration-300 hover:-translate-y-0.5 hover:from-neutral-50 hover:to-neutral-100 sm:w-auto"
            >
              See how it works
              <Icon
                icon="solar:arrow-right-linear"
                className="text-lg text-neutral-900"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

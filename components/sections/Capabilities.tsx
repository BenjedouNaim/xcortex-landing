import { Icon } from '@/components/Icon'
import { Flow } from '@/components/sections/Flow'

export function Capabilities() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="relative z-10 flex w-full flex-col gap-y-16">
        <div className="max-w-3xl">
          <p
            data-aura-reveal="fade-up"
            className="mb-4 font-mono text-xs font-medium tracking-[-0.04em] text-neutral-900"
          >
            THE PROBLEM
          </p>
          <h2
            data-aura-reveal="fade-up"
            data-aura-delay="100"
            className="max-w-5xl text-4xl leading-[1.05] font-normal tracking-tight text-neutral-950 md:text-5xl md:leading-none lg:text-6xl lg:leading-none"
          >
            Software should do more.
            <span className="block">Not just respond.</span>
          </h2>
          <p
            data-aura-reveal="fade-up"
            data-aura-delay="200"
            className="mt-5 max-w-2xl text-base leading-8 font-light text-neutral-600 md:text-lg md:leading-7"
          >
            Most software waits for instructions. Modern systems can understand
            context, reason across information, and take action. Xcortex builds
            the systems that make that possible.
          </p>
        </div>
        <div
          data-aura-stagger=""
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8"
        >
          <div
            data-aura-reveal="fade-up"
            className="group flex flex-col gap-4 rounded-[2rem] border border-white p-6 shadow-[0_10px_28px_-20px_rgba(0,0,0,0.24),inset_0_1px_0_white] transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100 text-neutral-900 shadow-[inset_0_1px_0_white]">
              <Icon
                icon="solar:folder-with-files-linear"
                className="text-2xl"
              />
            </div>
            <div>
              <h3 className="text-lg font-normal tracking-tight text-neutral-950">
                Context gets lost
              </h3>
              <p className="mt-3 text-sm leading-7 font-light text-neutral-600">
                Data, documents, conversations, and business knowledge are
                scattered across tools that were never designed to understand
                the whole picture.
              </p>
            </div>
          </div>
          <div
            data-aura-reveal="fade-up"
            className="group flex flex-col gap-4 rounded-[2rem] border border-white p-6 shadow-[0_10px_28px_-20px_rgba(0,0,0,0.24),inset_0_1px_0_white] transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100 text-neutral-900 shadow-[inset_0_1px_0_white]">
              <Icon icon="solar:refresh-circle-linear" className="text-2xl" />
            </div>
            <div>
              <h3 className="text-lg font-normal tracking-tight text-neutral-950">
                Manual work persists
              </h3>
              <p className="mt-3 text-sm leading-7 font-light text-neutral-600">
                Teams spend time moving information between systems, checking
                repetitive tasks, and doing work software should already handle.
              </p>
            </div>
          </div>
          <div
            data-aura-reveal="fade-up"
            className="group flex flex-col gap-4 rounded-[2rem] border border-white p-6 shadow-[0_10px_28px_-20px_rgba(0,0,0,0.24),inset_0_1px_0_white] transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100 text-neutral-900 shadow-[inset_0_1px_0_white]">
              <Icon icon="solar:cpu-bolt-linear" className="text-2xl" />
            </div>
            <div>
              <h3 className="text-lg font-normal tracking-tight text-neutral-950">
                Intelligence stays isolated
              </h3>
              <p className="mt-3 text-sm leading-7 font-light text-neutral-600">
                A model alone is not a system. Real value comes from connecting
                intelligence to your data, tools, workflows, and decisions.
              </p>
            </div>
          </div>
          <div
            data-aura-reveal="fade-up"
            className="group flex flex-col gap-4 rounded-[2rem] border border-white p-6 shadow-[0_10px_28px_-20px_rgba(0,0,0,0.24),inset_0_1px_0_white] transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100 text-neutral-900 shadow-[inset_0_1px_0_white]">
              <Icon icon="solar:stop-circle-linear" className="text-2xl" />
            </div>
            <div>
              <h3 className="text-lg font-normal tracking-tight text-neutral-950">
                Nothing acts
              </h3>
              <p className="mt-3 text-sm leading-7 font-light text-neutral-600">
                Traditional software produces an answer and stops. Intelligent
                systems can understand the situation and continue with the next
                action.
              </p>
            </div>
          </div>
        </div>
        <Flow />
      </div>
    </section>
  )
}

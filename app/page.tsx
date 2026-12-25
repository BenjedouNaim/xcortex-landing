import { SmoothScroll } from '@/components/client/SmoothScroll'
import { Header } from '@/components/sections/Header'
import { Hero } from '@/components/sections/Hero'
import { Stack } from '@/components/sections/Stack'
import { Systems } from '@/components/sections/Systems'
import { Workflow } from '@/components/sections/Workflow'
import { Faq } from '@/components/sections/Faq'
import { FinalCta } from '@/components/sections/FinalCta'
import { Footer } from '@/components/sections/Footer'
import { JsonLd } from '@/components/JsonLd'
import { Loader } from '@/components/Loader'

export default function Page() {
  return (
    <>
      <Loader />
      <div id="xcx-progress-bar" aria-hidden="true" />
      <SmoothScroll />
      {/* Plain deferred script: it runs at parse time, without waiting for React to hydrate. */}
      <script src="/scripts/motion.js" defer />
      <JsonLd />
      <Header />
      <main>
        <Hero />
        <Stack />
        <Systems />
        <Workflow />
        <Faq />
        <FinalCta />
        <Footer />
      </main>
    </>
  )
}

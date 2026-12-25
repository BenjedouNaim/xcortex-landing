import { site } from '@/content/site'

const links = [
  { href: '#systems', label: 'What we build' },
  { href: '#workflow', label: 'How we work' },
  { href: '#faq', label: 'Questions' },
  { href: site.sameAs[0], label: 'LinkedIn' },
  { href: `mailto:${site.email}`, label: 'Email' },
]

export function Footer() {
  return (
    <footer className="bg-[#050505] text-sm font-light text-neutral-400">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-6 border-t border-white/15 py-10 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Xcortex</p>
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  {...(l.href.startsWith('https:') && { target: '_blank', rel: 'noopener noreferrer' })}
                  className="transition-colors hover:text-white"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}

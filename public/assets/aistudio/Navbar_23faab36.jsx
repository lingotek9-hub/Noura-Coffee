const links = [
  { id: 'hero', label: 'الرئيسية' },
  { id: 'experience', label: 'قصتنا' },
  { id: 'store', label: 'المتجر' },
]

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 px-4 pt-4 sm:px-8">
      <nav className="glass mx-auto flex max-w-5xl items-center justify-between rounded-full px-5 py-2.5 shadow-glow">
        <button
          onClick={() => scrollToId('hero')}
          className="flex items-center gap-2.5"
          aria-label="نورة كوفي، العودة إلى الأعلى"
        >
          <img src="/logo.png" alt="شعار نورة كوفي" className="h-9 w-9" />
          <span className="font-display text-lg font-bold text-latte">نورة كوفي</span>
        </button>

        <div className="hidden items-center gap-6 sm:flex">
          {links.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToId(link.id)}
              className="font-body text-sm text-latte-dim/90 transition hover:text-gold"
            >
              {link.label}
            </button>
          ))}
        </div>

        <a
          href="https://wa.me/249128095895"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-whatsapp/90 px-4 py-1.5 text-sm font-bold text-espresso-deep transition hover:shadow-whatsapp"
        >
          واتساب
        </a>
      </nav>
    </header>
  )
}

export default function Footer() {
  return (
    <footer className="relative px-6 pb-10 pt-6">
      <div className="pattern-divider mb-10" />

      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 text-center">
        <img src="/wordmark.png" alt="نورة كوفي" className="h-16 w-auto opacity-90" />

        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-body text-sm text-latte-dim">
          <a
            href="https://instagram.com/nouracoff"
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-gold"
          >
            انستقرام @nouracoff
          </a>
          <a href="tel:0128095895" className="transition hover:text-gold">
            هاتف 0128095895
          </a>
          <a
            href="https://wa.me/249128095895"
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-gold"
          >
            واتساب 0128095895
          </a>
        </div>

        <p className="font-body text-xs text-latte-dim/70">نورة كوفي © 2026 - صُنع في السودان بفخر</p>
      </div>
    </footer>
  )
}

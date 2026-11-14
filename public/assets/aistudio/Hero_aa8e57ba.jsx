function scrollToStore() {
  document.getElementById('store')?.scrollIntoView({ behavior: 'smooth' })
}

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col items-center justify-center px-6 pt-20 text-center"
    >
      <h1
        data-reveal
        className="text-gradient-gold max-w-3xl font-display text-4xl font-black leading-[1.25] sm:text-6xl lg:text-7xl"
      >
        نورة كوفي.. حيث يلتقي الشغف بالأصالة
      </h1>

      <p
        data-reveal
        className="mt-6 max-w-lg font-body text-lg leading-relaxed text-latte-dim sm:text-xl"
      >
        قهوة سودانية صُنعت بحب، لترتقي بذائقتك في كل رشفة.
      </p>

      <button
        data-reveal
        onClick={scrollToStore}
        className="mt-10 rounded-full bg-gradient-to-l from-gold-soft to-gold px-9 py-3.5 font-display text-base font-bold text-espresso-deep shadow-glow transition hover:brightness-110 active:scale-95"
      >
        تصفح المتجر
      </button>

      <button
        onClick={() => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' })}
        aria-label="مرر للأسفل"
        className="absolute bottom-10 flex h-10 w-10 animate-bounce items-center justify-center rounded-full border border-gold/40 text-gold"
      >
        ↓
      </button>
    </section>
  )
}

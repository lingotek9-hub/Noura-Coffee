import { ArrowDown } from 'lucide-react';
import { ASSETS } from '../utils/storeLogic';

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center px-5 pb-16 pt-20 sm:px-8 lg:pt-20"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Mobile top / Desktop RTL End (Left): Dedicated unobstructed stage for the 3D Coffee Pouch */}
        <div
          className="pointer-events-none order-1 min-h-[270px] sm:min-h-[320px] lg:order-2 lg:col-span-5 lg:min-h-[480px]"
          aria-hidden="true"
        />

        {/* Mobile bottom / Desktop RTL Start (Right): Editorial Hero Copy */}
        <div className="relative z-10 order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-7 lg:items-start lg:text-start">
          <div className="max-lg:glass-card rounded-3xl px-5 py-6 sm:px-7 lg:p-0">
            <img
              src={ASSETS.wordmark}
              alt="نورة كوفي"
              referrerPolicy="no-referrer"
              className="mx-auto mb-5 h-12 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)] sm:h-16 lg:mx-0"
            />

            <p className="mb-3 font-body text-xs font-medium tracking-wide text-gold-soft sm:text-sm">
              محمصة نورة كوفي · إرث الجبنة السودانية
            </p>

            <h1 className="text-gradient-gold max-w-2xl text-balance font-display text-3xl font-black leading-[1.26] sm:text-5xl lg:text-6xl">
              نورة كوفي.. حيث يلتقي الشغف بالأصالة
            </h1>

            <p className="mt-5 max-w-xl font-body text-base leading-relaxed text-latte/90 sm:text-xl">
              تحميصٌ متقن على إرث الأجداد، ليمنحك كوباً يفيض دفئاً ويرتقي بذائقتك في كل رشفة
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:mt-10 lg:justify-start">
              <button
                type="button"
                onClick={() => scrollToId('store')}
                className="shadow-gold-glow inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-gradient-to-l from-gold-soft to-gold px-9 py-3 font-display text-base font-extrabold text-espresso-deep transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-95"
              >
                اكتشف العبوات واطلب الآن
              </button>

              <button
                type="button"
                onClick={() => scrollToId('experience')}
                className="inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-gold/35 bg-espresso-deep/45 px-7 py-3 font-display text-sm font-bold text-latte transition-colors duration-200 hover:border-gold hover:text-gold"
              >
                حكاية الاسم
              </button>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollToId('experience')}
        aria-label="مرر إلى قسم قصتنا"
        className="glass-card absolute bottom-5 left-1/2 hidden h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full text-gold transition-transform duration-200 hover:translate-y-0.5 hover:border-gold lg:flex"
      >
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </button>
    </section>
  );
}

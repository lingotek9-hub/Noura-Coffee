import { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { ASSETS } from '../utils/storeLogic';

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

export default function Hero() {
  const [wordmarkFailed, setWordmarkFailed] = useState(false);

  return (
    <section
      id="hero"
      className="relative flex min-h-[100dvh] items-center px-4 pb-24 pt-16 sm:px-8 sm:pb-16 sm:pt-20"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-4 sm:gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Mobile top / Desktop RTL End (Left): Dedicated unobstructed stage for the 3D Coffee Pouch */}
        <div
          className="pointer-events-none order-1 min-h-[260px] sm:min-h-[320px] lg:order-2 lg:col-span-5 lg:min-h-[480px]"
          aria-hidden="true"
        />

        {/* Mobile bottom / Desktop RTL Start (Right): Editorial Hero Copy */}
        <div className="relative z-10 order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-7 lg:items-start lg:text-start">
          <div className="max-lg:glass-card w-full rounded-[28px] px-5 py-5 sm:w-auto sm:rounded-3xl sm:px-7 sm:py-6 lg:p-0">
            {wordmarkFailed ? (
              <p className="mb-3 font-display text-2xl font-black text-gold sm:mb-5 sm:text-3xl">
                نورة كوفي
              </p>
            ) : (
              <img
                src={ASSETS.wordmark}
                alt="نورة كوفي"
                referrerPolicy="no-referrer"
                onError={() => setWordmarkFailed(true)}
                className="mx-auto mb-3 h-11 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)] sm:mb-5 sm:h-16 lg:mx-0"
              />
            )}

            <p className="mb-2 font-body text-xs font-medium tracking-wide text-gold-soft sm:mb-3 sm:text-sm">
              محمصة نورة كوفي · إرث الجبنة السودانية
            </p>

            <h1 className="text-gradient-gold max-w-2xl text-balance font-display text-[1.75rem] font-black leading-[1.28] sm:text-5xl lg:text-6xl">
              نورة كوفي.. حيث يلتقي الشغف بالأصالة
            </h1>

            <p className="mx-auto mt-3 max-w-xl font-body text-sm leading-relaxed text-latte/90 sm:mt-5 sm:text-xl lg:mx-0">
              تحميصٌ متقن على إرث الأجداد، ليمنحك كوباً يفيض دفئاً ويرتقي بذائقتك في كل رشفة
            </p>

            <div className="mt-5 flex w-full flex-col gap-2.5 sm:mt-8 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-4 lg:mt-10 lg:justify-start">
              <button
                type="button"
                onClick={() => scrollToId('store')}
                className="shadow-gold-glow inline-flex min-h-[48px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-gradient-to-l from-gold-soft to-gold px-7 py-3 font-display text-sm font-extrabold text-espresso-deep transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98] sm:w-auto sm:px-9 sm:text-base"
              >
                اكتشف العبوات واطلب الآن
              </button>

              <button
                type="button"
                onClick={() => scrollToId('experience')}
                className="inline-flex min-h-[46px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-gold/35 bg-espresso-deep/55 px-6 py-2.5 font-display text-sm font-bold text-latte transition-colors duration-200 hover:border-gold hover:text-gold active:scale-[0.98] sm:min-h-[48px] sm:w-auto sm:px-7"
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

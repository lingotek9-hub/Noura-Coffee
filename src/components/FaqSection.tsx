import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../utils/storeLogic';

export default function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="faq" aria-labelledby="faq-heading" className="relative px-5 py-20 sm:px-8">
      <div className="pattern-divider mx-auto mb-16 w-full max-w-6xl" aria-hidden="true" />

      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="font-body text-xs font-medium tracking-wider text-gold-soft sm:text-sm">
            الأسئلة الشائعة · كل ما تود معرفته قبل الطلب
          </p>
          <h2
            id="faq-heading"
            className="mt-2 text-balance font-display text-3xl font-extrabold text-latte sm:text-5xl"
          >
            إجابات واضحة عن التحميص، النكهات، والتوصيل
          </h2>
          <p className="mx-auto mt-3 max-w-2xl font-body text-sm text-latte-dim sm:text-base">
            جمعنا لك أهم التفاصيل حول طزاجة بن نورة كوفي، خيارات التوصيل في الخرطوم وبحري وأم درمان
            والولاية الشمالية، وطريقة التأكيد عبر تطبيق بنكك.
          </p>
        </div>

        <div className="mt-10 space-y-3.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-2xl transition-colors duration-200 ${
                  isOpen ? 'glass-card-featured' : 'glass-card'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                  className="flex min-h-[64px] w-full items-center justify-between gap-4 px-5 py-4 text-start sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="font-body text-xs text-gold-soft tabular-nums">
                      0{idx + 1} · {item.category}
                    </p>
                    <h3 className="mt-1 font-display text-base font-extrabold text-latte sm:text-lg">
                      {item.question}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-espresso-deep/70 text-gold transition-transform duration-200 ${
                      isOpen ? 'rotate-180 border-gold bg-gold/15' : ''
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-gold/15 px-5 pb-5 pt-3.5 sm:px-6">
                    <p className="font-body text-sm leading-relaxed text-latte/90 sm:text-base">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

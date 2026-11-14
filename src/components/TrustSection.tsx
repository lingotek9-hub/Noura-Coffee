interface TrustSectionProps {
  onStartOrder: () => void;
}

const TRUST_METRICS = [
  {
    value: '+500',
    ltrValue: true,
    label: 'عميل وثق بمذاق نورة كوفي',
    detail: 'في الخرطوم، بحري، أم درمان والولاية الشمالية',
  },
  {
    value: '100%',
    ltrValue: true,
    label: 'تحميص طازج بالطلب',
    detail: 'دفعات مدروسة تحفظ الزيوت العطرية ونقاء البن',
  },
  {
    value: '4 وجهات',
    ltrValue: false,
    label: 'تغطية توصيل مرنة',
    detail: 'تصل إلى باب منزلك أو عبر الاستلام المباشر',
  },
] as const;

const CUSTOMER_REFLECTIONS = [
  {
    quote:
      'أول ما تفتح العبوة تشم رائحة الجبنة الأصيلة في البيت. القهوة نظيفة، متوازنة، وتستحق اسم نورة بكل فخر.',
    author: 'منى بابكر التجاني',
    location: 'الخرطوم — العمارات',
  },
  {
    quote:
      'أكثر ما أعجبني هو ثبات الطعم وسرعة التجهيز. عبوة الـ 200 جرام أصبحت رفيقة جلستنا اليومية في البيت.',
    author: 'عثمان الطيب الفكي',
    location: 'أم درمان — المهندسين',
  },
] as const;

export default function TrustSection({ onStartOrder }: TrustSectionProps) {
  return (
    <section id="trust" aria-labelledby="trust-heading" className="relative px-5 pb-24 pt-6 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="glass-card rounded-3xl px-6 py-10 sm:px-12 sm:py-14">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-body text-xs font-medium tracking-wider text-gold-soft sm:text-sm">
              ثقةٌ تُصنع مع كل فنجان
            </p>
            <h2
              id="trust-heading"
              className="mt-3 text-balance font-display text-2xl font-extrabold text-latte sm:text-4xl"
            >
              أكثر من 500 عميل يشاركونا طقوس القهوة الأصيلة
            </h2>
            <p className="mt-3 font-body text-sm leading-relaxed text-latte-dim sm:text-base">
              كل عبوة تغادر محمصتنا تحمل وعداً بالجودة والوفاء لإرث الضيافة السودانية.
            </p>
          </div>

          {/* Key Quantitative Proof Strip */}
          <div className="mt-10 grid gap-8 border-y border-gold/20 py-8 text-center md:grid-cols-3 md:gap-0 md:divide-x md:divide-x-reverse md:divide-gold/20">
            {TRUST_METRICS.map((metric) => (
              <div key={metric.label} className="px-4">
                <p
                  dir={metric.ltrValue ? 'ltr' : 'rtl'}
                  className="font-display text-4xl font-black tracking-tight text-gold tabular-nums sm:text-5xl"
                >
                  {metric.value}
                </p>
                <p className="mt-2 font-display text-base font-bold text-latte">{metric.label}</p>
                <p className="mt-1 font-body text-xs leading-relaxed text-latte-dim sm:text-sm">
                  {metric.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Attributable Customer Reflections */}
          <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-12">
            {CUSTOMER_REFLECTIONS.map((item) => (
              <blockquote key={item.author} className="text-start">
                <p className="font-body text-base leading-loose text-latte/90">
                  «{item.quote}»
                </p>
                <footer className="mt-3 font-body text-xs text-gold-soft sm:text-sm">
                  <span className="font-bold text-latte">{item.author}</span>
                  <span className="mx-2 text-gold/50" aria-hidden="true">
                    ·
                  </span>
                  <span>{item.location}</span>
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Editorial Closing Call-to-Action */}
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-gold/20 pt-8 text-center sm:flex-row sm:text-start">
            <div>
              <p className="font-display text-lg font-extrabold text-latte">
                جاهز لتجربة قهوة نورة في منزلك؟
              </p>
              <p className="mt-1 font-body text-sm text-latte-dim">
                اطلب الآن وتصلك العبوة طازجة أينما كنت في الخرطوم، بحري، أم درمان أو الولاية الشمالية.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartOrder}
              className="shadow-gold-glow inline-flex min-h-[46px] shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-gradient-to-l from-gold-soft to-gold px-7 py-2.5 font-display text-sm font-extrabold text-espresso-deep transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-95"
            >
              ابدأ طلبك الآن
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

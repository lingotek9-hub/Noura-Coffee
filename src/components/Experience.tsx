import { useState } from 'react';
import { Coffee } from 'lucide-react';
import { ASSETS } from '../utils/storeLogic';

export default function Experience() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="experience"
      className="relative flex min-h-screen flex-col justify-center px-5 py-24 sm:px-8"
    >
      <div className="pattern-divider mx-auto mb-16 w-full max-w-6xl" aria-hidden="true" />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-2 lg:gap-16">
        {/* Authentic Bag Photograph in Glass Frame */}
        <div className="glass-card mx-auto flex w-full max-w-md items-center justify-center rounded-3xl p-3 sm:p-4">
          {imgFailed ? (
            <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-2xl bg-espresso-light/80 p-8 text-center">
              <Coffee className="h-12 w-12 text-gold" aria-hidden="true" />
              <span className="font-display text-lg font-bold text-latte">عبوة نورة كوفي</span>
            </div>
          ) : (
            <img
              src={ASSETS.bagPhoto}
              alt="عبوة نورة كوفي بجانب الجبنة السودانية والفناجين التقليدية"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="aspect-square w-full rounded-2xl object-cover"
            />
          )}
        </div>

        {/* Brand Story Copy */}
        <div className="flex flex-col justify-center text-center md:text-start">
          <p className="font-body text-xs font-medium tracking-wider text-gold-soft sm:text-sm">
            قصتنا · ذكرى غالية خُلّدت في فنجان
          </p>

          <h2 className="mt-3 text-balance font-display text-3xl font-extrabold leading-[1.4] text-latte sm:text-5xl">
            على اسم جدتنا «نورة».. وفاءٌ لا يغيب ومذاقٌ يدوم
          </h2>

          <p className="mx-auto mt-6 max-w-xl font-body text-base leading-loose text-latte/90 sm:text-lg md:mx-0">
            وُلد اسم{' '}
            <span className="font-bold text-gold-soft">«نورة كوفي»</span> وفاءً لذكرى غالية
            على قلوبنا؛ تيمّناً بجدتنا{' '}
            <span className="font-bold text-latte">نورة — لها الرحمة والمغفرة —</span> التي ترك
            رحيلها أثراً عميقاً لا يمحوه الزمن، فأردنا أن يبقى اسمها حاضراً في كل بيت ومجلس،
            مقروناً بالمحبة والدعاء الصادق والذكر الطيب.
          </p>

          <p className="mx-auto mt-4 max-w-xl font-body text-base leading-loose text-latte-dim md:mx-0">
            ولأن القهوة في ثقافتنا هي رفيقة الونسة، ومَجمع الأحبة، ولحظة الدفء التي تُعيد للروح
            سكينتها؛ اخترنا أن نُخلّد هذا الاسم في أجود حبات البن المحمصة بإتقان، لتكون كل رشفة
            من نورة كوفي تذكيراً بالوفاء، وجودةً تليق بقدر من نحبهم ولا ننساهم.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-gold/20 pt-6 text-start sm:grid-cols-2">
            <div>
              <p className="font-display text-lg font-bold text-gold">اسمٌ على قدرِ الوفاء</p>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-latte-dim">
                نُتقن اختيار البن وتحميصه على دفعات صغيرة؛ لأن ما يحمل اسماً غالياً لا يُصنع إلا
                بأعلى درجات الإتقان.
              </p>
            </div>
            <div>
              <p className="font-display text-lg font-bold text-gold">طقوسُ التآلف والذكر الطيب</p>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-latte-dim">
                تغليف فاخر محكم الإغلاق يحفظ عبق القهوة وطزاجتها لتشاركها مع من تحب في كل لقاء.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="pattern-divider mx-auto mt-16 w-full max-w-6xl" aria-hidden="true" />
    </section>
  );
}

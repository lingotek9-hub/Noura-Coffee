import { useEffect, useRef, useState } from 'react';
import { ExternalLink, MessageCircle, X } from 'lucide-react';
import { DISPLAY_PHONE, buildWhatsAppInquiryUrl } from '../utils/storeLogic';

interface FloatingWhatsAppProps {
  elevatedOnMobile: boolean;
}

const QUICK_INQUIRIES = [
  {
    id: 'flavors',
    label: 'استفسار عن العبوات والنكهات',
    prompt: 'مرحباً نورة كوفي، أود الاستفسار عن العبوات المتوفرة ونكهات البهارات السودانية...',
  },
  {
    id: 'delivery',
    label: 'الاستفسار عن التوصيل ومناطق التغطية',
    prompt: 'مرحباً نورة كوفي، أود الاستفسار عن التوصيل وموعد استلام الطلب...',
  },
  {
    id: 'bankak',
    label: 'إرسال إشعار تحويل بنكك',
    prompt: 'مرحباً نورة كوفي، أود إرسال إشعار التحويل البنكي عبر تطبيق بنكك لتأكيد طلبي...',
  },
] as const;

export default function FloatingWhatsApp({ elevatedOnMobile }: FloatingWhatsAppProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className={`fixed end-3.5 z-30 flex flex-col items-end sm:bottom-6 sm:end-6 ${
        elevatedOnMobile ? 'bottom-[74px]' : 'bottom-[74px]'
      }`}
    >
      {isOpen && (
        <div
          role="dialog"
          aria-label="تواصل سريع عبر واتساب"
          className="glass-card-featured mb-3 w-72 rounded-2xl p-4 text-start shadow-2xl sm:w-80"
        >
          <div className="flex items-start justify-between gap-2 border-b border-gold/20 pb-3">
            <div>
              <p className="font-display text-sm font-extrabold text-latte">
                تواصل مباشر · نورة كوفي
              </p>
              <p className="mt-0.5 font-body text-xs text-latte-dim tabular-nums">
                واتساب خدمة العملاء: {DISPLAY_PHONE}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="إغلاق نافذة التواصل السريع"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-latte-dim transition-colors hover:text-latte"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {QUICK_INQUIRIES.map((item) => (
              <a
                key={item.id}
                href={buildWhatsAppInquiryUrl(item.prompt)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="flex min-h-[40px] items-center justify-between gap-2 rounded-xl border border-gold/20 bg-espresso-deep/80 px-3 py-2 font-body text-xs font-bold text-latte transition-colors hover:border-whatsapp/60 hover:text-gold-soft"
              >
                <span>{item.label}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-whatsapp" aria-hidden="true" />
              </a>
            ))}
          </div>

          <a
            href={buildWhatsAppInquiryUrl()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsOpen(false)}
            className="hover-whatsapp-glow mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-whatsapp px-4 py-2 font-display text-xs font-extrabold text-espresso-deep transition-all hover:brightness-105"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>بدء محادثة واتساب مباشرة</span>
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="تواصل سريع عبر واتساب"
        className="hover-whatsapp-glow inline-flex h-11 w-11 items-center justify-center rounded-full border border-whatsapp/50 bg-whatsapp text-espresso-deep shadow-lg transition-transform duration-150 hover:scale-105 active:scale-95 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-2.5"
      >
        <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="hidden whitespace-nowrap font-display text-xs font-extrabold sm:inline">
          تواصل واتساب
        </span>
      </button>
    </div>
  );
}

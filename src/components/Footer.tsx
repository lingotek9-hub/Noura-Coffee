import { Instagram, MessageCircle, Phone } from 'lucide-react';
import {
  ASSETS,
  DISPLAY_PHONE,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  buildWhatsAppOrderUrl,
} from '../utils/storeLogic';

export default function Footer() {
  return (
    <footer className="relative px-5 pb-12 pt-8 sm:px-8">
      <div className="pattern-divider mx-auto mb-12 w-full max-w-6xl" aria-hidden="true" />

      <div className="mx-auto flex max-w-5xl flex-col items-center gap-7 text-center">
        <img
          src={ASSETS.wordmark}
          alt="نورة كوفي"
          referrerPolicy="no-referrer"
          className="h-16 w-auto object-contain opacity-95 sm:h-20"
        />

        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 font-body text-sm text-latte-dim">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap transition-colors duration-200 hover:text-gold"
          >
            <Instagram className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>انستقرام {INSTAGRAM_HANDLE}</span>
          </a>

          <a
            href={`tel:${DISPLAY_PHONE}`}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap tabular-nums transition-colors duration-200 hover:text-gold"
          >
            <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>هاتف {DISPLAY_PHONE}</span>
          </a>

          <a
            href={buildWhatsAppOrderUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap tabular-nums transition-colors duration-200 hover:text-gold"
          >
            <MessageCircle className="h-4 w-4 text-whatsapp" aria-hidden="true" />
            <span>واتساب {DISPLAY_PHONE}</span>
          </a>
        </div>

        <p className="font-body text-xs text-latte-dim/80">
          نورة كوفي © 2026 - صُنع في السودان بفخر
        </p>
      </div>
    </footer>
  );
}

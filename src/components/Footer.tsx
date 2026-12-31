import { useState } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import {
  ASSETS,
  DISPLAY_PHONE,
  buildWhatsAppOrderUrl,
} from '../utils/storeLogic';

export default function Footer() {
  const [wordmarkFailed, setWordmarkFailed] = useState(false);

  return (
    <footer className="relative px-5 pb-28 pt-8 sm:px-8 sm:pb-12">
      <div className="pattern-divider mx-auto mb-12 w-full max-w-6xl" aria-hidden="true" />

      <div className="mx-auto flex max-w-5xl flex-col items-center gap-7 text-center">
        {wordmarkFailed ? (
          <p className="font-display text-3xl font-black text-gold">نورة كوفي</p>
        ) : (
          <img
            src={ASSETS.wordmark}
            alt="نورة كوفي"
            referrerPolicy="no-referrer"
            onError={() => setWordmarkFailed(true)}
            className="h-16 w-auto object-contain opacity-95 sm:h-20"
          />
        )}

        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 font-body text-sm text-latte-dim">
          <a
            href={`tel:${DISPLAY_PHONE}`}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap tabular-nums transition-colors duration-200 hover:text-gold"
          >
            <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>هاتف {DISPLAY_PHONE}</span>
          </a>

          <a
            href={buildWhatsAppOrderUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap tabular-nums transition-colors duration-200 hover:text-gold"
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

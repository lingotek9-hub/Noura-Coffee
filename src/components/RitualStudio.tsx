import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Compass,
  Flame,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShoppingBag,
  SkipForward,
  Timer,
} from 'lucide-react';
import {
  JEBENA_BREW_STAGES,
  calculateJebenaRecipe,
  formatSdg,
  getGrindLabel,
  recommendCoffeeBundle,
  type FlavorId,
  type GrindOptionId,
  type ProductItem,
  type RecommenderBrewId,
  type RecommenderOccasionId,
  type RecommenderTasteId,
} from '../utils/storeLogic';

interface RitualStudioProps {
  onAddRecommendation: (
    productId: ProductItem['id'],
    flavor: FlavorId,
    grind: GrindOptionId
  ) => void;
  onOrderRecommendation: (
    productId: ProductItem['id'],
    flavor: FlavorId,
    grind: GrindOptionId
  ) => void;
}

type StudioTab = 'recommender' | 'brewer';

const OCCASION_OPTIONS: readonly {
  id: RecommenderOccasionId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'daily_wansa',
    title: 'الونسة اليومية ولمّة الأهل',
    subtitle: 'استهلاك يومي مستمر في البيت',
  },
  {
    id: 'work_focus',
    title: 'أوقات العمل والتركيز',
    subtitle: 'فنجان متوازن يرافق يومك العملي',
  },
  {
    id: 'hospitality_tasting',
    title: 'الضيافة والتذوق الأول',
    subtitle: 'لتجربة النكهات أو الإهداء الأنيق',
  },
];

const BREW_OPTIONS: readonly {
  id: RecommenderBrewId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'jebena_traditional',
    title: 'الجبنة السودانية الأصيلة',
    subtitle: 'طحنة ناعمة غنية بالقوام والوش',
  },
  {
    id: 'filter_press',
    title: 'تقطير / فرينش برس',
    subtitle: 'طحنة متوسطة لاستخلاص صافي',
  },
  {
    id: 'whole_beans_home',
    title: 'حبوب كاملة محمصة',
    subtitle: 'لطحن البن طازجاً في منزلك',
  },
];

const TASTE_OPTIONS: readonly {
  id: RecommenderTasteId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'pure_classic',
    title: 'سادة (موية وبن)',
    subtitle: 'نقاء البن المحمص بدون إضافات',
  },
  {
    id: 'warm_ginger',
    title: 'زنجبيل (جبنة بي دوا)',
    subtitle: 'دفء سوداني أصيل ومنعش',
  },
  {
    id: 'aromatic_cardamom',
    title: 'هبهان فواح',
    subtitle: 'نفحة عطرية تملأ المجلس',
  },
  {
    id: 'smooth_cinnamon',
    title: 'قرفة ناعمة',
    subtitle: 'مذاق دافئ ومتوازن',
  },
];

function formatTimerClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function RitualStudio({
  onAddRecommendation,
  onOrderRecommendation,
}: RitualStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('recommender');

  // Recommender state
  const [occasion, setOccasion] = useState<RecommenderOccasionId>('daily_wansa');
  const [brew, setBrew] = useState<RecommenderBrewId>('jebena_traditional');
  const [taste, setTaste] = useState<RecommenderTasteId>('warm_ginger');
  const [justAddedRec, setJustAddedRec] = useState(false);
  const addedRecTimerRef = useRef<number | null>(null);

  // Jebena Brew Guide & Timer state
  const [cups, setCups] = useState<number>(4);
  const [stageIndex, setStageIndex] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(JEBENA_BREW_STAGES[0].durationSec);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const recommendation = recommendCoffeeBundle({ occasion, brew, taste });
  const recipe = calculateJebenaRecipe(cups);
  const currentStage = JEBENA_BREW_STAGES[stageIndex] ?? JEBENA_BREW_STAGES[0];
  const progressRatio = Math.max(
    0,
    Math.min(1, (currentStage.durationSec - secondsLeft) / Math.max(1, currentStage.durationSec))
  );

  useEffect(() => {
    return () => {
      if (addedRecTimerRef.current !== null) {
        window.clearTimeout(addedRecTimerRef.current);
      }
    };
  }, []);

  // Pure countdown tick (no nested state setters inside updater)
  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, secondsLeft]);

  // Clean stage advancement when current stage reaches 00:00
  useEffect(() => {
    if (!isRunning || secondsLeft > 0) return;
    if (stageIndex < JEBENA_BREW_STAGES.length - 1) {
      const nextIdx = stageIndex + 1;
      setStageIndex(nextIdx);
      setSecondsLeft(JEBENA_BREW_STAGES[nextIdx].durationSec);
    } else {
      setIsRunning(false);
    }
  }, [isRunning, secondsLeft, stageIndex]);

  const handleToggleTimer = () => {
    if (!isRunning && secondsLeft === 0) {
      setSecondsLeft(currentStage.durationSec);
      setIsRunning(true);
      return;
    }
    setIsRunning((r) => !r);
  };

  const handleSelectStage = (index: number) => {
    const safeIdx = Math.max(0, Math.min(JEBENA_BREW_STAGES.length - 1, index));
    setIsRunning(false);
    setStageIndex(safeIdx);
    setSecondsLeft(JEBENA_BREW_STAGES[safeIdx].durationSec);
  };

  const handleNextStage = () => {
    const nextIdx = (stageIndex + 1) % JEBENA_BREW_STAGES.length;
    handleSelectStage(nextIdx);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(currentStage.durationSec);
  };

  const handleAddRecommendedToOrder = () => {
    onAddRecommendation(
      recommendation.productId,
      recommendation.flavor,
      recommendation.grind
    );
    setJustAddedRec(true);
    if (addedRecTimerRef.current !== null) {
      window.clearTimeout(addedRecTimerRef.current);
    }
    addedRecTimerRef.current = window.setTimeout(() => setJustAddedRec(false), 1800);
  };

  return (
    <section id="ritual" className="relative px-5 py-20 sm:px-8">
      <div className="pattern-divider mx-auto mb-16 w-full max-w-6xl" aria-hidden="true" />

      <div className="mx-auto max-w-6xl">
        {/* Section Heading + Segmented Mode Switch */}
        <div className="flex flex-col items-center text-center">
          <p className="font-body text-xs font-medium tracking-wider text-gold-soft sm:text-sm">
            تجربة تفاعلية · مستشار القهوة وطقوس التحضير
          </p>
          <h2 className="mt-2 text-balance font-display text-3xl font-extrabold text-latte sm:text-5xl">
            اختر توليفتك المثالية وحضّر جبنتك بإتقان
          </h2>
          <p className="mt-3 max-w-2xl font-body text-sm text-latte-dim sm:text-base">
            أداتان تفاعليتان لمساعدتك على اختيار العبوة والنكهة الأنسب لذائقتك، وضبط مقادير ومؤقت
            الجبنة السودانية الأصيلة خطوة بخطوة.
          </p>

          {/* Segmented Control Tabs */}
          <div
            role="tablist"
            aria-label="أدوات نورة كوفي التفاعلية"
            className="mt-7 grid w-full max-w-md grid-cols-2 items-center gap-1.5 rounded-2xl border border-gold/30 bg-espresso-deep/90 p-1.5 sm:inline-flex sm:w-auto sm:max-w-none"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'recommender'}
              onClick={() => setActiveTab('recommender')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2.5 font-display text-xs font-extrabold transition-all duration-150 sm:gap-2 sm:px-5 sm:text-sm ${
                activeTab === 'recommender'
                  ? 'shadow-gold-glow bg-gradient-to-l from-gold-soft to-gold text-espresso-deep'
                  : 'text-latte-dim hover:text-latte'
              }`}
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">مستشار القهوة</span>
              <span className="hidden sm:inline">مستشار اختيار القهوة</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'brewer'}
              onClick={() => setActiveTab('brewer')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2.5 font-display text-xs font-extrabold transition-all duration-150 sm:gap-2 sm:px-5 sm:text-sm ${
                activeTab === 'brewer'
                  ? 'shadow-gold-glow bg-gradient-to-l from-gold-soft to-gold text-espresso-deep'
                  : 'text-latte-dim hover:text-latte'
              }`}
            >
              <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">مؤقت الجبنة</span>
              <span className="hidden sm:inline">دليل ومؤقت الجبنة السودانية</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Interactive Coffee Recommender */}
        {activeTab === 'recommender' && (
          <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* 3 Selection Steps */}
            <div className="glass-card flex flex-col justify-between space-y-6 rounded-3xl p-6 sm:p-8 lg:col-span-7">
              {/* Step 1: Occasion */}
              <div>
                <p className="font-display text-sm font-extrabold text-gold-soft">
                  01. متى تستمتع بقهوتك غالباً؟
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {OCCASION_OPTIONS.map((opt) => {
                    const selected = occasion === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setOccasion(opt.id)}
                        className={`flex min-h-[64px] flex-col justify-between rounded-xl border p-3 text-start transition-all duration-150 ${
                          selected
                            ? 'border-gold bg-gold/18 text-latte'
                            : 'border-gold/20 bg-espresso-deep/65 text-latte-dim hover:border-gold/45 hover:text-latte'
                        }`}
                      >
                        <span className="font-display text-xs font-extrabold text-latte">
                          {opt.title}
                        </span>
                        <span className="mt-1 font-body text-[11px] text-latte-dim">
                          {opt.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Brew Method */}
              <div>
                <p className="font-display text-sm font-extrabold text-gold-soft">
                  02. ما طريقة التحضير المفضلة لديك؟
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {BREW_OPTIONS.map((opt) => {
                    const selected = brew === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setBrew(opt.id)}
                        className={`flex min-h-[64px] flex-col justify-between rounded-xl border p-3 text-start transition-all duration-150 ${
                          selected
                            ? 'border-gold bg-gold/18 text-latte'
                            : 'border-gold/20 bg-espresso-deep/65 text-latte-dim hover:border-gold/45 hover:text-latte'
                        }`}
                      >
                        <span className="font-display text-xs font-extrabold text-latte">
                          {opt.title}
                        </span>
                        <span className="mt-1 font-body text-[11px] text-latte-dim">
                          {opt.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Flavor Profile */}
              <div>
                <p className="font-display text-sm font-extrabold text-gold-soft">
                  03. أي إيحاء ونكهة تميل إليها؟
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {TASTE_OPTIONS.map((opt) => {
                    const selected = taste === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setTaste(opt.id)}
                        className={`flex min-h-[64px] flex-col justify-between rounded-xl border p-3 text-start transition-all duration-150 ${
                          selected
                            ? 'border-gold bg-gold/18 text-latte'
                            : 'border-gold/20 bg-espresso-deep/65 text-latte-dim hover:border-gold/45 hover:text-latte'
                        }`}
                      >
                        <span className="font-display text-xs font-extrabold text-latte">
                          {opt.title}
                        </span>
                        <span className="mt-1 font-body text-[11px] text-latte-dim">
                          {opt.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Recommendation Result Card */}
            <div className="glass-card-featured flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5">
              <div>
                <p className="font-body text-xs font-medium tracking-wider text-gold-soft">
                  ترشيح مستشار نورة كوفي لك
                </p>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-latte sm:text-3xl">
                  {recommendation.headline}
                </h3>

                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-y border-gold/20 py-3">
                  <div>
                    <span className="font-body text-xs text-latte-dim">درجة الطحن الموصى بها: </span>
                    <span className="font-display text-xs font-bold text-gold-soft">
                      {getGrindLabel(recommendation.grind)}
                    </span>
                  </div>
                  <p className="font-display text-2xl font-extrabold text-gold tabular-nums">
                    {formatSdg(recommendation.unitPriceSdg)}
                  </p>
                </div>

                <p className="mt-4 font-body text-sm leading-relaxed text-latte/90">
                  {recommendation.reason}
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onOrderRecommendation(
                      recommendation.productId,
                      recommendation.flavor,
                      recommendation.grind
                    )
                  }
                  className="shadow-gold-glow inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-l from-gold-soft via-gold to-caramel px-5 py-3 font-display text-sm font-extrabold text-espresso-deep transition-all duration-150 hover:brightness-105"
                >
                  <span>اطلب هذه التوليفة الآن</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddRecommendedToOrder}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-gold/35 bg-espresso-deep/75 px-5 py-2.5 font-display text-xs font-bold text-latte transition-colors hover:border-gold hover:text-gold sm:text-sm"
                >
                  {justAddedRec ? (
                    <>
                      <Check className="h-4 w-4 text-whatsapp" aria-hidden="true" />
                      <span className="text-whatsapp">تمت إضافة التوليفة للسلة</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4 text-gold" aria-hidden="true" />
                      <span>أضف التوليفة إلى سلة الطلب</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Interactive Sudanese Jebena Brew Guide & Timer */}
        {activeTab === 'brewer' && (
          <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Ratio Calculator Card */}
            <div className="glass-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5">
              <div>
                <p className="font-body text-xs font-medium tracking-wider text-gold-soft">
                  ميزان الجبنة السودانية · مقادير مضبوطة
                </p>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-latte">
                  حاسبة مقادير الفناجين
                </h3>
                <p className="mt-1 font-body text-xs text-latte-dim">
                  اختر عدد الفناجين ليتم حساب كمية البن والماء المثالية تلقائياً.
                </p>

                {/* Cups Stepper */}
                <div className="mt-6 flex items-center justify-between rounded-2xl border border-gold/25 bg-espresso-deep/80 px-4 py-3">
                  <span className="font-display text-sm font-bold text-latte">
                    عدد الفناجين
                  </span>
                  <div className="inline-flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setCups((c) => Math.max(2, c - 1))}
                      disabled={cups <= 2}
                      aria-label="تقليل عدد الفناجين"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gold/30 bg-espresso-light text-latte transition-colors hover:border-gold hover:text-gold disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-[48px] text-center font-display text-xl font-extrabold text-gold tabular-nums">
                      {recipe.cups}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCups((c) => Math.min(6, c + 1))}
                      disabled={cups >= 6}
                      aria-label="زيادة عدد الفناجين"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gold/30 bg-espresso-light text-latte transition-colors hover:border-gold hover:text-gold disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Calculated Metrics */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-gold/20 bg-espresso-deep/65 p-4 text-center">
                    <p className="font-body text-xs text-latte-dim">كمية بن نورة</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-gold tabular-nums">
                      {recipe.coffeeGrams} جرام
                    </p>
                    <p className="mt-0.5 font-body text-[11px] text-latte-dim">
                      طحنة ناعمة للجبنة
                    </p>
                  </div>

                  <div className="rounded-2xl border border-gold/20 bg-espresso-deep/65 p-4 text-center">
                    <p className="font-body text-xs text-latte-dim">كمية الماء النقي</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-latte tabular-nums">
                      {recipe.waterMl} مل
                    </p>
                    <p className="mt-0.5 font-body text-[11px] text-latte-dim">
                      ما يعادل {recipe.cups} فناجين
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2 border-t border-gold/20 pt-4 font-body text-xs leading-relaxed text-latte-dim">
                <p>
                  <span className="font-bold text-gold-soft">سر النكهة: </span>
                  {recipe.spiceAmountHint}
                </p>
                <p className="flex items-center gap-1.5 text-latte/85">
                  <Flame className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                  <span>{recipe.heatTip}</span>
                </p>
              </div>
            </div>

            {/* Live 3-Stage Timer Card */}
            <div className="glass-card-featured flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-body text-xs font-medium tracking-wider text-gold-soft">
                    مؤقت التحضير التفاعلي · 3 مراحل متتابعة
                  </p>
                  <span className="font-body text-xs text-latte-dim tabular-nums">
                    المرحلة {stageIndex + 1} من {JEBENA_BREW_STAGES.length}
                  </span>
                </div>

                {/* Stage Selector Tabs */}
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {JEBENA_BREW_STAGES.map((stage, idx) => {
                    const active = idx === stageIndex;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => handleSelectStage(idx)}
                        className={`flex min-h-[54px] flex-col justify-center rounded-xl border px-3 py-2 text-start transition-all ${
                          active
                            ? 'border-gold bg-gold/20 text-latte'
                            : 'border-gold/20 bg-espresso-deep/65 text-latte-dim hover:border-gold/45 hover:text-latte'
                        }`}
                      >
                        <span className="font-body text-[11px] text-gold-soft tabular-nums">
                          الخطوة {stage.stepNumber} · {stage.durationSec} ثانية
                        </span>
                        <span className="mt-0.5 truncate font-display text-xs font-extrabold text-latte">
                          {stage.title}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Big Timer Readout */}
                <div className="mt-6 rounded-2xl border border-gold/25 bg-espresso-deep/80 p-5 text-center">
                  <p className="font-display text-base font-extrabold text-gold-soft">
                    {currentStage.stepNumber}. {currentStage.title}
                  </p>
                  <p
                    dir="ltr"
                    className="mt-2 font-display text-5xl font-extrabold tracking-wider text-latte tabular-nums sm:text-6xl"
                  >
                    {formatTimerClock(secondsLeft)}
                  </p>
                  <p className="mx-auto mt-3 max-w-lg font-body text-sm leading-relaxed text-latte-dim">
                    {currentStage.instruction}
                  </p>

                  {/* Smooth Progress Bar */}
                  <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-espresso-light">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-gold-soft to-gold transition-all duration-300"
                      style={{ width: `${Math.round(progressRatio * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Timer Action Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:justify-between">
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  className="shadow-gold-glow inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-l from-gold-soft via-gold to-caramel px-5 py-2.5 font-display text-sm font-extrabold text-espresso-deep transition-all hover:brightness-105"
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>إيقاف مؤقت</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{secondsLeft === 0 ? 'إعادة المرحلة' : 'ابدأ المؤقت'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleNextStage}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-gold/30 bg-espresso-deep/80 px-4 py-2.5 font-display text-xs font-bold text-latte transition-colors hover:border-gold hover:text-gold sm:text-sm"
                >
                  <SkipForward className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>المرحلة التالية</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetTimer}
                  aria-label="إعادة ضبط المؤقت"
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-gold/25 bg-espresso-deep/65 px-4 py-2.5 font-body text-xs font-bold text-latte-dim transition-colors hover:border-gold hover:text-latte"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>إعادة الضبط</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

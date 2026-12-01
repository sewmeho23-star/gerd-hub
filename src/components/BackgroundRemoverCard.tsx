import React from 'react';
import { ChevronRight, ImagePlus, Layers, Scissors } from 'lucide-react';
import { AppLanguage } from '../types';

interface CardCopy {
  title: string;
  subtitle: string;
  features: string;
  cta: string;
}

const CARD_COPY: Record<AppLanguage, CardCopy> = {
  en: {
    title: 'AI Background Remover & Changer',
    subtitle:
      'Remove photo backgrounds right on your phone for transparent PNGs, white or blue passport photos, or custom scenery—zero server uploads.',
    features: 'Transparent PNG · Passport Colors · Custom Photo',
    cta: 'Open Background Studio',
  },
  am: {
    title: 'የፎቶ ባግራውንድ መቀየሪያ (AI)',
    subtitle:
      'ምስልዎን ወደ ሰርቨር ሳይልኩ በቀጥታ በስልክዎ ላይ የፎቶ ባግራውንድ ያጥፉ፤ ለፓስፖርት ፎቶ፣ ለPNG ወይም በፈለጉት ፎቶ ይቀይሩ።',
    features: 'ግልጽ PNG · የፓስፖርት ቀለማት · የራስዎ ፎቶ',
    cta: 'የባግራውንድ ስቱዲዮን ክፈት',
  },
  ar: {
    title: 'مزيل ومغيّر خلفية الصور بالذكاء الاصطناعي',
    subtitle:
      'أزل خلفية أي صورة مباشرة على جهازك للحصول على PNG شفاف، صور جواز سفر بألوان جاهزة، أو خلفية مخصصة دون رفع الصورة للخادم.',
    features: 'PNG شفاف · ألوان جواز السفر · خلفية مخصصة',
    cta: 'فتح استوديو الخلفية',
  },
  om: {
    title: 'Balleessaa fi Jijjiiraa Duubbee AI',
    subtitle:
      'Suuraa gara sarvaratti osoo hin ergin bilbila keessan irratti duubbee suuraa haqaa; PNG ifaa, halluu paaspoortii ykn suuraa biraan bakka buusaa.',
    features: 'PNG Qulqulluu · Halluu Paaspoortii · Suuraa Filannoo',
    cta: 'Istuudiyoo Duubbee Bani',
  },
  ti: {
    title: 'መጥፍእን መቀየርን ድሕረ-ባይታ AI',
    subtitle:
      'ስእልኹም ናብ ሰርቨር ከይሰደድኩም ኣብ ስልክኹም ድሕረ-ባይታ ኣጥፍኡ፤ ንፓስፖርት ፎቶ፡ ግልጺ PNG ወይ ብዝደለኹምዎ ስእሊ ቀይሩ።',
    features: 'ግልጺ PNG · ሕብርታት ፓስፖርት · ናይ ባዕልኻ ስእሊ',
    cta: 'ስቱድዮ ድሕረ-ባይታ ክፈት',
  },
};

interface BackgroundRemoverCardProps {
  lang: AppLanguage;
  onOpenStudio: () => void;
  compact?: boolean;
}

export const BackgroundRemoverCard: React.FC<BackgroundRemoverCardProps> = ({
  lang,
  onOpenStudio,
  compact = false,
}) => {
  const copy = CARD_COPY[lang];

  return (
    <section
      aria-label={copy.title}
      className="h-full rounded-[20px] bg-white dark:bg-[#121826] border border-slate-200/85 dark:border-white/10 p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-sm"
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <span className="w-11 h-11 rounded-xl bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
          <Scissors className="w-5 h-5" />
        </span>

        <div className="min-w-0 space-y-1.5">
          <h2 className="font-display font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            {copy.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {copy.subtitle}
          </p>
          {!compact && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-0.5">
              <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{copy.features}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 min-w-0 truncate">
          <ImagePlus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">JPG · PNG · WebP</span>
        </span>

        <button
          type="button"
          onClick={onOpenStudio}
          className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-950/20 active:scale-[0.98] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>{copy.cta}</span>
          <ChevronRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
        </button>
      </div>
    </section>
  );
};

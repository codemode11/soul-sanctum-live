import React, { useState } from 'react';
import { ChevronDown, Calendar as CalendarIcon } from 'lucide-react';
import { LITURGICAL_COLORS_INFO } from '../data/liturgicalCalendar';
import { LiturgicalColor } from '../types';
import { 
  SacredEmblem, 
  IconStyleConfig
} from '../data/emblems';
import { LiturgicalCalendarPicker } from './LiturgicalCalendarPicker';
import { NIEPOKALANOW_HIGH_RES_IMAGES, NiepokalanowHighResImage } from '../data/sacredArt';
import { ScheduledMastheadLayout } from '../data/mastheadSchedule';

interface HeaderProps {
  currentDateStr: string;
  liturgicalColor: LiturgicalColor;
  liturgicalTitle: string;
  onOpenAngelus?: () => void;
  onSelectDate: (dateStr: string) => void;
  activeEmblem: SacredEmblem;
  iconStyleConfig?: IconStyleConfig;
  onOpenArtViewer?: (artId: string) => void;
  onOpenAdoration?: () => void;
  onToggleMobileMenu?: () => void;
  onOpenCebuParishes?: () => void;
  activeEstablishingImageId?: string;
  onSelectEstablishingImage?: (img: NiepokalanowHighResImage) => void;
  scheduledMasthead?: ScheduledMastheadLayout;
}

export const Header: React.FC<HeaderProps> = ({
  currentDateStr,
  liturgicalColor,
  liturgicalTitle,
  onSelectDate,
  onOpenAdoration,
  activeEstablishingImageId = 'faith-scholarship-science',
  scheduledMasthead,
}) => {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [voiceToast] = useState<string | null>(null);
  const _colorMeta = LITURGICAL_COLORS_INFO[liturgicalColor] || LITURGICAL_COLORS_INFO.white;

  const formattedDate = new Date(currentDateStr + 'T12:00:00Z').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const formattedCompactDate = new Date(currentDateStr + 'T12:00:00Z').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const cleanLiturgicalTitle = liturgicalTitle.replace(/\s*\(Blessed Virgin Mary on Saturday\)/gi, '').trim();
  const hasMemorialSplit = cleanLiturgicalTitle.includes(' / ');
  const isChristTheKingTitle = /^solemnity of our lord jesus christ,\s*king of the universe$/i.test(cleanLiturgicalTitle);
  const mainTitlePart = isChristTheKingTitle
    ? 'Solemnity of Our Lord Jesus Christ'
    : hasMemorialSplit
      ? cleanLiturgicalTitle.split(' / ')[0]
      : cleanLiturgicalTitle;
  const memorialPart = isChristTheKingTitle
    ? 'King of the Universe'
    : hasMemorialSplit
      ? cleanLiturgicalTitle.split(' / ')[1]
      : null;

  const activeImg =
    NIEPOKALANOW_HIGH_RES_IMAGES.find((img) => img.id === activeEstablishingImageId) ||
    NIEPOKALANOW_HIGH_RES_IMAGES[0];
  const creditLabel = activeImg.creditShort || 'Jacob Bentzinger; Unsplash.';

  const layoutVariant = scheduledMasthead?.layoutVariant || 'classic-split';
  const mottoText = scheduledMasthead?.mottoText || 'Pray without ceasing.';
  const mottoCitation = scheduledMasthead?.mottoCitation || '1 Thessalonians 5:17';
  const calloutLine1 = scheduledMasthead?.calloutLine1 || 'Source and summit';
  const calloutLine2 = scheduledMasthead?.calloutLine2 || 'of Christian life';

  const isLightEditorialMasthead =
    activeEstablishingImageId === 'first-sunday-advent-main-story';
  const isEditorialMasthead =
    isLightEditorialMasthead ||
    activeEstablishingImageId === 'christ-the-king-main-story';

  return (
    <header className={`relative z-30 flex flex-col ${
      isLightEditorialMasthead
        ? 'bg-transparent text-[#1E132B] flex-initial'
        : isEditorialMasthead
          ? 'text-white bg-[#23140B]/82 backdrop-blur-md lg:bg-transparent lg:backdrop-blur-none border-b border-amber-300/30 lg:border-b-0 flex-initial'
          : 'text-white bg-transparent flex-1 sm:flex-initial'
    }`}>
      {/* Website Masthead */}
      <div className={`relative z-10 w-full mx-auto flex flex-col ${
        isLightEditorialMasthead
          ? 'max-w-[1420px] pt-5 pb-1.5 sm:pt-7 sm:pb-2 lg:pt-8 lg:pb-1.5 px-4 sm:px-6 lg:px-8 flex-initial'
          : isEditorialMasthead
            ? 'max-w-[1440px] pt-5 pb-2.5 sm:pt-7 sm:pb-3 lg:pt-9 lg:pb-5 xl:pt-10 px-3.5 sm:px-6 lg:px-10 xl:px-14 flex-initial'
            : 'max-w-7xl pt-8 pb-2.5 sm:pt-11 sm:pb-6 md:pt-12 md:pb-7 px-5 sm:px-10 md:px-12 lg:px-14 flex-1 sm:flex-initial'
      }`}>
        {layoutVariant === 'solemn-centered' ? (
          /* =====================================================================
             SOLEMNITY CENTERED MASTHEAD LAYOUT (FOR SPECIAL FEAST DAYS)
             ===================================================================== */
          <div className="flex-1 sm:flex-initial flex flex-col items-center text-center space-y-4">
            {/* Top Utility Row: Calendar Picker on Right */}
            <div className="w-full flex flex-wrap items-center justify-end gap-3">
              <div className="relative">
                <div
                  onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                  className="flex items-center gap-1.5 text-stone-100 hover:text-amber-200 cursor-pointer transition-colors group select-none py-1 px-2.5 rounded-lg bg-black/20 backdrop-blur-[2px] border border-white/15"
                  title="Open Catholic Liturgical Calendar (Feasts, Colors and Memorials)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setIsCalendarOpen(!isCalendarOpen);
                    }
                  }}
                >
                  <CalendarIcon className="w-3.5 h-3.5 text-amber-400/90 group-hover:scale-110 transition-transform" />
                  <span className="font-serif font-medium text-sm sm:text-base text-amber-100/95 group-hover:text-amber-200 drop-shadow-sm">
                    {formattedDate}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-amber-400/80 transition-transform duration-200 ${isCalendarOpen ? 'rotate-180' : ''}`} />
                </div>

                <LiturgicalCalendarPicker
                  selectedDateStr={currentDateStr}
                  onSelectDate={onSelectDate}
                  isOpen={isCalendarOpen}
                  onClose={() => setIsCalendarOpen(false)}
                />
              </div>
            </div>

            {/* Centered Regal Title Lockup */}
            <div className="flex flex-col items-center space-y-2.5 pt-1">
              <div className="relative inline-block isolate">
                <div
                  className="absolute -inset-x-5 -inset-y-2 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.45)_0%,rgba(245,158,11,0.22)_50%,transparent_78%)] blur-xl pointer-events-none z-0"
                  aria-hidden="true"
                />
                <h1
                  className="relative z-10 select-none flex items-center justify-center"
                  title="Soul Sanctum — Catholic Sanctuary"
                >
                  <span className="sr-only">Soul Sanctum</span>
                  <img
                    src="/images/soul-sanctum-masthead-gold.png?v=4"
                    alt="Soul Sanctum"
                    width={1415}
                    height={152}
                    className="h-[28px] sm:h-[40px] md:h-[48px] w-auto max-w-[90vw] object-contain [filter:drop-shadow(0_2px_6px_rgba(0,0,0,0.95))_drop-shadow(0_4px_14px_rgba(0,0,0,0.78))]"
                    draggable={false}
                  />
                </h1>
              </div>

              <div className="flex flex-col items-center max-w-2xl">
                <span className="text-base sm:text-lg md:text-xl font-serif text-white font-semibold tracking-wide drop-shadow-md">
                  {mottoText}
                </span>
                <span className="text-sm sm:text-base font-serif font-semibold text-[#D4AF37] tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] mt-0.5">
                  {mottoCitation}
                </span>
              </div>

              <div className="inline-flex flex-col items-center px-4 py-2 rounded-xl bg-black/20 backdrop-blur-[2px] border border-amber-400/25 space-y-0.5">
                <span className="font-semibold text-white tracking-wide text-xs sm:text-sm drop-shadow-sm font-serif">
                  {mainTitlePart}
                </span>
                {memorialPart && (
                  <span className="text-xs sm:text-sm text-white font-semibold not-italic font-serif drop-shadow-sm">
                    {memorialPart}
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : layoutVariant === 'horizon-banner' ? (
          /* =====================================================================
             PANORAMIC SANCTUARY HORIZON LAYOUT
             ===================================================================== */
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-black/25 backdrop-blur-[2px] border border-white/15 rounded-2xl px-4 py-3.5 sm:px-6 sm:py-4 shadow-2xl">
            <div className="flex items-center">
              <div>
                <h1
                  className="select-none flex items-center"
                  title="Soul Sanctum — Catholic Sanctuary"
                >
                  <span className="sr-only">Soul Sanctum</span>
                  <img
                    src="/images/soul-sanctum-masthead-gold.png?v=4"
                    alt="Soul Sanctum"
                    width={1415}
                    height={152}
                    className="h-[24px] sm:h-[30px] md:h-[34px] w-auto max-w-[72vw] object-contain [filter:drop-shadow(0_2px_5px_rgba(0,0,0,0.95))_drop-shadow(0_3px_10px_rgba(0,0,0,0.75))]"
                    draggable={false}
                  />
                </h1>
                <p className="text-xs sm:text-sm font-serif text-amber-100/95">
                  {mottoText} <span className="text-[#D4AF37] font-semibold">• {mottoCitation}</span>
                </p>
                <p className="text-xs sm:text-sm font-serif text-white font-semibold not-italic mt-0.5">
                  {liturgicalTitle}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0">
              <div className="relative">
                <div
                  onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                  className="flex items-center gap-1.5 text-stone-100 hover:text-amber-200 cursor-pointer transition-colors group select-none"
                  role="button"
                  tabIndex={0}
                >
                  <CalendarIcon className="w-3.5 h-3.5 text-amber-400/90" />
                  <span className="font-serif font-medium text-sm sm:text-base text-amber-100/95">
                    {formattedDate}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-amber-400/80 transition-transform duration-200 ${isCalendarOpen ? 'rotate-180' : ''}`} />
                </div>
                <LiturgicalCalendarPicker
                  selectedDateStr={currentDateStr}
                  onSelectDate={onSelectDate}
                  isOpen={isCalendarOpen}
                  onClose={() => setIsCalendarOpen(false)}
                />
              </div>
              <span className="text-[11px] font-serif text-amber-300/90">
                Image credits: {creditLabel}
              </span>
            </div>
          </div>
        ) : (
          /* =====================================================================
             CLASSIC SANCTUM SPLIT LAYOUT (DEFAULT) — RESPONSIVE MOBILE & DESKTOP
             ===================================================================== */
          <div className={`flex-1 sm:flex-initial flex justify-between ${
            isEditorialMasthead
              ? 'flex-row items-center sm:items-start gap-2 sm:gap-6'
              : 'flex-col sm:flex-row items-stretch sm:items-start gap-3 sm:gap-6'
          }`}>
            
            {/* Brand Lockup Row + Liturgical Day Title Aligned Under Text Column */}
            <div className="flex items-center sm:items-start justify-between gap-2 sm:gap-3 min-w-0">
              <div className={`flex ${
                isEditorialMasthead
                  ? 'items-center'
                  : 'items-center sm:items-start'
              }`}>
                <div className={`${
                  isEditorialMasthead
                    ? 'flex flex-col justify-center text-left'
                    : 'space-y-0.5 sm:space-y-1 text-left'
                }`}>
                  <div className="relative inline-flex items-center gap-2 sm:gap-3 isolate">
                    {!isLightEditorialMasthead && (
                      <div
                        className="absolute -inset-x-4 sm:-inset-x-5 -inset-y-1.5 sm:-inset-y-2 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.45)_0%,rgba(245,158,11,0.22)_50%,transparent_78%)] blur-xl pointer-events-none z-0"
                        aria-hidden="true"
                      />
                    )}
                    <h1
                      className="relative z-10 select-none transition-all duration-300 flex items-center justify-start text-left"
                      title="Soul Sanctum — Catholic Sanctuary"
                    >
                      <span className="sr-only">Soul Sanctum</span>
                      <img
                        src={
                          isLightEditorialMasthead
                            ? '/images/soul-sanctum-masthead-light.png?v=4'
                            : '/images/soul-sanctum-masthead-gold.png?v=4'
                        }
                        alt="Soul Sanctum"
                        width={1415}
                        height={152}
                        draggable={false}
                        className={`w-auto object-contain object-left ${
                          isLightEditorialMasthead
                            ? 'h-[22px] sm:h-[26px] lg:h-[31px] xl:h-[34px] max-w-[54vw] sm:max-w-[300px] xl:max-w-[330px]'
                            : isEditorialMasthead
                              ? 'h-[24px] sm:h-[30px] lg:h-[36px] xl:h-[40px] max-w-[56vw] sm:max-w-[340px] xl:max-w-[390px] [filter:drop-shadow(0_2px_5px_rgba(0,0,0,0.95))_drop-shadow(0_4px_12px_rgba(0,0,0,0.78))]'
                              : 'h-[28px] sm:h-[36px] md:h-[42px] lg:h-[46px] max-w-[68vw] sm:max-w-[380px] md:max-w-[440px] [filter:drop-shadow(0_2px_6px_rgba(0,0,0,0.95))_drop-shadow(0_4px_14px_rgba(0,0,0,0.78))]'
                        }`}
                      />
                    </h1>
                  </div>

                  {!isEditorialMasthead && (
                    <>
                      <div className="flex flex-col pt-0 -mt-0.5">
                        <span className="text-sm sm:text-lg md:text-xl font-serif not-italic text-white font-semibold tracking-wide drop-shadow-md">
                          {mottoText}
                        </span>
                        <span className="text-xs sm:text-base md:text-[17px] font-serif not-italic font-semibold text-[#D4AF37] tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] mt-0.5">
                          {mottoCitation}
                        </span>
                      </div>

                      {/* Liturgical Day Title Aligned With Left Text Column */}
                      <div className="flex flex-col items-start gap-0.5 text-left pt-2">
                        <span className="font-serif font-bold text-xs sm:text-sm text-white leading-snug whitespace-normal sm:whitespace-nowrap [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.98))_drop-shadow(0_2px_8px_rgba(0,0,0,0.9))]">
                          {mainTitlePart}
                        </span>

                        {memorialPart && (
                          <span className="font-serif font-bold not-italic text-xs sm:text-sm text-white leading-snug whitespace-normal sm:whitespace-nowrap [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.98))_drop-shadow(0_2px_8px_rgba(0,0,0,0.9))]">
                            {memorialPart}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Date & Liturgical Feast Controls */}
            <div className={`relative z-20 flex flex-col gap-1 text-xs shrink-0 ${
              isEditorialMasthead
                ? 'mt-0 items-end w-auto self-center'
                : 'mt-auto sm:mt-0 items-start sm:items-end w-full sm:w-auto self-stretch sm:self-start'
            }`}>
              
              <div className="w-full sm:w-auto flex flex-wrap items-center justify-end gap-2">
                <div className="relative w-auto">
                  <div 
                    onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                    className={`flex items-center justify-end gap-1.5 sm:gap-2 cursor-pointer transition-colors group select-none ${
                      isLightEditorialMasthead
                        ? 'py-0.5 text-[#18152C] hover:text-[#362C5E]'
                        : isEditorialMasthead
                          ? 'py-1.5 px-2.5 sm:py-1.5 sm:px-3 rounded-lg bg-white/10 hover:bg-white/15 text-white hover:text-amber-200 border border-amber-300/30'
                          : 'py-0.5 text-white hover:text-amber-200'
                    }`}
                    title="Open Catholic Liturgical Calendar (Feasts, Colors and Memorials)"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setIsCalendarOpen(!isCalendarOpen);
                      }
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <CalendarIcon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:scale-110 transition-transform shrink-0 ${
                        isLightEditorialMasthead
                          ? 'text-[#362C5E]'
                          : 'text-amber-300 sm:text-white group-hover:text-amber-200 [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.98))_drop-shadow(0_2px_8px_rgba(0,0,0,0.9))]'
                      }`} />
                      <span className={`sm:hidden font-serif font-bold text-xs whitespace-nowrap ${
                        isLightEditorialMasthead ? 'text-[#18152C]' : 'text-amber-50'
                      }`}>
                        {formattedCompactDate}
                      </span>
                      <span className={`hidden sm:inline font-serif font-bold text-sm sm:text-base ${
                        isLightEditorialMasthead
                          ? 'text-[#18152C] group-hover:text-[#362C5E]'
                          : 'text-white group-hover:text-amber-200 [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.98))_drop-shadow(0_2px_8px_rgba(0,0,0,0.9))]'
                      }`}>
                        {formattedDate}
                      </span>
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 ${
                      isLightEditorialMasthead
                        ? 'text-[#4C4566] group-hover:text-[#362C5E]'
                        : 'text-amber-200 sm:text-white group-hover:text-amber-200 [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.98))_drop-shadow(0_2px_8px_rgba(0,0,0,0.9))]'
                    } ${isCalendarOpen ? 'rotate-180' : ''}`} />
                  </div>

                  <LiturgicalCalendarPicker
                    selectedDateStr={currentDateStr}
                    onSelectDate={onSelectDate}
                    isOpen={isCalendarOpen}
                    onClose={() => setIsCalendarOpen(false)}
                  />
                </div>
              </div>

              {voiceToast && (
                <div className="px-3 py-1 rounded-lg bg-amber-950/90 border border-amber-400/60 text-amber-100 text-[11px] font-serif shadow-lg animate-fadeIn">
                  Active Lector Voice: <span className="font-bold text-amber-300">{voiceToast}</span>
                </div>
              )}

              {onOpenAdoration && activeEstablishingImageId === 'our-lady-monstrance-connors' && (
                <div className="flex flex-col items-start sm:items-end mt-3 sm:mt-32 md:mt-40 lg:mt-44 w-full sm:max-w-[220px] md:max-w-[235px]">
                  <div
                    className="flex flex-col items-stretch justify-between text-left px-3.5 py-3.5 sm:px-4 sm:py-4 rounded-xl bg-black/50 text-stone-100 backdrop-blur-md shadow-2xl w-full border border-white/15"
                    title={activeImg.title}
                  >
                    <p className="text-[11px] sm:text-[11.5px] font-serif text-stone-100/95 leading-snug text-justify">
                      {activeImg.description}
                    </p>
                    <span
                      className="text-[10.5px] sm:text-[11px] font-serif text-amber-300/95 mt-2.5 text-left leading-snug"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Photo Credit:{' '}
                      <span className="text-amber-200 font-semibold">{creditLabel}</span>
                    </span>
                  </div>
                </div>
              )}

              {onOpenAdoration && activeEstablishingImageId !== 'faith-scholarship-science' && activeEstablishingImageId !== 'pope-leo-peru-homecoming' && activeEstablishingImageId !== 'our-lady-monstrance-connors' && !isEditorialMasthead && (
                <div className="flex flex-col items-end mt-6 lg:mt-10 max-w-[195px] sm:max-w-[210px] md:max-w-[220px]">
                  <div
                    className="flex flex-col items-end text-right px-3.5 py-3 sm:px-4 sm:py-3.5 rounded-xl bg-black/65 text-amber-200 backdrop-blur-md shadow-2xl w-full border border-white/15"
                    title={activeImg.title}
                  >
                    <div className="text-amber-300 text-sm sm:text-base font-serif font-bold tracking-wide text-right leading-snug">
                      <span className="block whitespace-nowrap">{calloutLine1}</span>
                      <span className="block whitespace-nowrap">{calloutLine2}</span>
                    </div>
                    <span className="text-xs sm:text-sm font-serif text-stone-200/95 leading-relaxed mt-1.5 text-right line-clamp-3">
                      {activeImg.description}
                    </span>
                    <span
                      className="text-[11px] font-serif text-amber-300/90 mt-1.5 text-right leading-snug"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Image credits:{' '}
                      {activeImg.attributionUrl ? (
                        <a
                          href={activeImg.attributionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-amber-200 no-underline transition-colors"
                          title="View original sacred masterpiece"
                        >
                          {creditLabel}
                        </a>
                      ) : (
                        <span>{creditLabel}</span>
                      )}
                    </span>
                  </div>
                </div>
              )}

            </div>

          </div>
        )}
      </div>
    </header>
  );
};

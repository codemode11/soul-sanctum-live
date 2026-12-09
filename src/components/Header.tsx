import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  BookOpen,
  Sparkles,
} from 'lucide-react';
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
  liturgicalSeason?: string;
  liturgicalRank?: string;
  gospelCitation?: string;
  saintOfTheDayName?: string;
  onOpenSaints?: () => void;
  onOpenReadings?: () => void;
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
  liturgicalSeason,
  liturgicalRank,
  gospelCitation,
  saintOfTheDayName,
  onOpenSaints,
  onOpenReadings,
  onSelectDate,
  onOpenAdoration,
  activeEstablishingImageId = 'faith-scholarship-science',
  scheduledMasthead,
}) => {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [voiceToast] = useState<string | null>(null);
  const colorMeta = LITURGICAL_COLORS_INFO[liturgicalColor] || LITURGICAL_COLORS_INFO.white;

  const currentDateObj = new Date(currentDateStr + 'T12:00:00Z');

  const formattedDate = currentDateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const formattedCompactDate = currentDateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const leafMonthShort = currentDateObj.toLocaleDateString('en-US', {
    month: 'short',
    timeZone: 'UTC',
  }).toUpperCase();
  const leafDayNum = currentDateObj.getUTCDate();
  const leafWeekdayShort = currentDateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).toUpperCase();

  const handleStepDay = (deltaDays: number) => {
    const next = new Date(currentDateObj.getTime());
    next.setUTCDate(next.getUTCDate() + deltaDays);
    const y = next.getUTCFullYear();
    const m = String(next.getUTCMonth() + 1).padStart(2, '0');
    const d = String(next.getUTCDate()).padStart(2, '0');
    onSelectDate(`${y}-${m}-${d}`);
  };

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

  const shortGospelRef = gospelCitation
    ? gospelCitation.replace(/^(Matthew|Mark|Luke|John)/i, (m) => {
        const map: Record<string, string> = {
          matthew: 'Mt',
          mark: 'Mk',
          luke: 'Lk',
          john: 'Jn',
        };
        return map[m.toLowerCase()] || m;
      })
    : undefined;

  const ordoSeasonLabel = liturgicalSeason || liturgicalRank || colorMeta.name;
  const leafBandTextColor = liturgicalColor === 'white' ? '#3B2108' : '#FFFFFF';

  const renderOrdoLectioCalendar = (forceDark = false) => {
    const useLight = isLightEditorialMasthead && !forceDark;

    return (
      <div className="relative w-full sm:w-auto max-w-full">
        <div
          className={`flex items-stretch gap-2.5 sm:gap-3 p-1.5 sm:p-2 rounded-2xl transition-all border ${
            useLight
              ? 'bg-white/90 hover:bg-white/95 backdrop-blur-md border-[#B4AACB]/90 shadow-[0_8px_24px_rgba(24,22,50,0.10)] text-[#18152C]'
              : 'bg-[#19110C]/80 hover:bg-[#1E140E]/88 backdrop-blur-md border-amber-300/35 shadow-[0_10px_28px_rgba(0,0,0,0.42)] text-stone-100'
          }`}
        >
          {/* Rounded Liturgical Date Leaf (Ordo) */}
          <button
            type="button"
            onClick={() => setIsCalendarOpen(!isCalendarOpen)}
            title="Open Ordo & Lectio Liturgical Calendar"
            aria-label="Open Ordo & Lectio Liturgical Calendar"
            className={`w-[52px] sm:w-[58px] shrink-0 rounded-xl overflow-hidden flex flex-col border transition-transform hover:scale-[1.02] cursor-pointer focus:outline-none focus-visible:ring-2 ${
              useLight
                ? 'bg-gradient-to-b from-[#FFFFFF] via-[#FAF8FC] to-[#EFEBF6] border-[#C6BED8] focus-visible:ring-[#362C5E]'
                : 'bg-gradient-to-b from-[#FFFDF9] via-[#FBF7F0] to-[#EFE5D5] border-amber-200/50 focus-visible:ring-amber-300'
            }`}
          >
            <span
              className="w-full py-[3px] text-center font-cinzel text-[8.5px] sm:text-[9px] font-bold tracking-[0.16em] leading-none"
              style={{ backgroundColor: colorMeta.hex, color: leafBandTextColor }}
            >
              {leafMonthShort}
            </span>
            <span className="flex-1 flex flex-col items-center justify-center py-0.5 leading-none">
              <span className="font-cinzel text-[20px] sm:text-[22px] font-bold text-[#1E142E] leading-none tracking-tight">
                {leafDayNum}
              </span>
              <span className="font-cinzel text-[8px] font-bold tracking-[0.14em] text-[#5B4F78] mt-0.5 leading-none">
                {leafWeekdayShort}
              </span>
            </span>
          </button>

          {/* Structured Ordo, Lectio & Saint of the Day Column */}
          <div className="min-w-0 flex-1 flex flex-col justify-between gap-0.5 pr-0.5">
            {/* Top Row: ORDO & LECTIO Eyebrow + Stepper / Calendar Picker Trigger */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0 ring-1 ring-black/15"
                  style={{ backgroundColor: colorMeta.hex }}
                  title={`Liturgical Color: ${colorMeta.name}`}
                />
                <span
                  className={`font-cinzel text-[9px] sm:text-[9.5px] font-bold uppercase tracking-[0.14em] whitespace-nowrap ${
                    useLight ? 'text-[#362C5E]' : 'text-amber-300'
                  }`}
                >
                  Ordo &amp; Lectio
                </span>
                <span
                  className={`hidden sm:inline text-[10px] font-serif truncate max-w-[140px] ${
                    useLight ? 'text-[#5A5275]' : 'text-amber-100/75'
                  }`}
                  title={ordoSeasonLabel}
                >
                  · {ordoSeasonLabel}
                </span>
              </div>

              {/* Compact Rounded Day Steppers + Picker Toggle */}
              <div
                className={`inline-flex items-center rounded-lg border overflow-hidden shrink-0 ${
                  useLight
                    ? 'bg-[#F3F0FA] border-[#C9C1DD] text-[#362C5E]'
                    : 'bg-white/10 border-amber-200/25 text-amber-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleStepDay(-1)}
                  className={`p-1 transition-colors cursor-pointer ${
                    useLight ? 'hover:bg-[#E4DEF2]' : 'hover:bg-white/15'
                  }`}
                  title="Previous Liturgical Day"
                  aria-label="Previous Liturgical Day"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                  className={`px-1.5 py-1 flex items-center gap-0.5 transition-colors cursor-pointer border-x ${
                    useLight
                      ? 'border-[#C9C1DD] hover:bg-[#E4DEF2]'
                      : 'border-amber-200/20 hover:bg-white/15'
                  }`}
                  title="Open Catholic Liturgical Calendar"
                  aria-label="Open Catholic Liturgical Calendar"
                >
                  <CalendarIcon className="w-3 h-3" />
                  <ChevronDown
                    className={`w-2.5 h-2.5 transition-transform duration-200 ${
                      isCalendarOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepDay(1)}
                  className={`p-1 transition-colors cursor-pointer ${
                    useLight ? 'hover:bg-[#E4DEF2]' : 'hover:bg-white/15'
                  }`}
                  title="Next Liturgical Day"
                  aria-label="Next Liturgical Day"
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Middle Row: Date & Daily Lectio Gospel Citation */}
            <div className="flex items-center justify-between gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                className={`font-serif font-bold text-xs sm:text-[13px] leading-tight truncate text-left cursor-pointer transition-colors ${
                  useLight
                    ? 'text-[#18152C] hover:text-[#362C5E]'
                    : 'text-white hover:text-amber-200'
                }`}
                title={`${formattedDate} — Click to open Liturgical Calendar`}
              >
                <span className="sm:hidden">{formattedCompactDate}</span>
                <span className="hidden sm:inline">{formattedDate}</span>
              </button>

              {shortGospelRef && (
                <button
                  type="button"
                  onClick={() => onOpenReadings?.()}
                  className={`hidden md:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-serif font-semibold shrink-0 transition-colors cursor-pointer ${
                    useLight
                      ? 'bg-[#EFEBF8] hover:bg-[#E3DCF2] text-[#362C5E]'
                      : 'bg-amber-400/15 hover:bg-amber-400/25 text-amber-200'
                  }`}
                  title={`Open Daily Mass Readings — Gospel: ${gospelCitation}`}
                >
                  <BookOpen className="w-2.5 h-2.5 shrink-0" />
                  <span className="whitespace-nowrap">{shortGospelRef}</span>
                </button>
              )}
            </div>

            {/* Bottom Row: Daily Saint of the Day */}
            {saintOfTheDayName && (
              <div className="flex items-center gap-1.5 min-w-0 pt-0.5 border-t border-current/10">
                <Sparkles
                  className={`w-2.5 h-2.5 shrink-0 ${
                    useLight ? 'text-[#6B4E8A]' : 'text-amber-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => onOpenSaints?.()}
                  className={`text-[11px] sm:text-[11.5px] font-serif leading-tight truncate text-left transition-colors cursor-pointer ${
                    useLight
                      ? 'text-[#312854] hover:text-[#18152C]'
                      : 'text-amber-100/95 hover:text-amber-200'
                  }`}
                  title={`Saint of the Day: ${saintOfTheDayName} — Open biography & prayer`}
                >
                  <span
                    className={`font-cinzel text-[8.5px] uppercase tracking-[0.1em] font-bold mr-1 ${
                      useLight ? 'text-[#5A4F7B]' : 'text-amber-300/90'
                    }`}
                  >
                    Saint:
                  </span>
                  <span className="font-semibold">{saintOfTheDayName}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <LiturgicalCalendarPicker
          selectedDateStr={currentDateStr}
          onSelectDate={onSelectDate}
          isOpen={isCalendarOpen}
          onClose={() => setIsCalendarOpen(false)}
          align="right"
        />
      </div>
    );
  };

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
          ? 'max-w-[1420px] pt-4 pb-1.5 sm:pt-5 sm:pb-2 lg:pt-5 lg:pb-1.5 px-4 sm:px-6 lg:px-8 flex-initial'
          : isEditorialMasthead
            ? 'max-w-[1440px] pt-4 pb-2.5 sm:pt-6 sm:pb-3 lg:pt-7 lg:pb-4 xl:pt-8 px-3.5 sm:px-6 lg:px-10 xl:px-14 flex-initial'
            : 'max-w-7xl pt-6 pb-2.5 sm:pt-9 sm:pb-5 md:pt-10 md:pb-6 px-5 sm:px-10 md:px-12 lg:px-14 flex-1 sm:flex-initial'
      }`}>
        {layoutVariant === 'solemn-centered' ? (
          /* =====================================================================
             SOLEMNITY CENTERED MASTHEAD LAYOUT (FOR SPECIAL FEAST DAYS)
             ===================================================================== */
          <div className="flex-1 sm:flex-initial flex flex-col items-center text-center space-y-4">
            {/* Top Utility Row: Ordo & Lectio Calendar on Right */}
            <div className="w-full flex flex-wrap items-center justify-end gap-3">
              {renderOrdoLectioCalendar(true)}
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

            <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0 w-full md:w-auto">
              {renderOrdoLectioCalendar(true)}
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
              ? 'flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-6'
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

            {/* Ordo & Lectio Liturgical Calendar + Saint of the Day at Right */}
            <div className={`relative z-20 flex flex-col gap-1 text-xs shrink-0 ${
              isEditorialMasthead
                ? 'mt-0 items-stretch sm:items-end w-full sm:w-auto self-stretch sm:self-center'
                : 'mt-auto sm:mt-0 items-stretch sm:items-end w-full sm:w-auto self-stretch sm:self-start'
            }`}>
              <div className="w-full sm:w-auto flex items-center justify-end">
                {renderOrdoLectioCalendar(false)}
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

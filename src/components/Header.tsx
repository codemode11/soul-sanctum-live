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

  const renderOrdoLectioCalendar = (_forceDark = false) => {
    return (
      <div className="relative w-full sm:w-[328px] max-w-[calc(100vw-1.5rem)]">
        <div
          className="relative overflow-hidden flex flex-col rounded-none border border-[#A78262] shadow-[0_12px_28px_rgba(30,15,5,0.24)] bg-gradient-to-b from-[#E4D5C6] via-[#DBC9B7] to-[#E4D5C6] text-[#3A2213]"
        >
          {/* Top Liturgical Color Line Accent (sharp corners, no rounding) */}
          <span
            className="pointer-events-none block w-full h-[3px]"
            style={{ backgroundColor: colorMeta.hex }}
            aria-hidden="true"
          />

          {/* Kalendarium Romanum Eyebrow Strip (matches dropdown exact palette) */}
          <div className="px-3 py-1 bg-[#C4AC94]/90 border-b border-[#B7997E] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-4 h-[3px] rounded-none shrink-0"
                style={{ backgroundColor: colorMeta.hex }}
                title={`Liturgical Color: ${colorMeta.name}`}
              />
              <span className="font-cinzel text-[9px] font-bold uppercase tracking-[0.18em] text-[#3B2110] whitespace-nowrap">
                Kalendarium Romanum
              </span>
            </div>

            {/* Sharp-Cornered Day Steppers + Calendar Picker Toggle */}
            <div className="inline-flex items-center rounded-none border border-[#A78262]/80 bg-[#EFE4D7] text-[#341D10] overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => handleStepDay(-1)}
                className="p-0.5 sm:p-1 hover:bg-[#FAF4ED] transition-colors cursor-pointer"
                title="Previous Liturgical Day"
                aria-label="Previous Liturgical Day"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                className="px-1.5 py-0.5 sm:py-1 flex items-center gap-0.5 border-x border-[#A78262]/60 hover:bg-[#FAF4ED] transition-colors cursor-pointer"
                title="Open Kalendarium Romanum Calendar"
                aria-label="Open Kalendarium Romanum Calendar"
              >
                <CalendarIcon className="w-3 h-3 text-[#5D371F]" />
                <ChevronDown
                  className={`w-2.5 h-2.5 text-[#5D371F] transition-transform duration-200 ${
                    isCalendarOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => handleStepDay(1)}
                className="p-0.5 sm:p-1 hover:bg-[#FAF4ED] transition-colors cursor-pointer"
                title="Next Liturgical Day"
                aria-label="Next Liturgical Day"
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Main Date Row: Crisp Square Date Leaf + Formatted Date & Gospel */}
          <div className="px-2.5 py-1.5 bg-[#D2BEAA]/75 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsCalendarOpen(!isCalendarOpen)}
              title="Open Kalendarium Romanum (Catholic Liturgical Calendar)"
              aria-label="Open Kalendarium Romanum"
              className="w-[46px] shrink-0 rounded-none overflow-hidden flex flex-col border border-[#A78262] bg-[#F6EFE7] hover:bg-[#FAF4ED] transition-colors cursor-pointer focus:outline-none"
            >
              <span
                className="w-full py-[2px] text-center font-cinzel text-[8px] font-bold tracking-[0.14em] leading-none"
                style={{ backgroundColor: colorMeta.hex, color: leafBandTextColor }}
              >
                {leafMonthShort}
              </span>
              <span className="flex flex-col items-center justify-center py-0.5 leading-none">
                <span className="font-cinzel text-[18px] font-bold text-[#341D10] leading-none tracking-tight">
                  {leafDayNum}
                </span>
                <span className="font-cinzel text-[7.5px] font-bold tracking-[0.12em] text-[#5D371F] mt-0.5 leading-none">
                  {leafWeekdayShort}
                </span>
              </span>
            </button>

            <div className="min-w-0 flex-1 flex flex-col gap-0.5">
              <div className="flex items-center justify-between gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                  className="font-serif font-bold text-xs sm:text-[12.5px] leading-tight text-[#2B170B] hover:text-[#5D371F] truncate text-left cursor-pointer transition-colors"
                  title={`${formattedDate} — Click to open Kalendarium Romanum`}
                >
                  <span className="sm:hidden">{formattedCompactDate}</span>
                  <span className="hidden sm:inline">{formattedDate}</span>
                </button>

                {shortGospelRef && (
                  <button
                    type="button"
                    onClick={() => onOpenReadings?.()}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-none text-[10px] font-serif font-semibold bg-[#EFE4D7] hover:bg-[#FAF4ED] text-[#341D10] border border-[#A78262]/60 shrink-0 transition-colors cursor-pointer"
                    title={`Open Daily Mass Readings — Gospel: ${gospelCitation}`}
                  >
                    <BookOpen className="w-2.5 h-2.5 text-[#5D371F] shrink-0" />
                    <span className="whitespace-nowrap">{shortGospelRef}</span>
                  </button>
                )}
              </div>

              <span
                className="font-serif text-[10px] text-[#4D2C17] leading-tight truncate"
                title={`${ordoSeasonLabel} · ${colorMeta.name}`}
              >
                {ordoSeasonLabel} · {colorMeta.name}
              </span>
            </div>
          </div>

          {/* Bottom Strip: Daily Saint of the Day (matches dropdown preview strip) */}
          {saintOfTheDayName && (
            <div className="px-3 py-1 bg-[#D0BC9F]/90 border-t border-[#BFA287] flex items-center gap-1.5 min-w-0">
              <Sparkles className="w-2.5 h-2.5 text-[#5D371F] shrink-0" />
              <button
                type="button"
                onClick={() => onOpenSaints?.()}
                className="text-[10.5px] sm:text-[11px] font-serif leading-tight text-[#2B170B] hover:text-[#5D371F] truncate text-left transition-colors cursor-pointer"
                title={`Saint of the Day: ${saintOfTheDayName} — Open biography & prayer`}
              >
                <span className="font-cinzel text-[8.5px] uppercase tracking-[0.1em] font-bold mr-1 text-[#5D371F]">
                  Saint of the Day:
                </span>
                <span className="font-semibold">{saintOfTheDayName}</span>
              </button>
            </div>
          )}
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

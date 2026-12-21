import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getLiturgicalDayInfo,
  getLiturgicalMonth,
  LITURGICAL_COLORS_INFO,
} from '../data/liturgicalCalendar';
import { getSaintForDate } from '../data/saints';
import { LiturgicalColor, LiturgicalDayInfo } from '../types';

interface LiturgicalCalendarPickerProps {
  selectedDateStr: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  isOpen: boolean;
  onClose: () => void;
  align?: 'left' | 'right';
}

const ROSARY_MYSTERY_BY_WEEKDAY: Record<number, string> = {
  0: 'The Glorious Mysteries',
  1: 'The Joyful Mysteries',
  2: 'The Sorrowful Mysteries',
  3: 'The Glorious Mysteries',
  4: 'The Luminous Mysteries',
  5: 'The Sorrowful Mysteries',
  6: 'The Joyful Mysteries',
};

function getColorBarClass(color: LiturgicalColor): string {
  switch (color) {
    case 'green':
      return 'bg-emerald-700';
    case 'white':
      return 'bg-amber-500';
    case 'violet':
      return 'bg-purple-700';
    case 'rose':
      return 'bg-rose-500';
    case 'black':
      return 'bg-stone-700';
    case 'red':
    default:
      return 'bg-red-700';
  }
}

function normalizeAllCapsTitle(raw: string): string {
  const letters = raw.replace(/[^A-Za-z]/g, '');
  if (!letters || letters !== letters.toUpperCase()) return raw;
  const minorWords = new Set(['of', 'the', 'and', 'in', 'to', 'for', 'a', 'an', 'on', 'at', 'by', 'or']);
  return raw
    .toLowerCase()
    .replace(/\b([a-z']+)/g, (word, _match, offset) => {
      if (offset > 0 && minorWords.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    });
}

function stripLiturgicalPrefix(label: string): string {
  return label
    .replace(/^(optional\s+memorial|memorial|commemoration|solemnity|feast)\s+of\s+/i, '')
    .trim();
}

const GENERIC_DAY_PATTERN =
  /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday|late advent weekday|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth|twenty-|thirtieth|thirty-)/i;

function getSelectedCommemoration(
  dayInfo: LiturgicalDayInfo,
  month: number,
  day: number
): string {
  const rawTitle = (dayInfo.title || '').trim();
  const lower = rawTitle.toLowerCase();

  // 1. Named moveable religious events & major solemnities
  if (lower.includes('ash wednesday')) return 'Ash Wednesday';
  if (lower.includes('palm sunday')) return 'Palm Sunday of the Passion of the Lord';
  if (lower.includes('holy thursday')) return "Holy Thursday — Evening Mass of the Lord's Supper";
  if (lower.includes('good friday') || lower.includes('passion of the lord')) {
    return 'Good Friday (Passion of the Lord)';
  }
  if (lower.includes('holy saturday') || lower.includes('easter vigil')) {
    return 'Holy Saturday — The Easter Vigil';
  }
  if (lower.includes('easter sunday')) return 'Easter Sunday of the Resurrection of the Lord';
  if (lower.includes('divine mercy')) return 'Divine Mercy Sunday';
  if (lower.includes('ascension of the lord')) return 'The Ascension of the Lord';
  if (lower.includes('pentecost sunday')) return 'Pentecost Sunday';
  if (lower.includes('mother of the church')) return 'Blessed Virgin Mary, Mother of the Church';
  if (lower.includes('most holy trinity')) return 'The Most Holy Trinity';
  if (lower.includes('corpus christi')) return 'Corpus Christi (Most Holy Body and Blood of Christ)';
  if (lower.includes('most sacred heart of jesus')) return 'The Most Sacred Heart of Jesus';
  if (lower.includes('immaculate heart')) return 'The Immaculate Heart of the Blessed Virgin Mary';
  if (lower.includes('king of the universe')) return 'Our Lord Jesus Christ, King of the Universe';
  if (lower.includes('holy family')) return 'The Holy Family of Jesus, Mary, and Joseph';
  if (lower.includes('baptism of the lord')) return 'The Baptism of the Lord';
  if (lower.includes('nativity of the lord')) return 'The Nativity of the Lord (Christmas)';
  if (lower.includes('epiphany of the lord')) return 'The Epiphany of the Lord';
  if (lower.includes('mary, the holy mother of god')) return 'Mary, the Holy Mother of God';

  // 2. Fixed Solemnities & Feasts (excluding generic octave weekdays)
  const isGenericOctaveOrWeekday =
    /within the octave of|of the .* week|late advent weekday|of christmas time|of holy week/i.test(
      rawTitle
    );

  if (
    (dayInfo.rank === 'Solemnity' || dayInfo.rank === 'Feast') &&
    !isGenericOctaveOrWeekday &&
    !GENERIC_DAY_PATTERN.test(rawTitle)
  ) {
    const cleaned = stripLiturgicalPrefix(normalizeAllCapsTitle(rawTitle));
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  // 3. Weekday or Sunday combined with a commemorated saint/feast via " / "
  if (rawTitle.includes(' / ')) {
    const afterSlash = rawTitle.split(' / ').slice(1).join(' / ').trim();
    const cleaned = stripLiturgicalPrefix(normalizeAllCapsTitle(afterSlash));
    if (cleaned) return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  // 4. Transferred or parenthetical commemoration on Sundays
  const parenMatch = rawTitle.match(/\((?:Transferred|Commemoration):\s*([^)]+)\)/i);
  if (parenMatch && parenMatch[1]) {
    const cleaned = stripLiturgicalPrefix(normalizeAllCapsTitle(parenMatch[1].trim()));
    if (cleaned) return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  // 5. Saint name from liturgical day entry or daily Saints calendar
  if (dayInfo.saintName && dayInfo.saintName.trim()) {
    return dayInfo.saintName.trim();
  }

  const dailySaint = getSaintForDate(month, day);
  if (dailySaint?.name) {
    return dailySaint.name;
  }

  return stripLiturgicalPrefix(normalizeAllCapsTitle(rawTitle));
}

export const LiturgicalCalendarPicker: React.FC<LiturgicalCalendarPickerProps> = ({
  selectedDateStr,
  onSelectDate,
  isOpen,
  onClose,
  align = 'right',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [selectedYear, selectedMonth, selectedDay] = selectedDateStr
    .split('-')
    .map(Number);
  const [viewYear, setViewYear] = useState<number>(selectedYear || 2026);
  const [viewMonth, setViewMonth] = useState<number>(
    selectedMonth ? selectedMonth - 1 : 0
  ); // 0-indexed

  useEffect(() => {
    if (selectedDateStr) {
      const [y, m] = selectedDateStr.split('-').map(Number);
      if (y && m) {
        setViewYear(y);
        setViewMonth(m - 1);
      }
    }
  }, [selectedDateStr]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const container = containerRef.current;
      // Ignore hidden responsive instances (e.g. md:hidden vs hidden md:flex)
      if (!container || container.offsetParent === null) return;
      const target = e.target;
      if (
        target instanceof Element &&
        (target.closest('[data-liturgical-calendar-popover="true"]') ||
          target.closest('[data-liturgical-calendar-trigger="true"]'))
      ) {
        return;
      }
      if (!container.contains(target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const liturgicalDays = getLiturgicalMonth(viewYear, viewMonth);
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((prev) => prev - 1);
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((prev) => prev + 1);
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  const now = new Date();
  const todayDateStr = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const monthName = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    'en-US',
    {
      month: 'long',
      year: 'numeric',
    }
  );

  const selectedDayInfo =
    selectedYear && selectedMonth && selectedDay
      ? getLiturgicalDayInfo(selectedYear, selectedMonth - 1, selectedDay)
      : liturgicalDays.find((d) => d.date === selectedDateStr);

  const selectedWeekday =
    selectedYear && selectedMonth && selectedDay
      ? new Date(selectedYear, selectedMonth - 1, selectedDay).getDay()
      : now.getDay();
  const rosaryMysteryName =
    ROSARY_MYSTERY_BY_WEEKDAY[selectedWeekday] || 'The Glorious Mysteries';

  return (
    <div
      ref={containerRef}
      data-liturgical-calendar-popover="true"
      onMouseDown={(e) => e.stopPropagation()}
      className={`absolute top-full mt-2 z-50 ${
        align === 'left' ? 'left-0 right-auto' : 'right-0 left-auto'
      } w-[320px] sm:w-[356px] max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white border border-stone-300 p-5 sm:p-6 shadow-[0_20px_48px_rgba(28,18,12,0.22)] text-stone-900 text-left animate-fadeIn`}
    >
      {/* Header: Title & Month Navigation */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-3">
        <div>
          <h3 className="font-serif text-2xl font-bold text-stone-900 leading-tight">
            Catholic Calendar
          </h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer transition-colors"
            aria-label="Previous Month"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer transition-colors"
            aria-label="Next Month"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Month Row */}
      <div className="flex items-center justify-between py-3 text-sm font-semibold text-stone-800 font-sans">
        <span>{monthName}</span>
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-stone-500 pb-2 font-sans">
        <span>Su</span>
        <span>Mo</span>
        <span>Tu</span>
        <span>We</span>
        <span>Th</span>
        <span>Fr</span>
        <span>Sa</span>
      </div>

      {/* Days Matrix */}
      <div className="grid grid-cols-7 gap-1 font-sans tabular-nums text-xs">
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} className="h-9" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, index) => {
          const dayNum = index + 1;
          const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(
            2,
            '0'
          )}-${String(dayNum).padStart(2, '0')}`;
          const isSelected = dateStr === selectedDateStr;
          const isToday = dateStr === todayDateStr;
          const dayData = liturgicalDays[index];
          const dayColor: LiturgicalColor = dayData?.color || 'green';
          const colorMeta = LITURGICAL_COLORS_INFO[dayColor];

          return (
            <button
              key={dateStr}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectDate(dateStr);
              }}
              className={`h-9 flex flex-col items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#4A2A17] text-white border-[#4A2A17] font-semibold'
                  : isToday
                    ? 'bg-[#F4EFE6] text-[#9A3412] border-[#9A3412] font-semibold'
                    : 'bg-[#FBF9F5] text-stone-800 border-stone-200 hover:bg-stone-200/70'
              }`}
              title={
                dayData
                  ? `${dateStr}: ${dayData.title} (${colorMeta.name})`
                  : dateStr
              }
            >
              <span className="leading-none">{dayNum}</span>
              <span
                className={`w-3 h-0.5 mt-1 rounded-full ${getColorBarClass(
                  dayColor
                )}`}
              />
            </button>
          );
        })}
      </div>

      {/* Selected Day & Holy Rosary Summary */}
      {selectedDayInfo && (
        <div className="mt-4 pt-3 border-t border-stone-200 text-xs text-stone-600 space-y-1 font-sans">
          <div>
            <strong className="text-stone-900">Date Selected:</strong>{' '}
            {getSelectedCommemoration(
              selectedDayInfo,
              selectedMonth || viewMonth + 1,
              selectedDay || 1
            )}
          </div>
          <div>
            <strong className="text-stone-900">Holy Rosary:</strong>{' '}
            {rosaryMysteryName}
          </div>
        </div>
      )}
    </div>
  );
};

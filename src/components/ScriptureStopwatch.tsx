import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, Check, Timer, Volume2, VolumeX } from 'lucide-react';
import { bellSynth } from '../utils/audioSynth';

export const SCRIPTURE_DAILY_GOAL_MS = 30 * 60 * 1000; // 30 minutes
const STORAGE_KEY = 'sanctum_scripture_stopwatch_v1';

interface StoredStopwatchState {
  dateKey: string;
  elapsedMs: number;
  startedAt: number | null;
  chimeEnabled: boolean;
  chimePlayed: boolean;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatStopwatchTime(totalMs: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalMs / 1000));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function getDefaultState(chimeEnabled = true): StoredStopwatchState {
  return {
    dateKey: getLocalDateKey(),
    elapsedMs: 0,
    startedAt: null,
    chimeEnabled,
    chimePlayed: false,
  };
}

function readStoredState(): StoredStopwatchState {
  const today = getLocalDateKey();
  if (typeof window === 'undefined') {
    return getDefaultState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<StoredStopwatchState>;
    const chimeEnabled = typeof parsed.chimeEnabled === 'boolean' ? parsed.chimeEnabled : true;
    if (parsed.dateKey !== today) {
      return getDefaultState(chimeEnabled);
    }
    const elapsedMs =
      typeof parsed.elapsedMs === 'number' && Number.isFinite(parsed.elapsedMs) && parsed.elapsedMs >= 0
        ? parsed.elapsedMs
        : 0;
    const startedAt =
      typeof parsed.startedAt === 'number' && Number.isFinite(parsed.startedAt) && parsed.startedAt > 0
        ? parsed.startedAt
        : null;
    const chimePlayed = Boolean(parsed.chimePlayed);

    return {
      dateKey: today,
      elapsedMs,
      startedAt,
      chimeEnabled,
      chimePlayed,
    };
  } catch {
    return getDefaultState();
  }
}

function writeStoredState(state: StoredStopwatchState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function playGoalReachedChime(): void {
  try {
    bellSynth.playCarillonNote(523.25, 2.6, 0.34); // C5
    window.setTimeout(() => {
      bellSynth.playCarillonNote(659.25, 3.0, 0.32); // E5
    }, 360);
  } catch {
    // Audio playback optional
  }
}

export interface ScriptureStopwatchController {
  totalElapsedMs: number;
  isRunning: boolean;
  hasReachedGoal: boolean;
  chimeEnabled: boolean;
  formattedTime: string;
  remainingMs: number;
  progressPercent: number;
  todayLabel: string;
  startOrPause: () => void;
  reset: () => void;
  toggleChime: () => void;
}

export function useScriptureStopwatch(): ScriptureStopwatchController {
  const [state, setState] = useState<StoredStopwatchState>(() => readStoredState());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const chimeGuardRef = useRef<boolean>(state.chimePlayed);

  useEffect(() => {
    chimeGuardRef.current = state.chimePlayed;
  }, [state.chimePlayed]);

  const persistAndSet = useCallback(
    (updater: (prev: StoredStopwatchState) => StoredStopwatchState) => {
      setState((prev) => {
        const next = updater(prev);
        writeStoredState(next);
        return next;
      });
    },
    []
  );

  // Sync across browser tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setState(readStoredState());
        setNowMs(Date.now());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Tick smoothly while running, and check for daily rollover on date change
  useEffect(() => {
    const checkDateAndTick = () => {
      const currentNow = Date.now();
      const today = getLocalDateKey(new Date(currentNow));
      setNowMs(currentNow);

      setState((prev) => {
        if (prev.dateKey !== today) {
          const resetState = getDefaultState(prev.chimeEnabled);
          writeStoredState(resetState);
          chimeGuardRef.current = false;
          return resetState;
        }
        return prev;
      });
    };

    const intervalMs = state.startedAt !== null ? 250 : 30_000;
    const timerId = window.setInterval(checkDateAndTick, intervalMs);
    const handleVisibility = () => {
      if (!document.hidden) checkDateAndTick();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', checkDateAndTick);

    return () => {
      window.clearInterval(timerId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', checkDateAndTick);
    };
  }, [state.startedAt]);

  const isRunning = state.startedAt !== null;
  const liveDeltaMs = isRunning ? Math.max(0, nowMs - (state.startedAt as number)) : 0;
  const totalElapsedMs = state.elapsedMs + liveDeltaMs;
  const hasReachedGoal = totalElapsedMs >= SCRIPTURE_DAILY_GOAL_MS;
  const remainingMs = Math.max(0, SCRIPTURE_DAILY_GOAL_MS - totalElapsedMs);
  const progressPercent = Math.min(100, (totalElapsedMs / SCRIPTURE_DAILY_GOAL_MS) * 100);

  // Trigger a gentle chime once when actively crossing 30:00
  useEffect(() => {
    if (isRunning && hasReachedGoal && !chimeGuardRef.current) {
      chimeGuardRef.current = true;
      if (state.chimeEnabled) {
        playGoalReachedChime();
      }
      persistAndSet((prev) => ({ ...prev, chimePlayed: true }));
    }
  }, [isRunning, hasReachedGoal, state.chimeEnabled, persistAndSet]);

  const startOrPause = useCallback(() => {
    const currentNow = Date.now();
    const today = getLocalDateKey(new Date(currentNow));
    setNowMs(currentNow);

    persistAndSet((prev) => {
      const base = prev.dateKey === today ? prev : getDefaultState(prev.chimeEnabled);
      if (base.startedAt !== null) {
        const accumulated = base.elapsedMs + Math.max(0, currentNow - base.startedAt);
        return {
          ...base,
          elapsedMs: accumulated,
          startedAt: null,
        };
      }
      return {
        ...base,
        startedAt: currentNow,
      };
    });
  }, [persistAndSet]);

  const reset = useCallback(() => {
    const currentNow = Date.now();
    setNowMs(currentNow);
    chimeGuardRef.current = false;
    persistAndSet((prev) => getDefaultState(prev.chimeEnabled));
  }, [persistAndSet]);

  const toggleChime = useCallback(() => {
    persistAndSet((prev) => ({
      ...prev,
      chimeEnabled: !prev.chimeEnabled,
    }));
  }, [persistAndSet]);

  const todayLabel = new Date(nowMs).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return {
    totalElapsedMs,
    isRunning,
    hasReachedGoal,
    chimeEnabled: state.chimeEnabled,
    formattedTime: formatStopwatchTime(totalElapsedMs),
    remainingMs,
    progressPercent,
    todayLabel,
    startOrPause,
    reset,
    toggleChime,
  };
}

interface ScriptureStopwatchProps {
  controller: ScriptureStopwatchController;
}

export const ScriptureStopwatch: React.FC<ScriptureStopwatchProps> = ({ controller }) => {
  const {
    totalElapsedMs,
    isRunning,
    hasReachedGoal,
    chimeEnabled,
    formattedTime,
    remainingMs,
    progressPercent,
    todayLabel,
    startOrPause,
    reset,
    toggleChime,
  } = controller;

  const [confirmingReset, setConfirmingReset] = useState(false);

  // Clear reset confirmation automatically if elapsed drops to 0
  useEffect(() => {
    if (totalElapsedMs === 0 && confirmingReset) {
      setConfirmingReset(false);
    }
  }, [totalElapsedMs, confirmingReset]);

  const handleResetClick = () => {
    // Protect against accidental reset once at least 1 minute is logged today
    if (totalElapsedMs >= 60_000 && !confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    setConfirmingReset(false);
    reset();
  };

  const canReset = totalElapsedMs > 0 || isRunning;
  const roundedPercent = Math.floor(progressPercent);
  const overtimeMs = Math.max(0, totalElapsedMs - SCRIPTURE_DAILY_GOAL_MS);

  return (
    <div
      className="rounded-lg bg-stone-950 border border-white/25 p-3 space-y-2.5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
      aria-label="Daily Sacred Scripture Reading Stopwatch"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Timer className="w-3.5 h-3.5 text-white shrink-0" />
          <span className="font-cinzel text-[10.5px] font-bold tracking-[0.09em] uppercase text-white truncate">
            Scripture Stopwatch
          </span>
        </div>
        <button
          type="button"
          onClick={toggleChime}
          className="p-1 rounded-md text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          title={chimeEnabled ? '30-minute bell chime: On' : '30-minute bell chime: Off'}
          aria-label={chimeEnabled ? 'Disable 30-minute bell chime' : 'Enable 30-minute bell chime'}
          aria-pressed={chimeEnabled}
        >
          {chimeEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-white" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-white/45" />
          )}
        </button>
      </div>

      {/* Main Time Readout */}
      <div className="rounded-md bg-[#14110f] border border-white/15 px-3 py-2.5 text-center space-y-1.5">
        <div
          className="text-[28px] leading-none font-serif font-semibold tracking-[0.06em] text-white tabular-nums select-all"
          role="timer"
          aria-live="off"
        >
          {formattedTime}
        </div>

        {hasReachedGoal ? (
          <div className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-md bg-white text-stone-950 text-[10.5px] font-semibold tracking-[0.03em]">
            <Check className="w-3 h-3 stroke-[2.75] shrink-0" />
            <span>30+ min read today</span>
          </div>
        ) : (
          <p className="text-[10.5px] text-white/70 tabular-nums">
            {formatStopwatchTime(remainingMs)} left to 30:00 goal
          </p>
        )}
      </div>

      {/* 30-Minute Goal Progress Track */}
      <div className="space-y-1">
        <div
          className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden"
          role="progressbar"
          aria-label="Daily 30-minute Sacred Scripture reading progress"
          aria-valuemin={0}
          aria-valuemax={30}
          aria-valuenow={Math.min(30, Math.floor(totalElapsedMs / 60_000))}
        >
          <div
            className="h-full rounded-full bg-white transition-[width] duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] text-white/60 tabular-nums">
          <span>Today · {todayLabel}</span>
          <span>
            {hasReachedGoal
              ? overtimeMs >= 1000
                ? `+${formatStopwatchTime(overtimeMs)} past 30 min`
                : '30:00 reached · continuing'
              : `${roundedPercent}% of 30 min`}
          </span>
        </div>
      </div>

      {/* Controls */}
      {confirmingReset ? (
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[10.5px] text-white/85">Reset today&apos;s time?</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="px-2 py-1 rounded-md bg-[#14110f] border border-white/25 text-[10.5px] font-medium text-white/85 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              Keep
            </button>
            <button
              type="button"
              onClick={handleResetClick}
              className="px-2 py-1 rounded-md bg-white text-stone-950 text-[10.5px] font-semibold hover:bg-white/90 transition-colors cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-[1fr_auto] gap-2 pt-0.5">
          <button
            type="button"
            onClick={startOrPause}
            className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              isRunning
                ? 'bg-white/15 text-white border border-white/65 hover:bg-white/25'
                : 'bg-white text-stone-950 border border-white hover:bg-white/90'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5 shrink-0" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 shrink-0 fill-current" />
                <span>{totalElapsedMs > 0 ? 'Resume' : 'Start'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetClick}
            disabled={!canReset}
            className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#14110f] text-white/90 border border-white/25 hover:bg-white/10 hover:border-white/55 hover:text-white disabled:opacity-35 disabled:hover:bg-[#14110f] disabled:hover:border-white/25 disabled:cursor-not-allowed text-xs font-medium transition-colors cursor-pointer"
            title="Reset today's Scripture reading stopwatch"
            aria-label="Reset stopwatch"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Reset</span>
          </button>
        </div>
      )}
    </div>
  );
};

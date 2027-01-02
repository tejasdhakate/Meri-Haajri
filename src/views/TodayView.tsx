import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Pencil,
  Wallet,
  Calendar,
  CalendarOff,
  Sun,
  Trash2,
} from 'lucide-react';
import { AdvanceEntry, DayEntry, DayStatus, WorkerProfile } from '../types';
import {
  formatFullDate,
  formatINR,
  formatMonthLabel,
  formatOtDays,
  formatShortDate,
  getDayTotal,
  getDaysInMonth,
  getMonthLeadingBlanks,
  getMonthSummary,
  getOtAmount,
  shiftMonth,
  toDateKey,
} from '../utils/calc';
import { Drawer } from '../components/Drawer';

interface TodayViewProps {
  profile: WorkerProfile;
  days: Record<string, DayEntry>;
  advances: AdvanceEntry[];
  monthKey: string;
  onChangeMonth: (next: string) => void;
  onQuickMarkDate: (dateKey: string, status: DayStatus) => void;
  onClearDay: (dateKey: string) => void;
  onOpenDay: (dateKey: string) => void;
  onEditRoji: () => void;
  onAddAdvance: () => void;
}

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const TodayView: React.FC<TodayViewProps> = ({
  profile,
  days,
  advances,
  monthKey,
  onChangeMonth,
  onQuickMarkDate,
  onClearDay,
  onOpenDay,
  onEditRoji,
  onAddAdvance,
}) => {
  const todayKey = toDateKey(new Date());
  const todayEntry = days[todayKey];
  const todayOt = getOtAmount(todayEntry, profile.dailyWage, profile.shiftHours);
  const todayTotal = getDayTotal(todayEntry, profile.dailyWage, profile.shiftHours);

  // Long-press quick action sheet state
  const [longPressDate, setLongPressDate] = useState<string | null>(null);
  const longPressTimer = useRef<number | null>(null);
  const longPressFired = useRef(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  const summary = useMemo(
    () => getMonthSummary(monthKey, days, advances, profile),
    [monthKey, days, advances, profile]
  );

  const monthDays = useMemo(() => getDaysInMonth(monthKey), [monthKey]);
  const leadingBlanks = useMemo(() => getMonthLeadingBlanks(monthKey), [monthKey]);

  const cancelLongPress = () => {
    if (longPressTimer.current) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    pointerStart.current = null;
  };

  const handlePointerDown = (dKey: string, e: React.PointerEvent) => {
    longPressFired.current = false;
    pointerStart.current = { x: e.clientX, y: e.clientY };
    cancelLongPress();
    longPressTimer.current = window.setTimeout(() => {
      longPressFired.current = true;
      setLongPressDate(dKey);
      if (navigator.vibrate) {
        try { navigator.vibrate(25); } catch {}
      }
    }, 450);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointerStart.current) return;
    const dx = Math.abs(e.clientX - pointerStart.current.x);
    const dy = Math.abs(e.clientY - pointerStart.current.y);
    if (dx > 8 || dy > 8) cancelLongPress();
  };

  const handleDateClick = (dKey: string) => {
    cancelLongPress();
    if (longPressFired.current) {
      longPressFired.current = false;
      return;
    }
    // Single tap marks Full Day attendance right away!
    onQuickMarkDate(dKey, 'present');
  };

  const normalizedTodayStatus = todayEntry?.status === 'absent' ? 'leave' : todayEntry?.status;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      {/* Hero Asymmetric Bento Grid */}
      <div className="grid grid-cols-12 gap-3">
        {/* Main Monthly Earning Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="bento-card col-span-12 sm:col-span-7 relative overflow-hidden rounded-[26px] p-5"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-amber-500/18 blur-3xl" />

          <div className="relative flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                {formatMonthLabel(monthKey)} · Baki Milega
              </p>
              <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
                <h2 className="text-[36px] leading-none font-semibold tracking-display text-[var(--text-primary)] tabular">
                  {formatINR(summary.netPay)}
                </h2>
                {summary.otPay > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400 tabular">
                    +{formatINR(summary.otPay)} OT
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onEditRoji}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] hover:border-amber-500/45 transition-colors tabular"
            >
              {formatINR(profile.dailyWage)}/d
              <Pencil strokeWidth={1.6} className="h-3 w-3 text-amber-500" />
            </button>
          </div>

          <div className="relative mt-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)]/70 p-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">Mahine Kamai</p>
                <p className="mt-0.5 text-lg font-semibold leading-tight text-[var(--text-primary)] tabular truncate">
                  {formatINR(summary.grossPay)}
                </p>
              </div>
              <div className="min-w-0 border-l border-[var(--border-hairline)] pl-3">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">OT Kamai</p>
                <p className="mt-0.5 text-lg font-semibold leading-tight text-amber-600 dark:text-amber-400 tabular truncate">
                  +{formatINR(summary.otPay)}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2">
              <div className="flex items-baseline gap-2 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)] shrink-0">Advance</p>
                <p className="text-sm font-semibold text-rose-500 tabular truncate">
                  −{formatINR(summary.advanceTotal)}
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={onAddAdvance}
                aria-label="Add Advance"
                className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface)] px-2.5 text-[11px] font-semibold text-rose-500"
              >
                <Wallet strokeWidth={1.6} className="h-3 w-3" />
                <span>+ Advance</span>
              </motion.button>
            </div>
          </div>

          {Number(profile.dailyWage) <= 0 && (
            <button
              type="button"
              onClick={onEditRoji}
              className="relative mt-3 w-full flex items-center justify-between rounded-xl border border-amber-500/35 bg-amber-500/12 px-3 py-2 text-left text-[11px] font-semibold text-amber-600 dark:text-amber-400"
            >
              <span>Daily Roji ₹0 hai — kamai dekhne ke liye set karein</span>
              <Pencil strokeWidth={1.7} className="h-3.5 w-3.5 shrink-0 ml-2" />
            </button>
          )}
        </motion.div>

        {/* Compact 2x2 Stats */}
        <div className="col-span-12 sm:col-span-5 grid grid-cols-2 gap-3">
          <div className="bento-card rounded-[22px] p-4 flex flex-col justify-between">
            <span className="text-[11px] font-medium text-[var(--text-tertiary)]">Kaam Kiye Din</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-display text-[var(--text-primary)] tabular">
                {summary.effectiveDays}
              </span>
              <span className="text-[10px] font-medium text-emerald-500 tabular">
                {summary.present}P·{summary.half}H
              </span>
            </div>
          </div>

          {/* Split Partition OT Card: Hours | Days */}
          <div className="bento-card rounded-[22px] p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[var(--text-tertiary)]">Total OT</span>
              <Clock3 strokeWidth={1.5} className="h-3.5 w-3.5 text-amber-500" />
            </div>
            <div className="mt-2 grid grid-cols-2 items-end gap-2">
              <div>
                <p className="text-[9px] uppercase tracking-wider text-[var(--text-tertiary)]">Hours</p>
                <p className="text-lg leading-tight font-semibold tracking-display text-amber-600 dark:text-amber-400 tabular">
                  {summary.otHours}h
                </p>
              </div>
              <div className="border-l border-[var(--border-hairline)] pl-2">
                <p className="text-[9px] uppercase tracking-wider text-[var(--text-tertiary)]">Days</p>
                <p className="text-lg leading-tight font-semibold tracking-display text-[var(--text-primary)] tabular">
                  {summary.otDays}d
                </p>
              </div>
            </div>
          </div>

          <div className="bento-card rounded-[22px] p-4 flex flex-col justify-between">
            <span className="text-[11px] font-medium text-[var(--text-tertiary)]">Leave / Holiday</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-display text-[var(--text-primary)] tabular">
                {summary.leave}
                <span className="text-sm font-medium text-sky-500">/{summary.holiday}</span>
              </span>
              <span className="h-2 w-2 rounded-full bg-rose-500/80" />
            </div>
          </div>

          <div className="bento-card rounded-[22px] p-4 flex flex-col justify-between">
            <span className="text-[11px] font-medium text-[var(--text-tertiary)]">Advance</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-xl font-semibold tracking-display text-rose-500 tabular">
                {formatINR(summary.advanceTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Mark Today Card */}
      <div className="bento-card rounded-[26px] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Aaj Ki Haajri · {formatShortDate(todayKey)}
            </p>
            <p className="text-[11px] text-[var(--text-tertiary)] tabular">
              {todayEntry
                ? `Saved: ${formatINR(todayTotal)}${
                    todayOt > 0 && todayEntry.otHours > 0
                      ? ` (${todayEntry.otHours}h · ${formatOtDays(todayEntry.otHours, profile.shiftHours)} OT)`
                      : todayOt > 0
                      ? ` (+${formatINR(todayOt)} OT)`
                      : ''
                  }`
                : 'Abhi mark nahi kiya — tap karein'}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onOpenDay(todayKey)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold tabular transition-colors ${
              todayOt > 0
                ? 'border-amber-500/45 bg-amber-500/15 text-amber-600 dark:text-amber-400'
                : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:border-amber-500/40'
            }`}
          >
            <Clock3 strokeWidth={1.6} className="h-3.5 w-3.5" />
            {todayOt > 0 && todayEntry?.otHours
              ? `${todayEntry.otHours}h (${formatOtDays(todayEntry.otHours, profile.shiftHours)})`
              : '+ OT'}
          </motion.button>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              { key: 'present', label: 'Full Day', sub: formatINR(profile.dailyWage), activeCls: 'bg-emerald-500/18 border-emerald-500/40 text-emerald-600 dark:text-emerald-400' },
              { key: 'half', label: 'Half Day', sub: formatINR(profile.dailyWage / 2), activeCls: 'bg-amber-500/18 border-amber-500/40 text-amber-600 dark:text-amber-400' },
              { key: 'leave', label: 'Leave', sub: '₹0', activeCls: 'bg-rose-500/18 border-rose-500/40 text-rose-600 dark:text-rose-400' },
              { key: 'holiday', label: 'Holiday', sub: '₹0', activeCls: 'bg-sky-500/18 border-sky-500/40 text-sky-600 dark:text-sky-400' },
            ] as const
          ).map((item) => {
            const active = normalizedTodayStatus === item.key;
            return (
              <motion.button
                key={item.key}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => onQuickMarkDate(todayKey, item.key)}
                className={`rounded-2xl border py-2.5 px-1 text-center transition-all ${
                  active
                    ? item.activeCls
                    : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <p className="text-[11px] font-semibold leading-tight">{item.label}</p>
                <p className="mt-0.5 text-[10px] opacity-80 tabular">{item.sub}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Interactive Monthly Calendar */}
      <div className="bento-card rounded-[26px] p-4 sm:p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar strokeWidth={1.5} className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {formatMonthLabel(monthKey)}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => onChangeMonth(shiftMonth(monthKey, -1))}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]"
            >
              <ChevronLeft strokeWidth={1.6} className="h-4 w-4" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => onChangeMonth(shiftMonth(monthKey, 1))}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]"
            >
              <ChevronRight strokeWidth={1.6} className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-1.5 mb-2">
          {WEEKDAYS.map((wd, i) => (
            <div key={i} className="text-center text-[10px] font-semibold text-[var(--text-tertiary)]">
              {wd}
            </div>
          ))}
        </div>

        {/* Day grid: Tap = Mark Full Day, Long Press = Leave / Holiday / Edit */}
        <div className="grid grid-cols-7 gap-1.5 select-none">
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <div key={`blank-${i}`} />
          ))}

          {monthDays.map((dKey) => {
            const entry = days[dKey];
            const dayNum = Number(dKey.slice(8, 10));
            const isToday = dKey === todayKey;
            const hasOt = entry && getOtAmount(entry, profile.dailyWage, profile.shiftHours) > 0;
            const st = entry?.status === 'absent' ? 'leave' : entry?.status;

            let tileCls =
              'bg-[var(--surface-subtle)]/70 text-[var(--text-secondary)] border-[var(--border-hairline)]';
            if (st === 'present') {
              tileCls =
                'bg-emerald-500/18 text-emerald-600 dark:text-emerald-400 border-emerald-500/35 font-semibold';
            } else if (st === 'half') {
              tileCls =
                'bg-amber-500/18 text-amber-600 dark:text-amber-400 border-amber-500/35 font-semibold';
            } else if (st === 'leave') {
              tileCls =
                'bg-rose-500/15 text-rose-500 border-rose-500/30 font-medium';
            } else if (st === 'holiday') {
              tileCls =
                'bg-sky-500/15 text-sky-500 border-sky-500/30 font-medium';
            }

            return (
              <motion.button
                key={dKey}
                type="button"
                whileTap={{ scale: 0.9 }}
                onPointerDown={(e) => handlePointerDown(dKey, e)}
                onPointerMove={handlePointerMove}
                onPointerUp={cancelLongPress}
                onPointerLeave={cancelLongPress}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setLongPressDate(dKey);
                }}
                onClick={() => handleDateClick(dKey)}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl border text-xs tabular transition-colors touch-manipulation ${tileCls} ${
                  isToday ? 'ring-2 ring-amber-500/60 ring-offset-1 ring-offset-[var(--surface)]' : ''
                }`}
              >
                <span>{dayNum}</span>
                {hasOt && entry.otHours > 0 && (
                  <span className="absolute bottom-0.5 text-[7.5px] font-bold text-amber-500 leading-none">
                    +{entry.otHours}h
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Legend & Gesture Hint */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--text-tertiary)]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-emerald-500" /> Full
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-amber-500" /> Half
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-rose-500" /> Leave
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-sky-500" /> Holiday
            </span>
          </div>
          <span>Tap = Present · Long press = Options</span>
        </div>
      </div>

      {/* Long-Press Action Sheet */}
      <Drawer
        open={Boolean(longPressDate)}
        onClose={() => setLongPressDate(null)}
        title={longPressDate ? formatFullDate(longPressDate) : ''}
        subtitle="Quick action chunein"
      >
        {longPressDate && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  onQuickMarkDate(longPressDate, 'leave');
                  setLongPressDate(null);
                }}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/12 text-xs font-semibold text-rose-500"
              >
                <CalendarOff strokeWidth={1.6} className="h-4 w-4" />
                Mark Leave
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  onQuickMarkDate(longPressDate, 'holiday');
                  setLongPressDate(null);
                }}
                className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-sky-500/35 bg-sky-500/12 text-xs font-semibold text-sky-500"
              >
                <Sun strokeWidth={1.6} className="h-4 w-4" />
                Mark Holiday
              </motion.button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  onQuickMarkDate(longPressDate, 'half');
                  setLongPressDate(null);
                }}
                className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/12 text-xs font-semibold text-amber-500"
              >
                Half Day
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  const target = longPressDate;
                  setLongPressDate(null);
                  onOpenDay(target);
                }}
                className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-amber-500 text-xs font-semibold text-zinc-950"
              >
                <Pencil strokeWidth={1.7} className="h-3.5 w-3.5" />
                Edit / Add OT
              </motion.button>
            </div>

            {days[longPressDate] && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  onClearDay(longPressDate);
                  setLongPressDate(null);
                }}
                className="w-full flex h-11 items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:text-rose-500"
              >
                <Trash2 strokeWidth={1.5} className="h-3.5 w-3.5" />
                Clear Entry
              </motion.button>
            )}
          </div>
        )}
      </Drawer>
    </motion.div>
  );
};

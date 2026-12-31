import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Pencil,
  Wallet,
  Calendar,
} from 'lucide-react';
import { AdvanceEntry, DayEntry, DayStatus, WorkerProfile } from '../types';
import {
  formatINR,
  formatMonthLabel,
  formatShortDate,
  getDayTotal,
  getDaysInMonth,
  getMonthLeadingBlanks,
  getMonthSummary,
  getOtAmount,
  shiftMonth,
  toDateKey,
} from '../utils/calc';

interface TodayViewProps {
  profile: WorkerProfile;
  days: Record<string, DayEntry>;
  advances: AdvanceEntry[];
  monthKey: string;
  onChangeMonth: (next: string) => void;
  onQuickMarkToday: (status: DayStatus) => void;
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
  onQuickMarkToday,
  onOpenDay,
  onEditRoji,
  onAddAdvance,
}) => {
  const todayKey = toDateKey(new Date());
  const todayEntry = days[todayKey];
  const todayOt = getOtAmount(todayEntry, profile.dailyWage, profile.shiftHours);
  const todayTotal = getDayTotal(todayEntry, profile.dailyWage, profile.shiftHours);

  const summary = useMemo(
    () => getMonthSummary(monthKey, days, advances, profile),
    [monthKey, days, advances, profile]
  );

  const monthDays = useMemo(() => getDaysInMonth(monthKey), [monthKey]);
  const leadingBlanks = useMemo(() => getMonthLeadingBlanks(monthKey), [monthKey]);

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

          <div className="relative mt-4 flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <span className="tabular">
              Kamai {formatINR(summary.grossPay)} − Advance {formatINR(summary.advanceTotal)}
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onAddAdvance}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:border-amber-500/40"
            >
              <Wallet strokeWidth={1.5} className="h-3 w-3 text-rose-500" />
              + Kharchi
            </motion.button>
          </div>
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

          <div className="bento-card rounded-[22px] p-4 flex flex-col justify-between">
            <span className="text-[11px] font-medium text-[var(--text-tertiary)]">Total OT</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-display text-amber-600 dark:text-amber-400 tabular">
                {summary.otHours}h
              </span>
              <Clock3 strokeWidth={1.5} className="h-3.5 w-3.5 text-amber-500" />
            </div>
          </div>

          <div className="bento-card rounded-[22px] p-4 flex flex-col justify-between">
            <span className="text-[11px] font-medium text-[var(--text-tertiary)]">Chhutti</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-display text-[var(--text-primary)] tabular">
                {summary.absent}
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
                ? `Saved: ${formatINR(todayTotal)}${todayOt > 0 ? ` (${todayEntry.otHours}h OT shamil)` : ''}`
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
            {todayOt > 0 ? `${todayEntry?.otHours}h OT` : '+ OT'}
          </motion.button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'present', label: 'Full Day', sub: formatINR(profile.dailyWage), activeCls: 'bg-emerald-500/18 border-emerald-500/40 text-emerald-600 dark:text-emerald-400' },
              { key: 'half', label: 'Half Day', sub: formatINR(profile.dailyWage / 2), activeCls: 'bg-amber-500/18 border-amber-500/40 text-amber-600 dark:text-amber-400' },
              { key: 'absent', label: 'Chhutti', sub: '₹0', activeCls: 'bg-rose-500/18 border-rose-500/40 text-rose-600 dark:text-rose-400' },
            ] as const
          ).map((item) => {
            const active = todayEntry?.status === item.key;
            return (
              <motion.button
                key={item.key}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => onQuickMarkToday(item.key)}
                className={`rounded-2xl border py-3 px-2 text-center transition-all ${
                  active
                    ? item.activeCls
                    : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <p className="text-xs font-semibold">{item.label}</p>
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

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <div key={`blank-${i}`} />
          ))}

          {monthDays.map((dKey) => {
            const entry = days[dKey];
            const dayNum = Number(dKey.slice(8, 10));
            const isToday = dKey === todayKey;
            const hasOt = entry && getOtAmount(entry, profile.dailyWage, profile.shiftHours) > 0;

            let tileCls =
              'bg-[var(--surface-subtle)]/70 text-[var(--text-secondary)] border-[var(--border-hairline)]';
            if (entry?.status === 'present') {
              tileCls =
                'bg-emerald-500/18 text-emerald-600 dark:text-emerald-400 border-emerald-500/35 font-semibold';
            } else if (entry?.status === 'half') {
              tileCls =
                'bg-amber-500/18 text-amber-600 dark:text-amber-400 border-amber-500/35 font-semibold';
            } else if (entry?.status === 'absent') {
              tileCls =
                'bg-rose-500/15 text-rose-500 border-rose-500/30 font-medium';
            }

            return (
              <motion.button
                key={dKey}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => onOpenDay(dKey)}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl border text-xs tabular transition-colors ${tileCls} ${
                  isToday ? 'ring-2 ring-amber-500/60 ring-offset-1 ring-offset-[var(--surface)]' : ''
                }`}
              >
                <span>{dayNum}</span>
                {hasOt && (
                  <span className="absolute bottom-1 text-[8px] font-bold text-amber-500 leading-none">
                    +{entry.otHours}h
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--text-tertiary)]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-emerald-500" /> Full Day
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-amber-500" /> Half Day
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-rose-500" /> Chhutti
            </span>
          </div>
          <span>Kisi bhi date pe tap karke edit karein</span>
        </div>
      </div>
    </motion.div>
  );
};

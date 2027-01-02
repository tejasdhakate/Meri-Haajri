import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus, Clock3, IndianRupee, Trash2 } from 'lucide-react';
import { Drawer } from './Drawer';
import { DayEntry, DayStatus, OtMode, WorkerProfile } from '../types';
import { formatFullDate, formatINR, formatOtDays, isNonWorkingStatus } from '../utils/calc';

interface DayEntryDrawerProps {
  open: boolean;
  onClose: () => void;
  dateKey: string;
  entry: DayEntry | undefined;
  profile: WorkerProfile;
  onSave: (dateKey: string, entry: DayEntry) => void;
  onClear: (dateKey: string) => void;
}

const HOUR_PRESETS = [0, 1, 2, 3, 4, 6, 8];
const MULTIPLIERS = [
  { label: '1×', value: 1 },
  { label: '1.5×', value: 1.5 },
  { label: '2×', value: 2 },
];

export const DayEntryDrawer: React.FC<DayEntryDrawerProps> = ({
  open,
  onClose,
  dateKey,
  entry,
  profile,
  onSave,
  onClear,
}) => {
  const [status, setStatus] = useState<DayStatus>('present');
  const [wageAtTime, setWageAtTime] = useState(profile.dailyWage);
  const [otHours, setOtHours] = useState(0);
  const [otMode, setOtMode] = useState<OtMode>('multiplier');
  const [otMultiplier, setOtMultiplier] = useState(profile.defaultOtMultiplier);
  const [otFixedAmount, setOtFixedAmount] = useState(0);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    const normalizedStatus: DayStatus = entry?.status === 'absent' ? 'leave' : entry?.status || 'present';
    setStatus(normalizedStatus);
    setWageAtTime(entry?.wageAtTime || profile.dailyWage);
    setOtHours(entry?.otHours || 0);

    const hasProfileFixed = (profile.defaultOtFixedAmount || 0) > 0;
    if (entry) {
      setOtMode(entry.otMode || 'multiplier');
      setOtMultiplier(entry.otMultiplier || profile.defaultOtMultiplier || 1.5);
      setOtFixedAmount(entry.otFixedAmount || 0);
    } else if (hasProfileFixed) {
      setOtMode('fixed');
      setOtMultiplier(profile.defaultOtMultiplier || 1.5);
      setOtFixedAmount(profile.defaultOtFixedAmount || 0);
    } else {
      setOtMode('multiplier');
      setOtMultiplier(profile.defaultOtMultiplier || 1.5);
      setOtFixedAmount(0);
    }
    setNote(entry?.note || '');
  }, [open, entry, profile, dateKey]);

  const nonWorking = isNonWorkingStatus(status);
  const hourlyRate = profile.shiftHours > 0 ? wageAtTime / profile.shiftHours : 0;
  const basePay =
    status === 'present' ? wageAtTime : status === 'half' ? Math.round(wageAtTime * 0.5) : 0;
  const otPay = nonWorking
    ? 0
    : otMode === 'fixed'
    ? Math.max(0, otFixedAmount)
    : Math.round(hourlyRate * otHours * otMultiplier);
  const dayTotal = basePay + otPay;

  const adjustHours = (delta: number) => {
    setOtHours((prev) => Math.max(0, Math.min(24, Math.round((prev + delta) * 2) / 2)));
  };

  const handleSave = () => {
    onSave(dateKey, {
      status,
      wageAtTime: Math.max(0, Math.round(wageAtTime)),
      otHours: nonWorking ? 0 : otHours,
      otMode,
      otMultiplier,
      otFixedAmount: nonWorking ? 0 : Math.max(0, Math.round(otFixedAmount)),
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={formatFullDate(dateKey)}
      subtitle="Is din ki haajri, OT aur roji edit karein"
    >
      <div className="space-y-4">
        {/* Status Picker (4 options: Full Day, Half Day, Leave, Holiday) */}
        <div>
          <label className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
            Haajri Status
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(
              [
                { key: 'present', label: 'Full Day', sub: '100%', cls: 'border-emerald-500/45 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
                { key: 'half', label: 'Half Day', sub: '50%', cls: 'border-amber-500/45 bg-amber-500/15 text-amber-600 dark:text-amber-400' },
                { key: 'leave', label: 'Leave', sub: '₹0', cls: 'border-rose-500/45 bg-rose-500/15 text-rose-600 dark:text-rose-400' },
                { key: 'holiday', label: 'Holiday', sub: '₹0', cls: 'border-sky-500/45 bg-sky-500/15 text-sky-600 dark:text-sky-400' },
              ] as const
            ).map((opt) => {
              const active = status === opt.key;
              return (
                <motion.button
                  key={opt.key}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setStatus(opt.key)}
                  className={`rounded-2xl border py-2.5 px-2 text-center transition-colors ${
                    active
                      ? opt.cls
                      : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <p className="text-xs font-semibold">{opt.label}</p>
                  <p className="text-[10px] opacity-80 tabular">{opt.sub}</p>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Daily Roji override for this day */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2.5">
          <div>
            <p className="text-xs font-medium text-[var(--text-primary)]">Is din ki Roji</p>
            <p className="text-[10px] text-[var(--text-tertiary)]">Default: {formatINR(profile.dailyWage)}</p>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-[var(--text-tertiary)]">₹</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={wageAtTime > 0 ? String(wageAtTime) : ''}
              onChange={(e) =>
                setWageAtTime(Number(e.target.value.replace(/[^0-9]/g, '').replace(/^0+(\d)/, '$1')) || 0)
              }
              className="w-24 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] px-2.5 py-1.5 text-right text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] tabular focus:border-amber-500/60 focus:outline-none"
            />
          </div>
        </div>

        {/* OT Section (hidden when Leave/Holiday) */}
        {!nonWorking && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 rounded-2xl p-1 bg-[var(--surface-subtle)] border border-[var(--border-hairline)]">
              {(['multiplier', 'fixed'] as OtMode[]).map((mode) => {
                const active = otMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setOtMode(mode)}
                    className="relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium"
                  >
                    {active && (
                      <motion.span
                        layoutId="day-ot-mode"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[var(--surface)] border border-[var(--border-hairline)] shadow-sm"
                      />
                    )}
                    <span className={`relative flex items-center gap-1.5 ${active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                      {mode === 'multiplier' ? (
                        <>
                          <Clock3 strokeWidth={1.5} className="h-3.5 w-3.5" />
                          OT Hours
                        </>
                      ) : (
                        <>
                          <IndianRupee strokeWidth={1.5} className="h-3.5 w-3.5" />
                          Fixed OT ₹
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {otMode === 'multiplier' ? (
              <>
                <div className="flex items-center justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => adjustHours(-0.5)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                  >
                    <Minus strokeWidth={1.6} className="h-4 w-4" />
                  </motion.button>
                  <div className="text-center">
                    <span className="text-2xl font-semibold tracking-display text-[var(--text-primary)] tabular">
                      {otHours.toFixed(otHours % 1 === 0 ? 0 : 1)}h
                    </span>
                    <span className="ml-2 text-xs font-medium text-amber-500 tabular">
                      ({formatOtDays(otHours, profile.shiftHours)})
                    </span>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => adjustHours(0.5)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                  >
                    <Plus strokeWidth={1.6} className="h-4 w-4" />
                  </motion.button>
                </div>

                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {HOUR_PRESETS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setOtHours(h)}
                      className={`flex-1 min-w-[40px] rounded-xl border py-1.5 text-[11px] font-medium tabular transition-colors ${
                        otHours === h
                          ? 'border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {h === 0 ? '0' : `+${h}h`}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {MULTIPLIERS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setOtMultiplier(m.value)}
                      className={`rounded-xl border py-2 text-[11px] font-semibold tabular transition-colors ${
                        otMultiplier === m.value
                          ? 'border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {m.label} · {formatINR(hourlyRate * m.value)}/h
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3">
                <label className="text-[11px] text-[var(--text-tertiary)]">Fixed OT Amount (₹)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={otFixedAmount > 0 ? String(otFixedAmount) : ''}
                  onChange={(e) =>
                    setOtFixedAmount(Number(e.target.value.replace(/[^0-9]/g, '').replace(/^0+(\d)/, '$1')) || 0)
                  }
                  placeholder="e.g. 300"
                  className="mt-1 w-full bg-transparent text-2xl font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] tabular focus:outline-none"
                />
              </div>
            )}
          </div>
        )}

        {/* Note */}
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Site / kaam note (optional)..."
          className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-amber-500/60 focus:outline-none"
        />

        {/* Day Total Preview */}
        <div className="flex items-center justify-between rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3">
          <div>
            <p className="text-[11px] text-[var(--text-secondary)]">Is Din Ki Kamai</p>
            {otPay > 0 && (
              <p className="text-[10px] text-amber-600 dark:text-amber-400 tabular">
                Roji {formatINR(basePay)} + OT {formatINR(otPay)}
                {otMode === 'multiplier' && otHours > 0 ? ` (${otHours}h · ${formatOtDays(otHours, profile.shiftHours)})` : ''}
              </p>
            )}
          </div>
          <span className="text-xl font-semibold tracking-display text-[var(--text-primary)] tabular">
            {formatINR(dayTotal)}
          </span>
        </div>

        {/* Save / Delete */}
        <div className="flex items-center gap-2.5">
          {entry && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                onClear(dateKey);
                onClose();
              }}
              aria-label="Clear entry"
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10 text-rose-500"
            >
              <Trash2 strokeWidth={1.5} className="h-4 w-4" />
            </motion.button>
          )}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleSave}
            className="flex-1 h-12 rounded-2xl bg-amber-500 text-sm font-semibold text-zinc-950 shadow-[0_8px_24px_-8px_rgba(245,158,11,0.55)] hover:bg-amber-400 transition-colors"
          >
            Save Entry
          </motion.button>
        </div>
      </div>
    </Drawer>
  );
};

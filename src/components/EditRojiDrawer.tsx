import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { History, ArrowRight } from 'lucide-react';
import { Drawer } from './Drawer';
import { WorkerProfile } from '../types';
import { formatINR, formatShortDate } from '../utils/calc';

interface EditRojiDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: WorkerProfile;
  selectedDate: string;
  onUpdateRoji: (newRate: number, scope: 'today_onward' | 'this_month', note?: string) => void;
}

const STEP_DELTAS = [-50, -20, +20, +50, +100];

export const EditRojiDrawer: React.FC<EditRojiDrawerProps> = ({
  open,
  onClose,
  profile,
  selectedDate,
  onUpdateRoji,
}) => {
  const [rate, setRate] = useState(profile.dailyWage);
  const [scope, setScope] = useState<'today_onward' | 'this_month'>('today_onward');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    setRate(profile.dailyWage);
    setScope('today_onward');
    setNote('');
  }, [open, profile.dailyWage]);

  const diff = rate - profile.dailyWage;
  const hourly = profile.shiftHours > 0 ? rate / profile.shiftHours : 0;
  const monthlyEstimate = rate * 26;

  const handleSave = () => {
    if (rate <= 0) return;
    onUpdateRoji(Math.round(rate), scope, note.trim() || undefined);
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Meri Roji Edit Karein"
      subtitle="Apna daily rate badlein — purana hisaab safe rahega"
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
            <span>New Roji / Day</span>
            <span>Abhi: {formatINR(profile.dailyWage)}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-medium text-[var(--text-tertiary)]">₹</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={rate > 0 ? String(rate) : ''}
              onChange={(e) => setRate(Number(e.target.value.replace(/[^0-9]/g, '').replace(/^0+(\d)/, '$1')) || 0)}
              className="w-full bg-transparent text-4xl font-semibold tracking-display text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] tabular focus:outline-none"
            />
            {diff !== 0 && (
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular ${
                  diff > 0 ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'
                }`}
              >
                {diff > 0 ? '+' : ''}
                {formatINR(diff)}
              </span>
            )}
          </div>
          <div className="mt-3 flex gap-1.5">
            {STEP_DELTAS.map((d) => (
              <motion.button
                key={d}
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={() => setRate((prev) => Math.max(50, prev + d))}
                className="flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] py-1.5 text-[11px] font-medium text-[var(--text-secondary)] tabular"
              >
                {d > 0 ? `+${d}` : d}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3.5">
            <p className="text-[11px] text-[var(--text-tertiary)]">1 Ghanta ({profile.shiftHours}h shift)</p>
            <p className="mt-1 text-lg font-semibold text-[var(--text-primary)] tabular">
              {formatINR(hourly)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3.5">
            <p className="text-[11px] text-[var(--text-tertiary)]">26 Din Estimate</p>
            <p className="mt-1 text-lg font-semibold text-[var(--text-primary)] tabular">
              {formatINR(monthlyEstimate)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => setScope('today_onward')}
            className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition-colors ${
              scope === 'today_onward'
                ? 'border-amber-500/50 bg-amber-500/10'
                : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)]'
            }`}
          >
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Aaj ({formatShortDate(selectedDate)}) se aage
              </p>
              <p className="text-xs text-[var(--text-secondary)]">Purane din purani roji pe rahenge</p>
            </div>
            <span
              className={`h-4 w-4 rounded-full border-2 ${
                scope === 'today_onward' ? 'border-amber-500 bg-amber-500' : 'border-zinc-500'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => setScope('this_month')}
            className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition-colors ${
              scope === 'this_month'
                ? 'border-amber-500/50 bg-amber-500/10'
                : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)]'
            }`}
          >
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">Is pure mahine pe lagao</p>
              <p className="text-xs text-[var(--text-secondary)]">{selectedDate.slice(0, 7)} ke sabhi din update honge</p>
            </div>
            <span
              className={`h-4 w-4 rounded-full border-2 ${
                scope === 'this_month' ? 'border-amber-500 bg-amber-500' : 'border-zinc-500'
              }`}
            />
          </button>
        </div>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note (e.g. Naya kaam, rate hike)"
          className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-amber-500/60 focus:outline-none"
        />

        {profile.wageHistory.length > 0 && (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)]/60 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)] mb-2">
              <History strokeWidth={1.5} className="h-3.5 w-3.5" />
              Roji History
            </div>
            <div className="space-y-1.5">
              {profile.wageHistory
                .slice()
                .reverse()
                .slice(0, 3)
                .map((h, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">
                      {formatShortDate(h.effectiveDate)}
                      {h.note ? ` · ${h.note}` : ''}
                    </span>
                    <span className="font-semibold text-[var(--text-primary)] tabular">
                      {formatINR(h.rate)}/day
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          className="w-full h-12 flex items-center justify-center gap-2 rounded-2xl bg-amber-500 text-sm font-semibold text-zinc-950 shadow-[0_8px_24px_-8px_rgba(245,158,11,0.55)] hover:bg-amber-400 transition-colors"
        >
          <span>Roji Update Karein {formatINR(rate)}</span>
          <ArrowRight strokeWidth={1.8} className="h-4 w-4" />
        </motion.button>
      </div>
    </Drawer>
  );
};

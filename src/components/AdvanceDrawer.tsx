import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { IndianRupee } from 'lucide-react';
import { Drawer } from './Drawer';
import { formatINR } from '../utils/calc';

interface AdvanceDrawerProps {
  open: boolean;
  onClose: () => void;
  defaultDate: string;
  onAddAdvance: (amount: number, date: string, note?: string) => void;
}

const PRESETS = [500, 1000, 1500, 2000, 3000];

export const AdvanceDrawer: React.FC<AdvanceDrawerProps> = ({
  open,
  onClose,
  defaultDate,
  onAddAdvance,
}) => {
  const [amount, setAmount] = useState(1000);
  const [date, setDate] = useState(defaultDate);
  const [note, setNote] = useState('Kharchi advance');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;
    onAddAdvance(Math.round(amount), date || defaultDate, note.trim() || undefined);
    setAmount(1000);
    setNote('Kharchi advance');
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Advance / Kharchi Add Karein"
      subtitle="Seth se jo paisa pehle liya hai wo note karein"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4">
          <label className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
            Amount (₹)
          </label>
          <div className="mt-2 flex items-baseline gap-2">
            <IndianRupee strokeWidth={1.6} className="h-5 w-5 text-[var(--text-tertiary)]" />
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              required
              value={amount > 0 ? String(amount) : ''}
              onChange={(e) => setAmount(Number(e.target.value.replace(/[^0-9]/g, '').replace(/^0+(\d)/, '$1')) || 0)}
              className="w-full bg-transparent text-3xl font-semibold tracking-display text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] tabular focus:outline-none"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setAmount(p)}
                className={`rounded-full border px-3 py-1 text-xs font-medium tabular transition-colors ${
                  amount === p
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    : 'border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--text-secondary)]'
                }`}
              >
                {formatINR(p)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-amber-500/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
              Note
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Reason..."
              className="mt-1.5 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-amber-500/60 focus:outline-none"
            />
          </div>
        </div>

        <motion.button
          type="submit"
          whileTap={{ scale: 0.97 }}
          className="w-full h-12 rounded-2xl bg-amber-500 text-sm font-semibold text-zinc-950 shadow-[0_8px_24px_-8px_rgba(245,158,11,0.55)] hover:bg-amber-400 transition-colors"
        >
          Save Advance {formatINR(amount)}
        </motion.button>
      </form>
    </Drawer>
  );
};

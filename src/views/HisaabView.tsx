import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  FileDown,
  Copy,
  Check,
  Wallet,
  Trash2,
  Calculator,
} from 'lucide-react';
import { AdvanceEntry, DayEntry, WorkerProfile } from '../types';
import {
  formatINR,
  formatMonthLabel,
  formatOtDays,
  formatShortDate,
  getMonthSummary,
  shiftMonth,
} from '../utils/calc';
import { PdfExportDrawer } from '../components/PdfExportDrawer';

interface HisaabViewProps {
  profile: WorkerProfile;
  days: Record<string, DayEntry>;
  advances: AdvanceEntry[];
  monthKey: string;
  onChangeMonth: (next: string) => void;
  onAddAdvance: () => void;
  onDeleteAdvance: (id: string) => void;
  onNotify: (msg: string) => void;
}

export const HisaabView: React.FC<HisaabViewProps> = ({
  profile,
  days,
  advances,
  monthKey,
  onChangeMonth,
  onAddAdvance,
  onDeleteAdvance,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);

  // Quick estimate calculator state (string inputs so Android keyboards never get stuck on "0")
  const [calcDays, setCalcDays] = useState('');
  const [calcOtHours, setCalcOtHours] = useState('');
  const [calcWage, setCalcWage] = useState(profile.dailyWage > 0 ? String(profile.dailyWage) : '');

  const summary = useMemo(
    () => getMonthSummary(monthKey, days, advances, profile),
    [monthKey, days, advances, profile]
  );

  const monthAdvances = useMemo(
    () =>
      advances
        .filter((a) => a.date.startsWith(monthKey))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [advances, monthKey]
  );

  const parsedDays = parseFloat(calcDays) || 0;
  const parsedOtHours = parseFloat(calcOtHours) || 0;
  const parsedWage = parseFloat(calcWage) || 0;
  const calcHourly = profile.shiftHours > 0 ? parsedWage / profile.shiftHours : 0;
  const calcEstimated = Math.round(
    parsedDays * parsedWage + parsedOtHours * calcHourly * profile.defaultOtMultiplier
  );

  const handleCopyWhatsApp = async () => {
    const lines = [
      `*Mera Haajri Hisaab — ${formatMonthLabel(monthKey)}*`,
      profile.name && profile.name !== 'Mera Naam' ? `Naam: ${profile.name}` : '',
      `Daily Roji: ${formatINR(profile.dailyWage)}`,
      `Full Days: ${summary.present}`,
      `Half Days: ${summary.half}`,
      `Leave: ${summary.leave}`,
      `Holiday: ${summary.holiday}`,
      `Total OT: ${summary.otHours} hrs (${formatOtDays(summary.otHours, profile.shiftHours)}) — ${formatINR(summary.otPay)}`,
      `Base Kamai: ${formatINR(summary.basePay)}`,
      `Total Kamai: ${formatINR(summary.grossPay)}`,
      `Advance Liya: -${formatINR(summary.advanceTotal)}`,
      `*Baki Milega (Net): ${formatINR(summary.netPay)}*`,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      onNotify('Hisaab copy ho gaya — WhatsApp pe bhej sakte ho');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Copy failed');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      {/* Month Switcher + Export */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onChangeMonth(shiftMonth(monthKey, -1))}
            className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--text-secondary)]"
          >
            <ChevronLeft strokeWidth={1.6} className="h-4 w-4" />
          </motion.button>
          <span className="min-w-[132px] text-center text-sm font-semibold text-[var(--text-primary)]">
            {formatMonthLabel(monthKey)}
          </span>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onChangeMonth(shiftMonth(monthKey, 1))}
            className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--text-secondary)]"
          >
            <ChevronRight strokeWidth={1.6} className="h-4 w-4" />
          </motion.button>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={handleCopyWhatsApp}
            className="inline-flex h-9 items-center gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-amber-500/40"
          >
            {copied ? (
              <Check strokeWidth={1.8} className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy strokeWidth={1.5} className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'WhatsApp'}</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setPdfOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-2xl bg-amber-500 px-3.5 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
          >
            <FileDown strokeWidth={1.8} className="h-3.5 w-3.5" />
            PDF
          </motion.button>
        </div>
      </div>

      {/* Clear Receipt-Style Breakdown Card */}
      <div className="bento-card rounded-[26px] p-5 space-y-3.5 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-amber-500/15 blur-3xl" />

        <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
          Mahine Ka Pura Hisaab
        </p>

        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[var(--text-secondary)]">
              Kaam kiye din ({summary.present} Full + {summary.half} Half)
            </span>
            <span className="font-semibold text-[var(--text-primary)] tabular">
              {formatINR(summary.basePay)}
            </span>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)]/70 p-3 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Overtime (OT)</span>
            <div className="flex items-center gap-3 tabular">
              <div className="text-center">
                <p className="text-[9px] uppercase tracking-wider text-[var(--text-tertiary)]">Hours</p>
                <p className="text-xs font-semibold text-[var(--text-primary)]">{summary.otHours}h</p>
              </div>
              <div className="h-6 w-px bg-[var(--border-hairline)]" />
              <div className="text-center">
                <p className="text-[9px] uppercase tracking-wider text-[var(--text-tertiary)]">Days</p>
                <p className="text-xs font-semibold text-[var(--text-primary)]">{summary.otDays}d</p>
              </div>
              <div className="h-6 w-px bg-[var(--border-hairline)]" />
              <span className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                +{formatINR(summary.otPay)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5">
            <span className="text-[var(--text-secondary)]">Total Kamai</span>
            <span className="font-semibold text-[var(--text-primary)] tabular">
              {formatINR(summary.grossPay)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[var(--text-secondary)]">Advance / Kharchi liya</span>
            <span className="font-semibold text-rose-500 tabular">
              −{formatINR(summary.advanceTotal)}
            </span>
          </div>

          <div className="flex items-baseline justify-between border-t border-[var(--border-hairline)] pt-3">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              Baki Milega (Net)
            </span>
            <span className="text-[30px] leading-none font-semibold tracking-display text-[var(--text-primary)] tabular">
              {formatINR(summary.netPay)}
            </span>
          </div>
        </div>
      </div>

      {/* Advance / Kharchi List */}
      <div className="bento-card rounded-[26px] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet strokeWidth={1.5} className="h-4 w-4 text-rose-500" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Advance / Kharchi List
            </h3>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={onAddAdvance}
            className="rounded-full border border-amber-500/35 bg-amber-500/12 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400"
          >
            + Add
          </motion.button>
        </div>

        {monthAdvances.length === 0 ? (
          <p className="text-xs text-[var(--text-tertiary)] py-2">
            Is mahine koi advance/kharchi note nahi hai.
          </p>
        ) : (
          <div className="space-y-2">
            {monthAdvances.map((adv) => (
              <div
                key={adv.id}
                className="flex items-center justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3.5 py-2.5"
              >
                <div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    {adv.note || 'Kharchi'}
                  </p>
                  <p className="text-[10px] text-[var(--text-tertiary)]">
                    {formatShortDate(adv.date)}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-semibold text-rose-500 tabular">
                    −{formatINR(adv.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteAdvance(adv.id)}
                    aria-label="Delete advance"
                    className="text-[var(--text-tertiary)] hover:text-rose-500 transition-colors"
                  >
                    <Trash2 strokeWidth={1.5} className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Future Estimate Calculator */}
      <div className="bento-card rounded-[26px] p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <Calculator strokeWidth={1.5} className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Quick Roji Calculator
          </h3>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Andaza lagayein: itne din aur OT karne par kitna milega
        </p>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
              Din
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={calcDays}
              onChange={(e) => setCalcDays(e.target.value.replace(/[^0-9.]/g, '').replace(/^0+(\d)/, '$1'))}
              className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] tabular focus:border-amber-500/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
              Roji (₹)
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={calcWage}
              onChange={(e) => setCalcWage(e.target.value.replace(/[^0-9.]/g, '').replace(/^0+(\d)/, '$1'))}
              className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] tabular focus:border-amber-500/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
              OT Hrs
            </label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={calcOtHours}
              onChange={(e) => setCalcOtHours(e.target.value.replace(/[^0-9.]/g, '').replace(/^0+(\d)/, '$1'))}
              className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] tabular focus:border-amber-500/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Estimate (OT {profile.defaultOtMultiplier}×)
          </span>
          <span className="text-lg font-semibold tracking-display text-amber-600 dark:text-amber-400 tabular">
            {formatINR(calcEstimated)}
          </span>
        </div>
      </div>

      <PdfExportDrawer
        open={pdfOpen}
        onClose={() => setPdfOpen(false)}
        monthKey={monthKey}
        days={days}
        advances={advances}
        profile={profile}
        onNotify={onNotify}
      />
    </motion.div>
  );
};

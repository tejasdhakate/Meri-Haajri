import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FileDown, Loader2, CalendarRange, Share2 } from 'lucide-react';
import { Drawer } from './Drawer';
import { AdvanceEntry, DayEntry, WorkerProfile } from '../types';
import { formatINR, formatOtDays, toDateKey } from '../utils/calc';
import {
  computePeriodRange,
  generateAndDownloadPdf,
  getPeriodStats,
  PeriodPreset,
} from '../utils/pdf';

interface PdfExportDrawerProps {
  open: boolean;
  onClose: () => void;
  monthKey: string;
  days: Record<string, DayEntry>;
  advances: AdvanceEntry[];
  profile: WorkerProfile;
  onNotify: (msg: string) => void;
}

const PRESETS: { key: PeriodPreset; label: string }[] = [
  { key: '1m', label: '1 Month' },
  { key: '3m', label: '3 Months' },
  { key: '6m', label: '6 Months' },
  { key: '12m', label: '12 Months' },
  { key: 'all', label: 'All Year' },
  { key: 'custom', label: 'Custom Range' },
];

export const PdfExportDrawer: React.FC<PdfExportDrawerProps> = ({
  open,
  onClose,
  monthKey,
  days,
  advances,
  profile,
  onNotify,
}) => {
  const todayStr = toDateKey(new Date());
  const defaultStart = `${monthKey}-01`;

  const [preset, setPreset] = useState<PeriodPreset>('1m');
  const [customStart, setCustomStart] = useState(defaultStart);
  const [customEnd, setCustomEnd] = useState(todayStr);
  const [exporting, setExporting] = useState(false);

  const range = useMemo(
    () =>
      computePeriodRange(
        preset,
        monthKey,
        customStart,
        customEnd,
        Object.keys(days),
        advances.map((a) => a.date)
      ),
    [preset, monthKey, customStart, customEnd, days, advances]
  );

  const stats = useMemo(
    () => getPeriodStats(range, days, advances, profile),
    [range, days, advances, profile]
  );

  const handleDownload = async (mode: 'download' | 'share' = 'download') => {
    try {
      setExporting(true);
      const resultPath = await generateAndDownloadPdf(range, days, advances, profile, mode);
      onNotify(mode === 'download' ? `Downloads me save ho gayi: ${resultPath}` : `Sharing: ${resultPath}`);
      onClose();
    } catch {
      onNotify(mode === 'download' ? 'PDF save nahi hua — storage check karein' : 'PDF share failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Download PDF Report"
      subtitle="Period filter chunein aur apna statement save/share karein"
    >
      <div className="space-y-4">
        {/* Period Filter Pills */}
        <div>
          <label className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
            Period Filter
          </label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {PRESETS.map((p) => {
              const active = preset === p.key;
              return (
                <motion.button
                  key={p.key}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPreset(p.key)}
                  className={`rounded-2xl border py-2.5 px-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {p.label}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Custom Date Range Pickers */}
        {preset === 'custom' && (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3.5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
              <CalendarRange strokeWidth={1.5} className="h-3.5 w-3.5 text-amber-500" />
              Custom Date Range
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                  From
                </label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] focus:border-amber-500/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                  To
                </label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] focus:border-amber-500/60 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Live Preview Summary */}
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--text-tertiary)]">
            <span className="truncate">{range.label}</span>
            <span className="shrink-0 ml-2 tabular">{stats.matchedDays.length} days</span>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="rounded-xl bg-[var(--surface)] border border-[var(--border-hairline)] p-2">
              <p className="text-[10px] text-[var(--text-tertiary)]">Kaam Din</p>
              <p className="text-sm font-semibold text-[var(--text-primary)] tabular">
                {stats.effectiveDays}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--surface)] border border-[var(--border-hairline)] p-2">
              <p className="text-[10px] text-[var(--text-tertiary)]">OT (H | D)</p>
              <div className="mt-0.5 flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 tabular">
                <span>{stats.otHours}h</span>
                <span className="h-3 w-px bg-[var(--border-hairline)]" />
                <span>{formatOtDays(stats.otHours, profile.shiftHours)}</span>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface)] border border-[var(--border-hairline)] p-2">
              <p className="text-[10px] text-[var(--text-tertiary)]">Advance</p>
              <p className="text-sm font-semibold text-rose-500 tabular">
                {formatINR(stats.advanceTotal)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Net Payable</span>
            <span className="text-lg font-semibold tracking-display text-[var(--text-primary)] tabular">
              {formatINR(stats.netPay)}
            </span>
          </div>
        </div>

        {/* Download & Optional Share Buttons */}
        <div className="flex items-center gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={exporting}
            onClick={() => handleDownload('download')}
            className="flex-1 h-12 flex items-center justify-center gap-2 rounded-2xl bg-amber-500 text-sm font-semibold text-zinc-950 shadow-[0_8px_24px_-8px_rgba(245,158,11,0.55)] hover:bg-amber-400 disabled:opacity-60 transition-colors"
          >
            {exporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving PDF...</span>
              </>
            ) : (
              <>
                <FileDown strokeWidth={1.8} className="h-4 w-4" />
                <span>Download PDF</span>
              </>
            )}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            disabled={exporting}
            onClick={() => handleDownload('share')}
            aria-label="Share PDF"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:border-amber-500/45 disabled:opacity-60 transition-colors"
          >
            <Share2 strokeWidth={1.6} className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </Drawer>
  );
};

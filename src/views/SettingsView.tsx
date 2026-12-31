import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, RotateCcw, Download, Pencil, Clock3, User, LogOut } from 'lucide-react';
import { WorkerProfile } from '../types';
import { formatINR } from '../utils/calc';

interface SettingsViewProps {
  profile: WorkerProfile;
  onUpdateProfile: (patch: Partial<WorkerProfile>) => void;
  onEditRoji: () => void;
  onExportBackup: () => void;
  onResetDemo: () => void;
  onLogout: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  onUpdateProfile,
  onEditRoji,
  onExportBackup,
  onResetDemo,
  onLogout,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      {/* My Roji Hero */}
      <div className="bento-card rounded-[26px] p-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
            Meri Daily Roji
          </p>
          <p className="mt-1 text-3xl font-semibold tracking-display text-[var(--text-primary)] tabular">
            {formatINR(profile.dailyWage)}
            <span className="text-sm font-normal text-[var(--text-tertiary)]"> / day</span>
          </p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={onEditRoji}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
        >
          <Pencil strokeWidth={1.7} className="h-3.5 w-3.5" />
          Edit Roji
        </motion.button>
      </div>

      {/* Profile Info */}
      <div className="bento-card rounded-[24px] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <User strokeWidth={1.5} className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Meri Profile</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
              Aapka Naam
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => onUpdateProfile({ name: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-amber-500/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
              Kaam / Trade
            </label>
            <input
              type="text"
              value={profile.trade}
              onChange={(e) => onUpdateProfile({ trade: e.target.value })}
              placeholder="e.g. Mistri, Electrician, Helper"
              className="mt-1.5 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-amber-500/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
              <Clock3 strokeWidth={1.5} className="h-3 w-3" />
              Shift Hours
            </label>
            <select
              value={profile.shiftHours}
              onChange={(e) => onUpdateProfile({ shiftHours: Number(e.target.value) })}
              className="mt-1.5 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] tabular focus:border-amber-500/60 focus:outline-none"
            >
              <option value={8}>8 hrs / day</option>
              <option value={9}>9 hrs / day</option>
              <option value={10}>10 hrs / day</option>
              <option value={12}>12 hrs / day</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
              Default OT Rate
            </label>
            <select
              value={profile.defaultOtMultiplier}
              onChange={(e) => onUpdateProfile({ defaultOtMultiplier: Number(e.target.value) })}
              className="mt-1.5 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] tabular focus:border-amber-500/60 focus:outline-none"
            >
              <option value={1}>1× Hourly</option>
              <option value={1.5}>1.5× Hourly</option>
              <option value={2}>2× Hourly</option>
            </select>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="bento-card rounded-[24px] p-5 space-y-3.5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Theme</h3>
        <div className="grid grid-cols-2 gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onUpdateProfile({ theme: 'dark' })}
            className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-xs font-semibold transition-colors ${
              profile.theme === 'dark'
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-400'
                : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Moon strokeWidth={1.6} className="h-4 w-4" />
            Obsidian Dark
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onUpdateProfile({ theme: 'light' })}
            className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-xs font-semibold transition-colors ${
              profile.theme === 'light'
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-700'
                : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Sun strokeWidth={1.6} className="h-4 w-4" />
            Luxury Light
          </motion.button>
        </div>
      </div>

      {/* Data */}
      <div className="bento-card rounded-[24px] p-5 space-y-3">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Data & Backup</h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Saari haajri, OT aur kharchi aapke phone mein safely save rehti hai.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onExportBackup}
            className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-primary)]"
          >
            <Download strokeWidth={1.6} className="h-4 w-4" />
            Backup JSON
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onResetDemo}
            className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/10 text-xs font-semibold text-rose-500"
          >
            <RotateCcw strokeWidth={1.6} className="h-4 w-4" />
            Reset Data
          </motion.button>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onLogout}
          className="mt-1 w-full flex h-11 items-center justify-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:border-amber-500/40"
        >
          <LogOut strokeWidth={1.6} className="h-4 w-4 text-amber-500" />
          Sign Out
        </motion.button>
      </div>
    </motion.div>
  );
};

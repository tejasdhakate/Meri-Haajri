import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import {
  DayEntry,
  DayStatus,
  PersonalAppState,
  TabId,
  WorkerProfile,
} from './types';
import { buildSeedState } from './data/seed';
import { formatINR, formatShortDate, getMonthKey, getStatusLabel, isNonWorkingStatus, toDateKey } from './utils/calc';
import { BottomDock } from './components/BottomDock';
import { DayEntryDrawer } from './components/DayEntryDrawer';
import { EditRojiDrawer } from './components/EditRojiDrawer';
import { AdvanceDrawer } from './components/AdvanceDrawer';
import { signOut } from 'firebase/auth';
import { auth, loadUserStateFromCloud, recordUserLoginMeta, saveUserStateToCloud } from './firebase';
import { SplashScreen } from './components/SplashScreen';
import { AuthScreen, AuthUser } from './components/AuthScreen';
import { SkeletonView } from './components/SkeletonView';
import { Toast, ToastState } from './components/Toast';
import { TodayView } from './views/TodayView';
import { HisaabView } from './views/HisaabView';
import { SettingsView } from './views/SettingsView';

const STORAGE_KEY = 'meri_haajri_personal_v2';
const AUTH_USERS_KEY = 'meri_haajri_auth_users_v1';
const AUTH_SESSION_KEY = 'meri_haajri_auth_session_v1';

function loadSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function loadInitialState(): PersonalAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersonalAppState;
      if (parsed && parsed.profile && parsed.days) return parsed;
    }
  } catch {
    // ignore invalid storage
  }
  return buildSeedState();
}

export default function App() {
  const [state, setState] = useState<PersonalAppState>(() => loadInitialState());
  const [showSplash, setShowSplash] = useState(true);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => loadSession());
  const [cloudReady, setCloudReady] = useState<boolean>(() => Boolean(loadSession()));
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getMonthKey(toDateKey(new Date())));

  // Drawers
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [rojiOpen, setRojiOpen] = useState(false);
  const [advanceOpen, setAdvanceOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  const todayKey = toDateKey(new Date());

  const notify = (message: string, onUndo?: () => void) => {
    setToast({ message, onUndo });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const splashTimer = window.setTimeout(() => setShowSplash(false), 1650);
    const t = window.setTimeout(() => setLoading(false), 1750);
    return () => {
      window.clearTimeout(splashTimer);
      window.clearTimeout(t);
    };
  }, []);

  const handleAuthenticated = async (user: AuthUser) => {
    setCloudReady(false);
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
    if (user.isFirebase) {
      await recordUserLoginMeta('meri_haajri_users', {
        uid: user.id,
        name: user.name,
        identifier: user.identifier,
        role: 'worker',
        isNewSignup: user.isNewSignup,
      });
      const cloud = await loadUserStateFromCloud<PersonalAppState>('meri_haajri_users', user.id);
      if (cloud && cloud.profile && cloud.days) {
        setState(cloud);
      } else if (!state.profile.name.trim()) {
        handleUpdateProfile({ name: user.name });
      }
    } else if (!state.profile.name.trim()) {
      handleUpdateProfile({ name: user.name });
    }
    setCurrentUser(user);
    setCloudReady(true);
    notify(`Welcome, ${user.name}`);
  };

  const handleLogout = async () => {
    if (auth) {
      try { await signOut(auth); } catch {}
    }
    localStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.removeItem(STORAGE_KEY);
    setCloudReady(false);
    setState(buildSeedState());
    setCurrentUser(null);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
    if (currentUser?.isFirebase && cloudReady) {
      const timer = window.setTimeout(() => {
        saveUserStateToCloud('meri_haajri_users', currentUser.id, state);
      }, 1500);
      return () => window.clearTimeout(timer);
    }
  }, [state, currentUser, cloudReady]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.profile.theme === 'dark') {
      root.classList.add('dark');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#09090B');
    } else {
      root.classList.remove('dark');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#F6F6F7');
    }
  }, [state.profile.theme]);

  const handleQuickMarkDate = (dateKey: string, status: DayStatus) => {
    const nonWorking = isNonWorkingStatus(status);
    setState((prev) => {
      const existing = prev.days[dateKey];
      const useProfileFixed = !existing && (prev.profile.defaultOtFixedAmount || 0) > 0;
      return {
        ...prev,
        days: {
          ...prev.days,
          [dateKey]: {
            status,
            wageAtTime: existing?.wageAtTime || prev.profile.dailyWage,
            otHours: nonWorking ? 0 : existing?.otHours || 0,
            otMode: existing?.otMode || (useProfileFixed ? 'fixed' : 'multiplier'),
            otMultiplier: existing?.otMultiplier || prev.profile.defaultOtMultiplier,
            otFixedAmount: nonWorking ? 0 : existing?.otFixedAmount || 0,
            note: existing?.note,
          },
        },
      };
    });
    const label = getStatusLabel(status);
    notify(`${dateKey === todayKey ? 'Aaj' : formatShortDate(dateKey)}: ${label}`);
  };

  const handleSaveDay = (dateKey: string, entry: DayEntry) => {
    setState((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [dateKey]: entry,
      },
    }));
    notify(`Entry saved (${dateKey})`);
  };

  const handleClearDay = (dateKey: string) => {
    const prevEntry = state.days[dateKey];
    setState((prev) => {
      const nextDays = { ...prev.days };
      delete nextDays[dateKey];
      return { ...prev, days: nextDays };
    });
    notify('Entry hataya gaya', () => {
      if (prevEntry) {
        setState((prev) => ({
          ...prev,
          days: { ...prev.days, [dateKey]: prevEntry },
        }));
      }
    });
  };

  const handleUpdateRoji = (
    newRate: number,
    scope: 'today_onward' | 'this_month',
    note?: string
  ) => {
    const monthPrefix = todayKey.slice(0, 7);
    setState((prev) => {
      const nextDays = { ...prev.days };
      Object.keys(nextDays).forEach((dKey) => {
        const shouldUpdate =
          scope === 'this_month' ? dKey.startsWith(monthPrefix) : dKey >= todayKey;
        if (shouldUpdate) {
          nextDays[dKey] = { ...nextDays[dKey], wageAtTime: newRate };
        }
      });

      return {
        ...prev,
        profile: {
          ...prev.profile,
          dailyWage: newRate,
          wageHistory: [
            ...prev.profile.wageHistory,
            {
              effectiveDate: todayKey,
              rate: newRate,
              note: note || (scope === 'this_month' ? 'Is mahine pe lagaya' : 'Revised roji'),
            },
          ],
        },
        days: nextDays,
      };
    });
    notify(`Roji updated: ${formatINR(newRate)}/day`);
  };

  const handleAddAdvance = (amount: number, date: string, note?: string) => {
    setState((prev) => ({
      ...prev,
      advances: [
        ...prev.advances,
        { id: `adv-${Date.now()}`, date, amount, note },
      ],
    }));
    notify(`Advance ${formatINR(amount)} add ho gaya`);
  };

  const handleDeleteAdvance = (id: string) => {
    setState((prev) => ({
      ...prev,
      advances: prev.advances.filter((a) => a.id !== id),
    }));
    notify('Advance delete ho gaya');
  };

  const handleUpdateProfile = (patch: Partial<WorkerProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meri-haajri-backup-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Backup JSON downloaded');
  };

  const handleResetDemo = () => {
    const fresh = buildSeedState();
    fresh.profile.theme = state.profile.theme;
    setState(fresh);
    notify('Data reset ho gaya');
  };

  const pageTitle =
    activeTab === 'today' ? 'Meri Haajri' : activeTab === 'hisaab' ? 'Mera Hisaab' : 'Profile & Roji';

  return (
    <div className="relative min-h-screen bg-[var(--bg)] text-[var(--text-primary)] transition-colors duration-300">
      <div className="noise-overlay" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-amber-500/[0.06] via-transparent to-transparent"
      />

      {loading ? (
        <SkeletonView />
      ) : (
        <div className="relative mx-auto max-w-2xl px-4 sm:px-6 pt-5 pb-28">
          <header className="mb-5 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.75)]" />
                <h1 className="text-[22px] sm:text-2xl font-semibold tracking-display text-[var(--text-primary)]">
                  {pageTitle}
                </h1>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {state.profile.name && state.profile.name !== 'Mera Naam'
                  ? `${state.profile.name} · ${state.profile.trade}`
                  : 'Apni daily haajri, OT aur roji diary'}
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() =>
                handleUpdateProfile({
                  theme: state.profile.theme === 'dark' ? 'light' : 'dark',
                })
              }
              aria-label="Toggle theme"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] shadow-sm transition-colors"
            >
              {state.profile.theme === 'dark' ? (
                <Sun strokeWidth={1.5} className="h-[18px] w-[18px]" />
              ) : (
                <Moon strokeWidth={1.5} className="h-[18px] w-[18px]" />
              )}
            </motion.button>
          </header>

          <AnimatePresence mode="wait">
            {activeTab === 'today' && (
              <TodayView
                key="today"
                profile={state.profile}
                days={state.days}
                advances={state.advances}
                monthKey={selectedMonth}
                onChangeMonth={setSelectedMonth}
                onQuickMarkDate={handleQuickMarkDate}
                onClearDay={handleClearDay}
                onOpenDay={(d) => setEditingDate(d)}
                onEditRoji={() => setRojiOpen(true)}
                onAddAdvance={() => setAdvanceOpen(true)}
              />
            )}
            {activeTab === 'hisaab' && (
              <HisaabView
                key="hisaab"
                profile={state.profile}
                days={state.days}
                advances={state.advances}
                monthKey={selectedMonth}
                onChangeMonth={setSelectedMonth}
                onAddAdvance={() => setAdvanceOpen(true)}
                onDeleteAdvance={handleDeleteAdvance}
                onNotify={(m) => notify(m)}
              />
            )}
            {activeTab === 'settings' && (
              <SettingsView
                key="settings"
                profile={state.profile}
                onUpdateProfile={handleUpdateProfile}
                onEditRoji={() => setRojiOpen(true)}
                onExportBackup={handleExportBackup}
                onResetDemo={handleResetDemo}
                onLogout={handleLogout}
              />
            )}
          </AnimatePresence>
        </div>
      )}

      <BottomDock
        activeTab={activeTab}
        onChange={setActiveTab}
        todayUnmarked={!state.days[todayKey]}
      />

      <DayEntryDrawer
        open={Boolean(editingDate)}
        onClose={() => setEditingDate(null)}
        dateKey={editingDate || todayKey}
        entry={editingDate ? state.days[editingDate] : undefined}
        profile={state.profile}
        onSave={handleSaveDay}
        onClear={handleClearDay}
      />

      <EditRojiDrawer
        open={rojiOpen}
        onClose={() => setRojiOpen(false)}
        profile={state.profile}
        selectedDate={todayKey}
        onUpdateRoji={handleUpdateRoji}
      />

      <AdvanceDrawer
        open={advanceOpen}
        onClose={() => setAdvanceOpen(false)}
        defaultDate={todayKey}
        onAddAdvance={handleAddAdvance}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {/* Auth Gate (shown when signed out after splash) */}
      {!showSplash && !currentUser && (
        <div className="fixed inset-0 z-[90] overflow-y-auto bg-[var(--bg)]">
          <AuthScreen
            appName="Meri Haajri"
            tagline="Apni daily haajri, OT aur roji diary"
            storageKey={AUTH_USERS_KEY}
            onAuthenticated={handleAuthenticated}
          />
        </div>
      )}

      {/* Animated Splash Screen */}
      <AnimatePresence>
        {showSplash && (
          <SplashScreen
            key="splash"
            appName="Meri Haajri"
            tagline="Daily Wage & OT Diary"
          />
        )}
      </AnimatePresence>
    </div>
  );
}

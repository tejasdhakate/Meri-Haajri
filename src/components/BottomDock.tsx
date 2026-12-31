import React from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck2, Calculator, SlidersHorizontal, LucideIcon } from 'lucide-react';
import { TabId } from '../types';

interface BottomDockProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  todayUnmarked?: boolean;
}

const ITEMS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: 'today', label: 'Haajri', icon: CalendarCheck2 },
  { id: 'hisaab', label: 'Hisaab', icon: Calculator },
  { id: 'settings', label: 'Profile', icon: SlidersHorizontal },
];

export const BottomDock: React.FC<BottomDockProps> = ({ activeTab, onChange, todayUnmarked = false }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center px-4 pb-5 pt-2 pointer-events-none safe-pb">
      <nav
        aria-label="Primary Navigation"
        className="dock-surface pointer-events-auto flex items-center gap-1 rounded-full p-1.5"
      >
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              whileTap={{ scale: 0.94 }}
              className="relative flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium tracking-tight transition-colors focus:outline-none"
            >
              {isActive && (
                <motion.span
                  layoutId="dock-active-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.7 }}
                  className="absolute inset-0 rounded-full bg-amber-500/15 dark:bg-amber-400/15 border border-amber-500/25 shadow-[0_0_24px_-6px_rgba(245,158,11,0.45)]"
                />
              )}
              <span className="relative flex items-center gap-2">
                <Icon
                  strokeWidth={isActive ? 1.9 : 1.5}
                  className={`h-[18px] w-[18px] transition-colors ${
                    isActive
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-[var(--text-secondary)]'
                  }`}
                />
                <span
                  className={`transition-colors ${
                    isActive
                      ? 'text-[var(--text-primary)] font-semibold'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {item.label}
                </span>
                {item.id === 'today' && todayUnmarked && (
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.9)]" />
                )}
              </span>
            </motion.button>
          );
        })}
      </nav>
    </div>
  );
};

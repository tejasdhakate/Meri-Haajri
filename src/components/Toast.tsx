import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, RotateCcw } from 'lucide-react';

export interface ToastState {
  message: string;
  onUndo?: () => void;
}

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ y: 20, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 14, opacity: 0, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className="fixed bottom-24 left-0 right-0 z-[80] flex justify-center px-4 pointer-events-none"
        >
          <div className="dock-surface pointer-events-auto flex items-center gap-3 rounded-full px-4 py-2.5 text-xs font-medium text-[var(--text-primary)]">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
              <Check strokeWidth={2.2} className="h-3 w-3" />
            </span>
            <span>{toast.message}</span>
            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  onDismiss();
                }}
                className="ml-1 flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/25 transition-colors"
              >
                <RotateCcw strokeWidth={1.8} className="h-3 w-3" />
                Undo
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

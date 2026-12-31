import React from 'react';
import { motion } from 'framer-motion';

interface SplashScreenProps {
  appName: string;
  tagline: string;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ appName, tagline }) => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#09090B] text-[#FAFAFA] px-6 py-12 overflow-hidden"
    >
      <div className="noise-overlay" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 rounded-full bg-amber-500/15 blur-[95px]"
      />

      {/* Top spacer */}
      <div className="h-6" />

      {/* Center Logo & App Name */}
      <div className="relative flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0.76, opacity: 0, y: 14 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className="relative h-28 w-28 overflow-hidden rounded-[30px] border border-white/10 shadow-[0_24px_60px_-12px_rgba(245,158,11,0.45)]"
        >
          <img src="/logo.png" alt={appName} className="h-full w-full object-cover" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 text-3xl font-semibold tracking-[-0.03em] text-white"
        >
          {appName}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-1.5 text-xs tracking-wide text-zinc-400"
        >
          {tagline}
        </motion.p>

        {/* Subtle loading bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-8 h-1 w-28 overflow-hidden rounded-full bg-white/10"
        >
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
            className="h-full w-1/2 rounded-full bg-amber-400"
          />
        </motion.div>
      </div>

      {/* Bottom Credit */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.38, duration: 0.45 }}
        className="relative flex flex-col items-center gap-1 safe-pb"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-zinc-500">
          Developed by
        </span>
        <span className="text-sm font-semibold tracking-[0.18em] text-amber-400">
          UNEBITS
        </span>
      </motion.div>
    </motion.div>
  );
};

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, User, Phone, Lock, Loader2 } from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { auth, firebaseEnabled } from '../firebase';

export interface AuthUser {
  id: string;
  name: string;
  identifier: string;
  isFirebase?: boolean;
  isNewSignup?: boolean;
}

interface AuthScreenProps {
  appName: string;
  tagline: string;
  storageKey: string;
  onAuthenticated: (user: AuthUser) => void;
}

function toAuthEmail(raw: string): string {
  const clean = raw.trim().toLowerCase();
  if (clean.includes('@')) return clean;
  const digits = clean.replace(/[^a-z0-9]/g, '');
  return `${digits}@merihaajri.app`;
}

function friendlyAuthError(code?: string): string {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Account already exists. Please login.';
    case 'auth/invalid-email':
      return 'Please enter a valid mobile number or email.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Wrong mobile/email or password.';
    case 'auth/network-request-failed':
      return 'No internet connection. Check network and retry.';
    case 'auth/operation-not-allowed':
      return 'Enable Email/Password sign-in in Firebase Console.';
    default:
      return 'Authentication failed. Please try again.';
  }
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  appName,
  tagline,
  storageKey,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const idClean = identifier.trim();
    const passClean = password.trim();

    if (!idClean || !passClean) {
      setError('Please enter mobile/email and password.');
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (mode === 'signup' && passClean.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    // Strict Firebase Auth — never store plaintext passwords locally
    if (!firebaseEnabled || !auth) {
      setError('Firebase configuration is missing. Please contact support.');
      return;
    }

    try {
      setBusy(true);
      const email = toAuthEmail(idClean);
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, email, passClean);
        await updateProfile(cred.user, { displayName: name.trim() });
        onAuthenticated({
          id: cred.user.uid,
          name: name.trim(),
          identifier: idClean,
          isFirebase: true,
          isNewSignup: true,
        });
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, passClean);
        onAuthenticated({
          id: cred.user.uid,
          name: cred.user.displayName || idClean,
          identifier: idClean,
          isFirebase: true,
        });
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(friendlyAuthError(code));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-[var(--bg)] text-[var(--text-primary)] px-5 py-10 overflow-hidden">
      <div className="noise-overlay" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-amber-500/[0.1] via-transparent to-transparent"
      />
      <div className="h-2" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="relative mx-auto w-full max-w-sm"
      >
        <div className="flex flex-col items-center text-center mb-7">
          <div className="h-16 w-16 overflow-hidden rounded-[20px] border border-white/10 shadow-[0_16px_40px_-10px_rgba(245,158,11,0.45)]">
            <img src="/logo.png" alt={appName} className="h-full w-full object-cover" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-display text-[var(--text-primary)]">
            {appName}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{tagline}</p>
        </div>

        <div className="bento-card rounded-[28px] p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-2 rounded-2xl p-1 bg-[var(--surface-subtle)] border border-[var(--border-hairline)]">
            {(['login', 'signup'] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => { setMode(tab); setError(''); }}
                  className="relative rounded-xl py-2 text-xs font-semibold transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[var(--surface)] border border-[var(--border-hairline)] shadow-sm"
                    />
                  )}
                  <span className={`relative ${active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                    {tab === 'login' ? 'Login' : 'Sign Up'}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div className="relative">
                <User strokeWidth={1.5} className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] pl-10 pr-4 py-3 text-sm focus:border-amber-500/60 focus:outline-none" />
              </div>
            )}

            <div className="relative">
              <Phone strokeWidth={1.5} className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
              <input type="text" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Mobile Number or Email" autoComplete="username" className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] pl-10 pr-4 py-3 text-sm focus:border-amber-500/60 focus:outline-none" />
            </div>

            <div className="relative">
              <Lock strokeWidth={1.5} className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
              <input type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars)" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] pl-10 pr-11 py-3 text-sm focus:border-amber-500/60 focus:outline-none" />
              <button type="button" onClick={() => setShowPass((v) => !v)} aria-label="Toggle password visibility" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]">
                {showPass ? <EyeOff strokeWidth={1.5} className="h-4 w-4" /> : <Eye strokeWidth={1.5} className="h-4 w-4" />}
              </button>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-500">{error}</p>
            )}

            <motion.button type="submit" disabled={busy} whileTap={{ scale: 0.97 }} className="mt-1 w-full h-12 flex items-center justify-center gap-2 rounded-2xl bg-amber-500 text-sm font-semibold text-zinc-950 shadow-[0_8px_24px_-8px_rgba(245,158,11,0.55)] hover:bg-amber-400 disabled:opacity-60">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><span>{mode === 'login' ? 'Login' : 'Create Account'}</span><ArrowRight strokeWidth={1.8} className="h-4 w-4" /></>}
            </motion.button>
          </form>
        </div>
      </motion.div>

      <div className="relative text-center mt-8 safe-pb">
        <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-tertiary)]">Developed by </span>
        <span className="text-[11px] font-semibold tracking-[0.16em] text-amber-500">UNEBITS</span>
      </div>
    </div>
  );
};

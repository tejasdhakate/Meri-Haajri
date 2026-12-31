import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseEnabled = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const app = firebaseEnabled
  ? getApps().length > 0
    ? getApps()[0]
    : initializeApp(firebaseConfig)
  : null;

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

export async function saveUserStateToCloud<T extends object>(
  collectionName: string,
  uid: string,
  data: T
): Promise<void> {
  if (!db || !uid) return;
  try {
    await setDoc(
      doc(db, collectionName, uid),
      {
        ...data,
        updatedAt: Date.now(),
      },
      { merge: true }
    );
  } catch {
    // Offline or Firestore rules not yet enabled — keep local state safe
  }
}

export async function recordUserLoginMeta(
  collectionName: string,
  meta: {
    uid: string;
    name: string;
    identifier: string;
    role: 'worker' | 'company';
    companyName?: string;
    isNewSignup?: boolean;
  }
): Promise<void> {
  if (!db || !meta.uid) return;
  try {
    const now = new Date().toISOString();
    const account: Record<string, string> = {
      uid: meta.uid,
      name: meta.name,
      identifier: meta.identifier,
      role: meta.role,
      app: meta.role === 'worker' ? 'Meri Haajri' : 'Haajri Company',
      lastLoginAt: now,
    };
    if (meta.companyName) account.companyName = meta.companyName;
    if (meta.isNewSignup) account.createdAt = now;

    await setDoc(doc(db, collectionName, meta.uid), { account }, { merge: true });
  } catch {
    // Ignore when offline
  }
}

export async function loadUserStateFromCloud<T>(
  collectionName: string,
  uid: string
): Promise<T | null> {
  if (!db || !uid) return null;
  try {
    const snap = await getDoc(doc(db, collectionName, uid));
    if (snap.exists()) {
      return snap.data() as T;
    }
  } catch {
    // Ignore when offline
  }
  return null;
}

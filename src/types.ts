export type DayStatus = 'present' | 'half' | 'leave' | 'holiday' | 'absent';

export type OtMode = 'multiplier' | 'fixed';

export interface WageChange {
  effectiveDate: string; // YYYY-MM-DD
  rate: number;
  note?: string;
}

export interface DayEntry {
  status: DayStatus;
  wageAtTime: number; // Roji snapshot for this day
  otHours: number;
  otMode: OtMode;
  otMultiplier: number;
  otFixedAmount: number;
  note?: string;
}

export interface AdvanceEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  note?: string;
}

export interface WorkerProfile {
  name: string;
  trade: string;
  dailyWage: number; // Meri current roji
  shiftHours: number; // Default 8
  defaultOtMultiplier: number; // Default 1.5
  defaultOtFixedAmount?: number; // Default fixed OT amount in ₹
  theme: 'dark' | 'light';
  wageHistory: WageChange[];
}

export type TabId = 'today' | 'hisaab' | 'settings';

export interface PersonalAppState {
  profile: WorkerProfile;
  days: Record<string, DayEntry>; // YYYY-MM-DD -> DayEntry
  advances: AdvanceEntry[];
}

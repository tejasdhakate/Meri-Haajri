import { DayEntry, WorkerProfile } from '../types';

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  return '₹' + rounded.toLocaleString('en-IN');
}

export function getOtAmount(
  entry: DayEntry | undefined,
  fallbackWage: number,
  shiftHours: number
): number {
  if (!entry) return 0;
  if (entry.otMode === 'fixed') return Math.max(0, entry.otFixedAmount || 0);
  if ((entry.otHours || 0) <= 0) return 0;
  const wage = entry.wageAtTime || fallbackWage;
  const hourly = shiftHours > 0 ? wage / shiftHours : 0;
  return Math.round(hourly * entry.otHours * (entry.otMultiplier || 1));
}

export function getBasePay(entry: DayEntry | undefined, fallbackWage: number): number {
  if (!entry) return 0;
  const wage = entry.wageAtTime || fallbackWage;
  if (entry.status === 'present') return wage;
  if (entry.status === 'half') return Math.round(wage * 0.5);
  return 0;
}

export function getDayTotal(
  entry: DayEntry | undefined,
  fallbackWage: number,
  shiftHours: number
): number {
  if (!entry) return 0;
  return getBasePay(entry, fallbackWage) + getOtAmount(entry, fallbackWage, shiftHours);
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateKey: string, delta: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + delta);
  return toDateKey(dt);
}

export function getMonthKey(dateKey: string): string {
  return dateKey.slice(0, 7);
}

export function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1 + delta, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  return dt.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function formatShortDate(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function formatFullDate(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  return dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function getDaysInMonth(monthKey: string): string[] {
  const [y, m] = monthKey.split('-').map(Number);
  const total = new Date(y, m, 0).getDate();
  const days: string[] = [];
  for (let d = 1; d <= total; d++) {
    days.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }
  return days;
}

export function getMonthLeadingBlanks(monthKey: string): number {
  const [y, m] = monthKey.split('-').map(Number);
  // Monday-first grid (0=Mon .. 6=Sun)
  const jsDay = new Date(y, m - 1, 1).getDay();
  return (jsDay + 6) % 7;
}

export function getMonthSummary(
  monthKey: string,
  days: Record<string, DayEntry>,
  advances: { date: string; amount: number }[],
  profile: WorkerProfile
) {
  let present = 0;
  let half = 0;
  let absent = 0;
  let otHours = 0;
  let basePay = 0;
  let otPay = 0;

  Object.entries(days).forEach(([dateKey, entry]) => {
    if (!dateKey.startsWith(monthKey)) return;
    if (entry.status === 'present') present++;
    else if (entry.status === 'half') half++;
    else if (entry.status === 'absent') absent++;
    basePay += getBasePay(entry, profile.dailyWage);
    otHours += entry.otHours || 0;
    otPay += getOtAmount(entry, profile.dailyWage, profile.shiftHours);
  });

  const advanceTotal = advances
    .filter((a) => a.date.startsWith(monthKey))
    .reduce((sum, a) => sum + a.amount, 0);

  const grossPay = basePay + otPay;
  const netPay = grossPay - advanceTotal;

  return {
    present,
    half,
    absent,
    effectiveDays: present + half * 0.5,
    otHours,
    basePay,
    otPay,
    grossPay,
    advanceTotal,
    netPay,
  };
}

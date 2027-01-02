import { DayEntry, DayStatus, WorkerProfile } from '../types';

export function formatINR(amount: number): string {
  const n = Number(amount);
  const rounded = Number.isFinite(n) ? Math.round(n) : 0;
  return '₹' + rounded.toLocaleString('en-IN');
}

export function isNonWorkingStatus(status: DayStatus | undefined): boolean {
  return status === 'leave' || status === 'holiday' || status === 'absent';
}

export function getOtDays(otHours: number, shiftHours: number): number {
  if (!otHours || otHours <= 0 || !shiftHours || shiftHours <= 0) return 0;
  return Math.round((otHours / shiftHours) * 100) / 100;
}

export function formatOtDays(otHours: number, shiftHours: number): string {
  const d = getOtDays(otHours, shiftHours);
  if (d === 0) return '0d';
  return `${Number(d.toFixed(2))}d`;
}

export function formatOtWithDays(otHours: number, shiftHours: number): string {
  const h = Number((otHours || 0).toFixed(1));
  return `${h}h · ${formatOtDays(otHours, shiftHours)}`;
}

export function getOtAmount(
  entry: DayEntry | undefined,
  fallbackWage: number,
  shiftHours: number
): number {
  if (!entry) return 0;
  if (entry.otMode === 'fixed') return Math.max(0, Number(entry.otFixedAmount) || 0);
  const hrs = Number(entry.otHours) || 0;
  if (hrs <= 0) return 0;
  const wage = Number(entry.wageAtTime) || Number(fallbackWage) || 0;
  const shift = Number(shiftHours) || 8;
  const hourly = shift > 0 ? wage / shift : 0;
  const mult = Number(entry.otMultiplier) || 1;
  return Math.round(hourly * hrs * mult);
}

export function getBasePay(entry: DayEntry | undefined, fallbackWage: number): number {
  if (!entry) return 0;
  const wage = Number(entry.wageAtTime) || Number(fallbackWage) || 0;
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

export function getStatusLabel(status: DayStatus): string {
  switch (status) {
    case 'present':
      return 'Full Day';
    case 'half':
      return 'Half Day';
    case 'holiday':
      return 'Holiday';
    case 'leave':
    case 'absent':
    default:
      return 'Leave';
  }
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
  let leave = 0;
  let holiday = 0;
  let otHours = 0;
  let otDayCount = 0;
  let fixedOtCount = 0;
  let basePay = 0;
  let otPay = 0;
  const shift = Number(profile.shiftHours) || 8;

  Object.entries(days).forEach(([dateKey, entry]) => {
    if (!entry || !dateKey.startsWith(monthKey)) return;
    if (entry.status === 'present') present++;
    else if (entry.status === 'half') half++;
    else if (entry.status === 'holiday') holiday++;
    else if (entry.status === 'leave' || entry.status === 'absent') leave++;
    basePay += getBasePay(entry, profile.dailyWage);
    const hrs = Number(entry.otHours) || 0;
    const amt = getOtAmount(entry, profile.dailyWage, shift);
    otHours += hrs;
    otPay += amt;
    if (hrs > 0) {
      otDayCount += hrs / shift;
    } else if (entry.otMode === 'fixed' && amt > 0) {
      otDayCount += 1;
      fixedOtCount += 1;
    }
  });

  const advanceTotal = advances
    .filter((a) => a && a.date && a.date.startsWith(monthKey))
    .reduce((sum, a) => sum + (Number(a.amount) || 0), 0);

  const grossPay = basePay + otPay;
  const netPay = grossPay - advanceTotal;
  const otDays = Math.round(otDayCount * 100) / 100;

  return {
    present,
    half,
    leave,
    holiday,
    absent: leave, // backwards-compat alias
    effectiveDays: present + half * 0.5,
    otHours: Math.round(otHours * 100) / 100,
    otDays,
    fixedOtCount,
    basePay,
    otPay,
    grossPay,
    advanceTotal,
    netPay,
  };
}

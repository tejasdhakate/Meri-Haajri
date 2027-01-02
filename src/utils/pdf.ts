import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { AdvanceEntry, DayEntry, WorkerProfile } from '../types';
import { formatOtDays, formatShortDate, getBasePay, getDayTotal, getOtAmount } from './calc';

export type PeriodPreset = '1m' | '3m' | '6m' | '12m' | 'all' | 'custom';

export interface PeriodRange {
  startDate: string; // YYYY-MM-DD (empty means no lower bound)
  endDate: string;   // YYYY-MM-DD
  label: string;
  fileSlug: string;
}

export function formatPdfMoney(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded).toLocaleString('en-IN');
  return rounded < 0 ? `-Rs. ${abs}` : `Rs. ${abs}`;
}

export function computePeriodRange(
  preset: PeriodPreset,
  anchorMonthKey: string,
  customStart: string,
  customEnd: string,
  allDayKeys: string[],
  allAdvanceDates: string[]
): PeriodRange {
  const [y, m] = anchorMonthKey.split('-').map(Number);
  const endOfMonth = new Date(y, m, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  const fmt = (dt: Date) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;

  if (preset === 'custom') {
    const start = customStart || fmt(new Date(y, m - 1, 1));
    const end = customEnd || fmt(endOfMonth);
    return {
      startDate: start <= end ? start : end,
      endDate: start <= end ? end : start,
      label: `${formatShortDate(start <= end ? start : end)} - ${formatShortDate(start <= end ? end : start)}`,
      fileSlug: `${start}_to_${end}`,
    };
  }

  if (preset === 'all') {
    const allDates = [...allDayKeys, ...allAdvanceDates].sort();
    const first = allDates[0] || fmt(new Date(y, 0, 1));
    const last = allDates[allDates.length - 1] || fmt(endOfMonth);
    return {
      startDate: '',
      endDate: '9999-12-31',
      label: allDates.length > 0 ? `All Records (${formatShortDate(first)} - ${formatShortDate(last)})` : 'All Records',
      fileSlug: 'all-records',
    };
  }

  const monthsBack = preset === '1m' ? 1 : preset === '3m' ? 3 : preset === '6m' ? 6 : 12;
  const startDt = new Date(y, m - monthsBack, 1);
  const startStr = fmt(startDt);
  const endStr = fmt(endOfMonth);

  const labelMap: Record<string, string> = {
    '1m': `1 Month (${formatShortDate(startStr)} - ${formatShortDate(endStr)})`,
    '3m': `3 Months (${formatShortDate(startStr)} - ${formatShortDate(endStr)})`,
    '6m': `6 Months (${formatShortDate(startStr)} - ${formatShortDate(endStr)})`,
    '12m': `12 Months (${formatShortDate(startStr)} - ${formatShortDate(endStr)})`,
  };

  return {
    startDate: startStr,
    endDate: endStr,
    label: labelMap[preset],
    fileSlug: `${preset}-${anchorMonthKey}`,
  };
}

export function getPeriodStats(
  range: PeriodRange,
  days: Record<string, DayEntry>,
  advances: AdvanceEntry[],
  profile: WorkerProfile
) {
  const inRange = (d: string) =>
    (!range.startDate || d >= range.startDate) && (!range.endDate || d <= range.endDate);

  const matchedDays = Object.entries(days)
    .filter(([d]) => inRange(d))
    .sort(([a], [b]) => a.localeCompare(b));

  const matchedAdvances = advances
    .filter((a) => inRange(a.date))
    .sort((a, b) => a.date.localeCompare(b.date));

  let present = 0;
  let half = 0;
  let leave = 0;
  let holiday = 0;
  let otHours = 0;
  let basePay = 0;
  let otPay = 0;

  matchedDays.forEach(([, entry]) => {
    if (entry.status === 'present') present++;
    else if (entry.status === 'half') half++;
    else if (entry.status === 'holiday') holiday++;
    else if (entry.status === 'leave' || entry.status === 'absent') leave++;
    basePay += getBasePay(entry, profile.dailyWage);
    otHours += entry.otHours || 0;
    otPay += getOtAmount(entry, profile.dailyWage, profile.shiftHours);
  });

  const advanceTotal = matchedAdvances.reduce((s, a) => s + a.amount, 0);
  const grossPay = basePay + otPay;
  const netPay = grossPay - advanceTotal;

  return {
    matchedDays,
    matchedAdvances,
    present,
    half,
    leave,
    holiday,
    absent: leave,
    effectiveDays: present + half * 0.5,
    otHours,
    basePay,
    otPay,
    grossPay,
    advanceTotal,
    netPay,
  };
}

export async function generateAndDownloadPdf(
  range: PeriodRange,
  days: Record<string, DayEntry>,
  advances: AdvanceEntry[],
  profile: WorkerProfile,
  mode: 'download' | 'share' = 'download'
): Promise<string> {
  const stats = getPeriodStats(range, days, advances, profile);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header band
  doc.setFillColor(9, 9, 11);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(245, 158, 11);
  doc.rect(0, 34, pageWidth, 1.2, 'F');

  doc.setTextColor(250, 250, 250);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Meri Haajri', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(180, 180, 190);
  doc.text('Attendance, Overtime & Wage Statement', 14, 21.5);
  doc.text(`Period: ${range.label}`, 14, 27.5);

  // Right side profile metadata
  doc.setTextColor(250, 250, 250);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  const displayName = profile.name?.trim() || 'Worker Statement';
  doc.text(displayName, pageWidth - 14, 15, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(200, 200, 210);
  if (profile.trade?.trim()) {
    doc.text(profile.trade.trim(), pageWidth - 14, 20.5, { align: 'right' });
  }
  doc.text(`Daily Roji: ${formatPdfMoney(profile.dailyWage)}  |  Shift: ${profile.shiftHours}h`, pageWidth - 14, 26.5, {
    align: 'right',
  });

  // Summary KPI Row
  const startY = 43;
  const kpiGap = 4;
  const kpiWidth = (pageWidth - 28 - kpiGap * 3) / 4;
  const kpis = [
    { label: 'WORKING DAYS', value: `${stats.effectiveDays}`, sub: `${stats.present}P, ${stats.half}H, ${stats.leave} Leave, ${stats.holiday} Hol` },
    { label: 'OVERTIME (HRS | DAYS)', value: `${stats.otHours}h  |  ${formatOtDays(stats.otHours, profile.shiftHours)}`, sub: formatPdfMoney(stats.otPay) },
    { label: 'GROSS / ADVANCE', value: formatPdfMoney(stats.grossPay), sub: `Adv: -${formatPdfMoney(stats.advanceTotal)}` },
    { label: 'NET PAYABLE', value: formatPdfMoney(stats.netPay), sub: 'Baki Milega', highlight: true },
  ];

  kpis.forEach((k, i) => {
    const x = 14 + i * (kpiWidth + kpiGap);
    if (k.highlight) {
      doc.setFillColor(254, 243, 199);
      doc.setDrawColor(245, 158, 11);
    } else {
      doc.setFillColor(246, 246, 247);
      doc.setDrawColor(228, 228, 231);
    }
    doc.roundedRect(x, startY, kpiWidth, 21, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(113, 113, 122);
    doc.text(k.label, x + 3.5, startY + 6);

    doc.setFontSize(11);
    doc.setTextColor(9, 9, 11);
    doc.text(k.value, x + 3.5, startY + 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(82, 82, 91);
    doc.text(k.sub, x + 3.5, startY + 18);
  });

  // Attendance & OT Table
  let currentY = startY + 29;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(24, 24, 27);
  doc.text(`Attendance & Overtime Log (${stats.matchedDays.length} entries)`, 14, currentY);

  const dayRows =
    stats.matchedDays.length > 0
      ? stats.matchedDays.map(([d, entry]) => {
          const statusLabel =
            entry.status === 'present'
              ? 'Full Day'
              : entry.status === 'half'
              ? 'Half Day'
              : entry.status === 'holiday'
              ? 'Holiday'
              : 'Leave';
          const otAmt = getOtAmount(entry, profile.dailyWage, profile.shiftHours);
          const total = getDayTotal(entry, profile.dailyWage, profile.shiftHours);
          return [
            d,
            statusLabel,
            formatPdfMoney(entry.wageAtTime || profile.dailyWage),
            entry.otHours > 0 ? `${entry.otHours}h (${formatOtDays(entry.otHours, profile.shiftHours)})` : '-',
            otAmt > 0 ? formatPdfMoney(otAmt) : '-',
            formatPdfMoney(total),
            entry.note || '',
          ];
        })
      : [['No attendance entries in this period', '-', '-', '-', '-', '-', '']];

  autoTable(doc, {
    startY: currentY + 3,
    head: [['Date', 'Status', 'Roji', 'OT Hrs', 'OT Pay', 'Total', 'Note']],
    body: dayRows,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 2.6,
      lineColor: [232, 232, 236],
      lineWidth: 0.2,
      textColor: [24, 24, 27],
    },
    headStyles: {
      fillColor: [24, 24, 27],
      textColor: [250, 250, 250],
      fontStyle: 'bold',
      fontSize: 7.5,
    },
    alternateRowStyles: {
      fillColor: [250, 250, 251],
    },
    columnStyles: {
      0: { cellWidth: 23 },
      1: { cellWidth: 20 },
      2: { halign: 'right', cellWidth: 22 },
      3: { halign: 'center', cellWidth: 16 },
      4: { halign: 'right', cellWidth: 22 },
      5: { halign: 'right', fontStyle: 'bold', cellWidth: 24 },
      6: { cellWidth: 'auto' },
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || currentY + 20;

  // Advances table (if any)
  if (stats.matchedAdvances.length > 0) {
    currentY += 10;
    if (currentY > 250) {
      doc.addPage();
      currentY = 18;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(24, 24, 27);
    doc.text(`Advances / Kharchi (${stats.matchedAdvances.length})`, 14, currentY);

    autoTable(doc, {
      startY: currentY + 3,
      head: [['Date', 'Note', 'Amount']],
      body: stats.matchedAdvances.map((a) => [a.date, a.note || 'Kharchi', formatPdfMoney(-a.amount)]),
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 2.6,
        lineColor: [232, 232, 236],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [24, 24, 27],
        textColor: [250, 250, 250],
        fontSize: 7.5,
      },
      columnStyles: {
        0: { cellWidth: 28 },
        1: { cellWidth: 'auto' },
        2: { halign: 'right', textColor: [225, 29, 72], fontStyle: 'bold', cellWidth: 32 },
      },
      margin: { left: 14, right: 14 },
    });
  }

  // Page numbers footer
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(140, 140, 150);
    const footerY = doc.internal.pageSize.getHeight() - 8;
    doc.text(`Generated by Meri Haajri on ${new Date().toLocaleDateString('en-IN')}`, 14, footerY);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - 14, footerY, { align: 'right' });
  }

  const filename = `meri-haajri-${range.fileSlug}.pdf`;

  if (Capacitor.isNativePlatform()) {
    const dataUri = doc.output('datauristring');
    const base64 = dataUri.split(',')[1];

    if (mode === 'share') {
      const saved = await Filesystem.writeFile({
        path: filename,
        data: base64,
        directory: Directory.Cache,
      });
      await Share.share({
        title: 'Meri Haajri PDF Report',
        text: `Meri Haajri — ${range.label} (${formatPdfMoney(stats.netPay)} net)`,
        url: saved.uri,
        dialogTitle: 'Share PDF Statement',
      });
      return filename;
    }

    // Direct save into Android's public Downloads folder via native MediaStore bridge
    // so it immediately appears in File Manager / Downloads / Recent / PDF apps
    const nativeBridge = (
      window as unknown as {
        AndroidPdfDownloader?: { savePdf: (fileName: string, base64Data: string) => string };
      }
    ).AndroidPdfDownloader;

    if (nativeBridge && typeof nativeBridge.savePdf === 'function') {
      const result = nativeBridge.savePdf(filename, base64);
      if (result && result.startsWith('OK:')) {
        return result.slice(3);
      }
      throw new Error(result || 'Download failed');
    }

    // Fallback to Documents/Meri-Haajri/ if native bridge is unavailable
    const folderPath = `Meri-Haajri/${filename}`;
    await Filesystem.writeFile({
      path: folderPath,
      data: base64,
      directory: Directory.Documents,
      recursive: true,
    });
    return `Documents/${folderPath}`;
  }

  doc.save(filename);
  return filename;
}

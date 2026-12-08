import { AppLang } from '../i18n/translations';

export function getLocalTodayIso(baseDate: Date = new Date()): string {
  const y = baseDate.getFullYear();
  const m = String(baseDate.getMonth() + 1).padStart(2, '0');
  const d = String(baseDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoParts(iso: string): { year: number; month: number; day: number } {
  const [yStr, mStr, dStr] = iso.split('-');
  const year = Number(yStr) || new Date().getFullYear();
  const month = Math.max(1, Math.min(12, Number(mStr) || 1));
  const day = Math.max(1, Math.min(31, Number(dStr) || 1));
  return { year, month, day };
}

export function toIsoDate(year: number, month1To12: number, day: number): string {
  return `${year}-${String(month1To12).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function addDaysToIso(iso: string, days: number): string {
  const { year, month, day } = parseIsoParts(iso);
  const dt = new Date(year, month - 1, day + days);
  return getLocalTodayIso(dt);
}

export function diffDaysIso(targetIso: string, fromIso: string): number {
  const t = parseIsoParts(targetIso);
  const f = parseIsoParts(fromIso);
  const tUtc = Date.UTC(t.year, t.month - 1, t.day);
  const fUtc = Date.UTC(f.year, f.month - 1, f.day);
  return Math.round((tUtc - fUtc) / 86400000);
}

const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTHS_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_SHORT_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function getMonthName(month1To12: number, lang: AppLang): string {
  const idx = Math.max(0, Math.min(11, month1To12 - 1));
  return lang === 'en' ? MONTHS_EN[idx] : MONTHS_ID[idx];
}

export function getShortMonthName(month1To12: number, lang: AppLang): string {
  const idx = Math.max(0, Math.min(11, month1To12 - 1));
  return lang === 'en' ? MONTHS_SHORT_EN[idx] : MONTHS_SHORT_ID[idx];
}

export function formatMonthYear(year: number, month1To12: number, lang: AppLang): string {
  return `${getMonthName(month1To12, lang)} ${year}`;
}

export function formatLongDate(iso: string, lang: AppLang): string {
  const { year, month, day } = parseIsoParts(iso);
  const dt = new Date(year, month - 1, day);
  const dayName = lang === 'en' ? DAYS_EN[dt.getDay()] : DAYS_ID[dt.getDay()];
  const monthName = getMonthName(month, lang);
  return lang === 'en' ? `${dayName}, ${monthName} ${day}, ${year}` : `${dayName}, ${day} ${monthName} ${year}`;
}

export function formatDayTitle(iso: string, lang: AppLang): string {
  const { year, month, day } = parseIsoParts(iso);
  const dt = new Date(year, month - 1, day);
  const dayName = lang === 'en' ? DAYS_EN[dt.getDay()] : DAYS_ID[dt.getDay()];
  const monthName = getMonthName(month, lang);
  return lang === 'en' ? `${dayName}, ${monthName} ${day}` : `${dayName}, ${day} ${monthName}`;
}

export function formatShortDateLabel(iso: string, lang: AppLang): string {
  const { year, month, day } = parseIsoParts(iso);
  return `${day} ${getShortMonthName(month, lang)} ${year}`;
}

export function getMonthGrid(
  year: number,
  month1To12: number
): Array<{ day: number; iso: string; isSunday: boolean } | null> {
  const firstDayOfWeek = new Date(year, month1To12 - 1, 1).getDay(); // 0=Sun..6=Sat
  const mondayFirstOffset = (firstDayOfWeek + 6) % 7; // 0=Mon..6=Sun
  const daysInMonth = new Date(year, month1To12, 0).getDate();
  const cells: Array<{ day: number; iso: string; isSunday: boolean } | null> = [];
  for (let i = 0; i < mondayFirstOffset; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dow = new Date(year, month1To12 - 1, day).getDay();
    cells.push({
      day,
      iso: toIsoDate(year, month1To12, day),
      isSunday: dow === 0,
    });
  }
  return cells;
}

export function getRecentMonthMeta(
  countBack: number,
  todayIso: string
): Array<{ monthKey: string; labelId: string; labelEn: string }> {
  const { year, month } = parseIsoParts(todayIso);
  const list: Array<{ monthKey: string; labelId: string; labelEn: string }> = [];
  for (let offset = countBack; offset >= 1; offset -= 1) {
    const dt = new Date(year, month - 1 - offset, 1);
    const y = dt.getFullYear();
    const m = dt.getMonth() + 1;
    list.push({
      monthKey: `${y}-${String(m).padStart(2, '0')}`,
      labelId: getShortMonthName(m, 'id'),
      labelEn: getShortMonthName(m, 'en'),
    });
  }
  return list;
}

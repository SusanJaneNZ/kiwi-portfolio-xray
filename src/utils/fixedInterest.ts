import { FixedInterestHolding } from '../types/portfolio';

export type FixedInterestSortMode = 'maturity' | 'bank';
export type MaturityUrgency = 'matured' | 'soon' | 'normal';

function normalizeDate(dateStr?: string): string {
  return (dateStr || '').trim();
}

function compareMaturity(a: FixedInterestHolding, b: FixedInterestHolding): number {
  const dateA = normalizeDate(a.maturityDate);
  const dateB = normalizeDate(b.maturityDate);

  if (dateA && !dateB) return -1;
  if (!dateA && dateB) return 1;
  if (dateA && dateB) {
    const cmp = dateA.localeCompare(dateB);
    if (cmp !== 0) return cmp;
  }
  return 0;
}

function compareBank(a: FixedInterestHolding, b: FixedInterestHolding): number {
  return (a.institution || '').localeCompare(b.institution || '', undefined, {
    sensitivity: 'base',
  });
}

function compareName(a: FixedInterestHolding, b: FixedInterestHolding): number {
  const nameA = a.name || a.label || '';
  const nameB = b.name || b.label || '';
  return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
}

/**
 * Returns a new array of fixed-interest/cash holdings sorted either by:
 * - 'maturity': closest maturity date first (dated before undated, then bank, then name)
 * - 'bank': institution alphabetically (then closest maturity date within each bank, then name)
 */
export function sortFixedInterestHoldings(
  holdings: FixedInterestHolding[],
  sortBy: FixedInterestSortMode = 'maturity'
): FixedInterestHolding[] {
  return [...holdings].sort((a, b) => {
    if (sortBy === 'bank') {
      return compareBank(a, b) || compareMaturity(a, b) || compareName(a, b);
    }
    return compareMaturity(a, b) || compareBank(a, b) || compareName(a, b);
  });
}

function parseIsoDateUTC(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const ms = Date.UTC(year, month, day);
  return Number.isFinite(ms) ? ms : null;
}

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Classifies a YYYY-MM-DD maturity date relative to today (or a supplied reference date):
 * - 'matured': strictly before today
 * - 'soon': today through 30 days ahead
 * - 'normal': more than 30 days ahead
 */
export function getMaturityUrgency(
  maturityDate?: string,
  todayIso: string = getLocalTodayIso()
): MaturityUrgency | null {
  if (!maturityDate) return null;
  const targetMs = parseIsoDateUTC(maturityDate);
  const todayMs = parseIsoDateUTC(todayIso);
  if (targetMs === null || todayMs === null) return 'normal';

  const diffDays = Math.floor((targetMs - todayMs) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'matured';
  if (diffDays <= 30) return 'soon';
  return 'normal';
}

// Helpers for the month-based filter shared by Dashboard, Protocolos and Saúde.

export const MESES_PT = [
  "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
  "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro",
] as const;

/** Returns YYYY-MM for the current month. */
export function currentMonthValue(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Returns ISO start (YYYY-MM-01) and exclusive next-month start for a given YYYY-MM. */
export function monthRange(ym: string): { start: string; endExclusive: string } {
  const [y, m] = ym.split("-").map(Number);
  const start = `${y}-${String(m).padStart(2, "0")}-01`;
  const nextY = m === 12 ? y + 1 : y;
  const nextM = m === 12 ? 1 : m + 1;
  const endExclusive = `${nextY}-${String(nextM).padStart(2, "0")}-01`;
  return { start, endExclusive };
}

/** True if the date-string (YYYY-MM-DD) falls inside the given YYYY-MM. */
export function isInMonth(dateISO: string | null | undefined, ym: string): boolean {
  if (!dateISO) return false;
  return dateISO.slice(0, 7) === ym;
}

/** Builds a descending list of {value: YYYY-MM, label} from the given ISO date strings, always including the current month. */
export function monthOptionsFromDates(dates: (string | null | undefined)[]): { value: string; label: string }[] {
  const set = new Set<string>([currentMonthValue()]);
  for (const d of dates) {
    if (d && /^\d{4}-\d{2}/.test(d)) set.add(d.slice(0, 7));
  }
  return Array.from(set)
    .sort()
    .reverse()
    .map(v => {
      const [y, m] = v.split("-").map(Number);
      return { value: v, label: `${MESES_PT[m - 1]}/${y}` };
    });
}

/**
 * Builds a descending list of {value: YYYY-MM, label} for EVERY month
 * between the earliest date and the current month (inclusive), so a month
 * without any opening — but with accumulated stock — still appears in the
 * selector (used by the dashboard maps, which show the acumulado).
 */
export function monthOptionsContinuous(dates: (string | null | undefined)[]): { value: string; label: string }[] {
  const current = currentMonthValue();
  const valid = dates.filter((d): d is string => !!d && /^\d{4}-\d{2}/.test(d)).map(d => d.slice(0, 7));
  if (valid.length === 0) return [{ value: current, label: formatMonthLabel(current) }];
  let min = valid[0];
  for (const v of valid) if (v < min) min = v;
  const [cy, cm] = current.split("-").map(Number);
  let [y, m] = min.split("-").map(Number);
  const out: { value: string; label: string }[] = [];
  while (y < cy || (y === cy && m <= cm)) {
    const v = `${y}-${String(m).padStart(2, "0")}`;
    out.push({ value: v, label: formatMonthLabel(v) });
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return out.reverse();
}

export function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return `${MESES_PT[m - 1]}/${y}`;
}
import type { ANJO_PROGRESS_STEPS } from "./config";

export type AnjoProgressDates = Partial<
  Record<(typeof ANJO_PROGRESS_STEPS)[number]["dateField"], string | null>
>;

/** A meeting date is a civil date, independent of server/browser timezone. */
export function isProgressDate(value: string): boolean {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** 年を含む表記（例：2026年10月30日）。形式が正しくなければ null。 */
export function formatProgressDateWithYear(value?: string | null): string | null {
  if (!value || !isProgressDate(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}

export function formatProgressDate(value?: string | null): string | null {
  if (!value || !isProgressDate(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  const weekday = "日月火水木金土"[date.getUTCDay()];
  return `${date.getUTCMonth() + 1}月${date.getUTCDate()}日（${weekday}）`;
}

/** 複数の委員会で分けて審査した場合など、期間で示す日程。 */
export function formatProgressDateRange(
  start?: string | null,
  end?: string | null
): string | null {
  const startLabel = formatProgressDate(start);
  if (!startLabel) return null;
  const endLabel = formatProgressDate(end);
  return endLabel && end !== start ? `${startLabel}〜${endLabel}` : startLabel;
}

/** 日程が2つ以上の年にまたがるか（継続審査の議案など）。 */
export function spansMultipleYears(
  values: readonly (string | null | undefined)[]
): boolean {
  const years = values.flatMap((value) =>
    value && isProgressDate(value) ? [value.slice(0, 4)] : []
  );
  return new Set(years).size > 1;
}

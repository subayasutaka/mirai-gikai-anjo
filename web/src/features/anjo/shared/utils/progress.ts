/** 委員会の段階（4段階のうち3番目）を「省略」と表示するか。 */
export const COMMITTEE_STEP_INDEX = 2;

export function isSkippedProgressStep(
  index: number,
  committeeOmitted?: boolean | null
): boolean {
  return committeeOmitted === true && index === COMMITTEE_STEP_INDEX;
}

/** 複数の委員会で分けて審査した議案の、委員会の段階の説明。 */
export function describeCommitteeSplit(
  committeeCount?: number | null
): { normal: string; hard: string } | null {
  if (!committeeCount || committeeCount < 2) return null;
  return {
    normal: `${committeeCount}つの委員会で分けて調べる`,
    hard: `${committeeCount}委員会に分割して付託・審査`,
  };
}

/**
 * 段階の丸に出すもの。「いまの段階」はその出来事（上程など）が済んだことを表すので、
 * いまの段階までチェックを付ける。
 */
export function getProgressMarker(
  index: number,
  current: number,
  skipped: boolean
): "skipped" | "done" | "number" {
  if (skipped) return "skipped";
  return current >= 0 && index <= current ? "done" : "number";
}

import { getAnjoDocumentKind } from "@mirai-gikai/shared/anjo/document-kind";

export function anjoDecision(name: string, status: string) {
  const kind = getAnjoDocumentKind(name);
  if (kind === "report")
    return {
      label: "報告",
      tone: "neutral",
      explanation: "議会に報告された資料です。",
    } as const;
  if (!["enacted", "rejected"].includes(status))
    return {
      label: "結果未確認",
      tone: "neutral",
      explanation: "決まった結果は、資料を確認して掲載します。",
    } as const;
  const positive = status === "enacted";
  // 諮問は可否を決めるものではなく、議会が市長に意見を答える（答申する）。
  if (kind === "inquiry")
    return {
      label: positive ? "異議ない旨を答申" : "異議ある旨を答申",
      tone: positive ? "positive" : "negative",
      explanation: positive
        ? "議会は、市長からの問いかけに「異議はありません」と答えることに決めました。"
        : "議会は、市長からの問いかけに「異議があります」と答えることに決めました。",
    } as const;
  return {
    label:
      kind === "consent"
        ? positive
          ? "同意"
          : "不同意"
        : kind === "certification"
          ? positive
            ? "認定"
            : "不認定"
          : positive
            ? "可決"
            : "否決",
    tone: positive ? "positive" : "negative",
    explanation:
      kind === "consent"
        ? positive
          ? `議会が委員の${consentAction(name)}に同意しました。`
          : `議会は委員の${consentAction(name)}に同意しませんでした。`
        : kind === "certification"
          ? positive
            ? "議会が決算を認定しました。"
            : "議会は決算を認定しませんでした。"
          : positive
            ? "議会で案が認められました。"
            : "議会で案が認められませんでした。",
  } as const;
}

/** 人事同意案の議案名から「選任」「任命」を判別する。どちらもなければ併記する。 */
export function consentAction(name: string): string {
  if (name.includes("選任")) return "選任";
  if (name.includes("任命")) return "任命";
  return "選任・任命";
}

export function decisionSource(text: string) {
  return text.match(
    /https:\/\/anjo-shigikai\.jp\/know\/result\/wp-content\/uploads\/\d{4}\/\d{2}\/giketsukekka[^\s)]+\.pdf/
  )?.[0];
}

export function decisionDate(
  name: string,
  status: string,
  dates: { introduction_date: string | null; vote_date: string | null }
) {
  return getAnjoDocumentKind(name) === "report"
    ? dates.introduction_date
    : ["enacted", "rejected"].includes(status)
      ? dates.vote_date
      : null;
}

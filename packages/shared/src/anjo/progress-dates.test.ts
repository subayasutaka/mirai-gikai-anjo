import { describe, expect, it } from "vitest";
import {
  formatProgressDate,
  formatProgressDateRange,
  formatProgressDateWithYear,
  isProgressDate,
  spansMultipleYears,
} from "./progress-dates";

describe("milestone civil dates", () => {
  it.each([
    ["2026-08-27", "8月27日（木）"],
    ["2026-09-03", "9月3日（木）"],
    ["2026-09-04", "9月4日（金）"],
    ["2026-09-15", "9月15日（火）"],
    ["2026-09-12", "9月12日（土）"],
    ["2026-09-13", "9月13日（日）"],
    ["2026-09-14", "9月14日（月）"],
    ["2026-09-16", "9月16日（水）"],
    ["2024-02-29", "2月29日（木）"],
    ["2027-01-01", "1月1日（金）"],
  ])("formats %s without padding or a timezone shift", (input, expected) => {
    expect(formatProgressDate(input)).toBe(expected);
  });

  it.each(["2026-02-29", "2026-04-31", "2026-13-01", "2026-00-01", "2026-9-3", "2026-09-03T00:00:00Z", "invalid", ""])(
    "rejects invalid or non-civil date %s", (value) => {
      expect(isProgressDate(value)).toBe(false);
      expect(formatProgressDate(value)).toBeNull();
    }
  );

  it("leaves unknown dates unknown", () => {
    expect(formatProgressDate(null)).toBeNull();
    expect(formatProgressDate(undefined)).toBeNull();
  });
});

describe("formatProgressDateRange", () => {
  it("最終日があれば期間で示す", () => {
    expect(formatProgressDateRange("2026-09-04", "2026-09-09")).toBe(
      "9月4日（金）〜9月9日（水）"
    );
  });

  it.each([
    [null, "2026-09-09"],
    ["2026-09-04", null],
    ["2026-09-04", "2026-09-04"],
    ["2026-09-04", "invalid"],
  ])("開始日だけで示すか、開始日がなければ未確認にする: %s〜%s", (start, end) => {
    expect(formatProgressDateRange(start, end)).toBe(
      formatProgressDate(start)
    );
  });
});


describe("年を含む日付", () => {
  it("年月日で書き、形式が正しくなければ null", () => {
    expect(formatProgressDateWithYear("2026-10-30")).toBe("2026年10月30日");
    expect(formatProgressDateWithYear("2026-02-30")).toBeNull();
    expect(formatProgressDateWithYear(null)).toBeNull();
  });
});

describe("spansMultipleYears", () => {
  it("前の年に出された継続審査の議案だけ true", () => {
    expect(
      spansMultipleYears(["2023-06-08", "2023-06-16", "2026-09-09", "2026-09-15"])
    ).toBe(true);
    expect(spansMultipleYears(["2026-11-30", "2026-12-18", null])).toBe(false);
    expect(spansMultipleYears([null, undefined, "invalid"])).toBe(false);
  });
});

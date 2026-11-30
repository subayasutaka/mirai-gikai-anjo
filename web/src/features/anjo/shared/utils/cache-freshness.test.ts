import { describe, expect, it } from "vitest";
import { isCachedReadStale } from "./cache-freshness";

describe("isCachedReadStale", () => {
  const now = 1_000_000;

  it("決めた秒数以内に読んだ結果は新しいとみなす", () => {
    expect(isCachedReadStale(now - 59_000, now, 60)).toBe(false);
    expect(isCachedReadStale(now - 60_000, now, 60)).toBe(false);
  });

  it("決めた秒数を過ぎた結果は古いとみなす", () => {
    expect(isCachedReadStale(now - 60_001, now, 60)).toBe(true);
  });

  it.each([
    undefined,
    null,
    "1000",
    Number.NaN,
  ])("読み取った時刻がなければ古いとみなす: %s", (readAt) => {
    expect(isCachedReadStale(readAt, now, 60)).toBe(true);
  });
});

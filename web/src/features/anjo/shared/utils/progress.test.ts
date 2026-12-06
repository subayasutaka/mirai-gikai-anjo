import { describe, expect, it } from "vitest";
import {
  COMMITTEE_STEP_INDEX,
  describeCommitteeSplit,
  getProgressMarker,
  isSkippedProgressStep,
} from "./progress";

describe("isSkippedProgressStep", () => {
  it("委員会省略が登録された議案では委員会の段階だけを省略する", () => {
    expect(isSkippedProgressStep(COMMITTEE_STEP_INDEX, true)).toBe(true);
    for (const index of [0, 1, 3]) {
      expect(isSkippedProgressStep(index, true)).toBe(false);
    }
  });

  it.each([
    false,
    null,
    undefined,
  ])("委員会省略が登録されていなければ省略しない: %s", (committeeOmitted) => {
    expect(isSkippedProgressStep(COMMITTEE_STEP_INDEX, committeeOmitted)).toBe(
      false
    );
  });
});

describe("describeCommitteeSplit", () => {
  it("2つ以上の委員会で分けた審査を説明する", () => {
    expect(describeCommitteeSplit(4)).toEqual({
      normal: "4つの委員会で分けて調べる",
      hard: "4委員会に分割して付託・審査",
    });
  });

  it.each([
    null,
    undefined,
    0,
    1,
  ])("1つの委員会だけなら通常の説明にする: %s", (count) => {
    expect(describeCommitteeSplit(count)).toBeNull();
  });
});

describe("getProgressMarker", () => {
  it("いまの段階（上程）を含め、済んだ段階にチェックを付ける", () => {
    expect(getProgressMarker(0, 0, false)).toBe("done");
    expect(getProgressMarker(1, 0, false)).toBe("number");
    expect(getProgressMarker(1, 2, false)).toBe("done");
    expect(getProgressMarker(2, 2, false)).toBe("done");
    expect(getProgressMarker(3, 2, false)).toBe("number");
  });

  it("提出前（段階なし）はどの段階にもチェックを付けない", () => {
    for (const index of [0, 1, 2, 3]) {
      expect(getProgressMarker(index, -1, false)).toBe("number");
    }
  });

  it("省略した段階は省略の印を出す", () => {
    expect(getProgressMarker(2, 3, true)).toBe("skipped");
  });
});

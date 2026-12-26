import { describe, expect, it } from "vitest";
import { browseView, readTopicSearch, topicQuery } from "./topic-navigation";
describe("最初に出す画面", () => {
  it("内容カードがある会期は、選ばれた探し方のまま出す", () => {
    expect(browseView(readTopicSearch({}), 8)).toBe("life");
    expect(browseView(readTopicSearch({ view: "bills" }), 8)).toBe("bills");
  });
  it("内容カードがない会期は、議案一覧を先に出す", () => {
    expect(browseView(readTopicSearch({}), 0)).toBe("bills");
    expect(browseView(readTopicSearch({ view: "life" }), 0)).toBe("bills");
  });
});
describe("一覧へ戻る際の絞り込み", () => {
  it("会期・分野・テーマ・入口をURLに保持する", () => {
    const state = readTopicSearch({
      view: "bills",
      session: "r8-3",
      category: "福祉",
      theme: "物価高対応",
    });
    expect(
      readTopicSearch(
        Object.fromEntries(new URLSearchParams(topicQuery(state)))
      )
    ).toEqual(state);
  });
  it("重複パラメーター・未定義の分野を無視し、任意の遷移先は受け付けない", () => {
    expect(
      readTopicSearch({
        view: "https://evil.example",
        category: ["福祉", "教育"],
        session: ["x"],
      })
    ).toEqual({ view: "life", category: "", session: "", theme: "" });
  });
});

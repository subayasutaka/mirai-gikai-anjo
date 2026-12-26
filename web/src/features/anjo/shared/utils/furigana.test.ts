import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import type { Root } from "hast";
import kuromoji, { type IpadicFeatures, type Tokenizer } from "kuromoji";
import { beforeAll, describe, expect, it } from "vitest";
import {
  readingSegments,
  rehypeReadings,
  rubyNodes,
  splitKanaReading,
} from "./furigana";

let tokenizer: Tokenizer<IpadicFeatures>;
beforeAll(async () => {
  tokenizer = await new Promise((resolve, reject) =>
    kuromoji
      .builder({
        dicPath: join(
          dirname(
            createRequire(import.meta.url).resolve("kuromoji/package.json")
          ),
          "dict"
        ),
      })
      .build((error, result) => (error ? reject(error) : resolve(result)))
  );
});

describe("確認済みの固有名詞・語句の読み", () => {
  it.each([
    ["河合友佳", ["かわい", "ゆか"]],
    ["加藤滋伸", ["かとう", "しげのぶ"]],
    ["鈴木佳樹", ["すずき", "よしき"]],
  ])("人名 %s を確認した読みで表示する", (name, readings) => {
    const result = readingSegments(`委員の${name}氏`, (part) =>
      tokenizer.tokenize(part)
    );
    expect(result).toContainEqual({ text: name, reading: readings.join("") });
  });

  it.each([
    ["宮﨑千春議員", "宮﨑千春", "みやざきちはる"],
    ["守口晶治議員", "守口晶治", "もりぐちしょうじ"],
    ["白谷隆子議員", "白谷隆子", "しらやたかこ"],
    ["白山松美議員", "白山松美", "しらやままつみ"],
    ["杉山朗議員", "杉山朗", "すぎやまほがら"],
    ["三河安城町一丁目", "三河安城町", "みかわあんじょうちょう"],
    ["安祥福祉センター", "安祥", "あんしょう"],
    ["安城南中学校", "南中学校", "みなみちゅうがっこう"],
    ["海外の日本人学校", "日本人学校", "にほんじんがっこう"],
    ["税抜月額", "税抜", "ぜいぬき"],
    ["申請の要否", "要否", "ようひ"],
    ["今回の採決日", "採決日", "さいけつび"],
    ["繰越明許費を設定", "繰越明許費", "くりこしめいきょひ"],
    ["支出済額は0円", "支出済額", "ししゅつずみがく"],
    ["道路・橋と河川", "道路・橋", "どうろ・はし"],
    ["左の後輪が損傷した", "後輪", "こうりん"],
    ["集合住宅の管理人や家主", "管理人", "かんりにん"],
    ["二級河川の長田川の改修", "長田川", "おさだがわ"],
    ["堀内公園駅の駐輪場", "堀内公園", "ほりうちこうえん"],
    ["愛媛県大洲市など", "大洲市", "おおずし"],
    ["本市の人口", "本市", "ほんし"],
    ["発言順・同一形式で掲載", "同一", "どういつ"],
    ["何人が対象ですか", "何人", "なんにん"],
    ["子、父母・孫・祖父母", "父母", "ふぼ"],
    ["孫と祖父母", "祖父母", "そふぼ"],
    ["督促状の納期限", "納期限", "のうきげん"],
    ["継続費の年割額", "年割", "ねんわり"],
    ["この罰を重くします", "罰", "ばつ"],
    ["条例の罰則", "罰則", "ばっそく"],
    ["来年3月末まで", "3月末", "さんがつまつ"],
    ["3月中に契約", "3月中", "さんがつちゅう"],
    ["1人あたり7万円", "1人", "ひとり"],
    ["企画政策課2人", "2人", "ふたり"],
    ["年6回以上", "年", "ねん"],
    ["催しは年に4つ", "年", "ねん"],
    ["その年に決める", "年", "とし"],
    ["工事の間、使えません", "間", "あいだ"],
    ["衣浦東部広域行政圏協議会", "衣浦", "きぬうら"],
    ["支援の重複を考慮して", "重複", "ちょうふく"],
    ["避難所の運営", "避難所", "ひなんじょ"],
    ["市民会館の次に大きい会場", "大きい", "おお"],
    ["ホールでは開けません", "開けません", "ひら"],
    ["有無が一目で分かる", "一目で", "ひとめ"],
    ["日本では、だれも", "日本では", "にほん"],
    ["いつの話？", "いつの話", "はなし"],
    ["見守りたいとの思いを抱いている", "思いを抱い", "おもいだ"],
    ["このリンクは確認する方だけに", "確認する方", "かくにんかた"],
    ["下水道（雨水）管路調査", "雨水", "うすい"],
    ["雨水貯留浸透施設の補助", "雨水", "うすい"],
    ["雨水を流す管の調査", "雨水", "うすい"],
    ["雨水をためるタンク", "雨水", "あまみず"],
    ["派遣会社に頼る", "会社", "がいしゃ"],
    ["新しい会社の計画", "会社", "かいしゃ"],
    ["3棟の専用の建物", "棟", "とう"],
    ["ペット1匹の火葬", "匹", "ぴき"],
    ["録画（1時間31分44秒〜）", "分", "ぷん"],
    ["録画（1時間35分54秒〜）", "分", "ふん"],
    ["午前9時30分ごろ", "分", "ぷん"],
    ["約3分の1", "分", "ぶん"],
  ])("%s の %s を %s と読む", (text, word, reading) => {
    const result = readingSegments(text, (part) => tokenizer.tokenize(part));
    expect(result.map((part) => part.text).join("")).toBe(text);
    expect(
      result
        .filter((part) => word.includes(part.text) && part.reading)
        .map((part) => part.reading)
        .join("")
    ).toBe(reading.replace("・", ""));
  });

  it("活かせる の 活 を い と読む", () => {
    const result = readingSegments("解決に活かせる", (part) =>
      tokenizer.tokenize(part)
    );
    expect(result).toContainEqual({ text: "活", reading: "い" });
  });

  it.each([
    ["県の支援を受けて行っています", "おこな"],
    ["市が行った交渉", "おこな"],
    ["約束どおりに行っていて", "おこな"],
    ["事業者がきちんと行ったか", "おこな"],
    ["病院にいっしょに行ってほしい", "い"],
  ])("%s の 行 を %s と読む", (text, reading) => {
    const result = readingSegments(text, (part) => tokenizer.tokenize(part));
    expect(result.map((part) => part.text).join("")).toBe(text);
    expect(result).toContainEqual({ text: "行", reading });
  });

  it("11人・21人は「ひとり」と読まない", () => {
    const result = readingSegments("11人と21人", (part) =>
      tokenizer.tokenize(part)
    );
    expect(result.filter((part) => part.text === "人")).toEqual([
      { text: "人", reading: "にん" },
      { text: "人", reading: "にん" },
    ]);
  });

  it("月を省いた日付を日付として読む", () => {
    const text = "9月4日・7日・8日・9日：分野ごと、1日10回";
    const result = readingSegments(text, (part) => tokenizer.tokenize(part));
    expect(result.map((part) => part.text).join("")).toBe(text);
    expect(result).toContainEqual({ text: "7日", reading: "なのか" });
    expect(result).toContainEqual({ text: "8日", reading: "ようか" });
    expect(result).toContainEqual({ text: "9日", reading: "ここのか" });
    expect(result).not.toContainEqual({ text: "1日", reading: "ついたち" });
  });

  it.each([
    ["9月4日から9日までの委員会", { text: "9日", reading: "ここのか" }],
    ["12月9日から14日にかけて", { text: "14日", reading: "じゅうよっか" }],
  ])("%s の終わりの日を日付として読む", (text, expected) => {
    const result = readingSegments(text, (part) => tokenizer.tokenize(part));
    expect(result.map((part) => part.text).join("")).toBe(text);
    expect(result).toContainEqual(expected);
  });

  it("支給月数の小数を月の名前として読まない", () => {
    for (const text of ["年間4.7月分", "勤勉0.9月分", "3.5月分から3.55月分"]) {
      const result = readingSegments(text, (part) => tokenizer.tokenize(part));
      const readings = result.map((part) => part.reading ?? "").join("");
      expect(result.map((part) => part.text).join("")).toBe(text);
      expect(readings).not.toContain("がつ");
    }
  });
});

describe("automatic local furigana", () => {
  it("reads cadastral maps as こうず in new council text", () => {
    const text = "公図・地番図を確認し、公図管理システムを更新する。";
    const segments = readingSegments(text, (part) => tokenizer.tokenize(part));
    expect(segments.filter((part) => part.text === "公図")).toEqual([
      { text: "公図", reading: "こうず" },
      { text: "公図", reading: "こうず" },
    ]);
    expect(segments.map((part) => part.text).join("")).toBe(text);
  });
  it("reads monthly budget periods without treating 分から as 分かる", () => {
    const text = "10月分から12月分まで";
    const result = readingSegments(text, (part) => tokenizer.tokenize(part));
    expect(result).toContainEqual({
      text: "10月分",
      reading: "じゅうがつぶん",
    });
    expect(result).toContainEqual({
      text: "12月分",
      reading: "じゅうにがつぶん",
    });
    expect(result.map((part) => part.text).join("")).toBe(text);
  });
  it.each([
    ["日", "にち"],
    ["月", "げつ"],
    ["火", "か"],
    ["水", "すい"],
    ["木", "もく"],
    ["金", "きん"],
    ["土", "ど"],
  ])("reads the weekday abbreviation %s as %s", (weekday, reading) => {
    const text = `9月3日（${weekday}）`;
    const segments = readingSegments(text, (value) =>
      tokenizer.tokenize(value)
    );
    expect(segments).toEqual([
      { text: "9月3日", reading: "くがつみっか" },
      { text: "（" },
      { text: weekday, reading },
      { text: "）" },
    ]);
    expect(segments.map((segment) => segment.text).join("")).toBe(text);
  });

  it("preserves ordinary readings of wood and water outside a date", () => {
    expect(
      readingSegments("木と水", (value) => tokenizer.tokenize(value))
    ).toEqual([
      { text: "木", reading: "き" },
      { text: "と" },
      { text: "水", reading: "みず" },
    ]);
  });
  it.each([
    ["詳しく", "クワシク", [{ text: "詳", reading: "くわ" }, { text: "しく" }]],
    ["進ん", "ススン", [{ text: "進", reading: "すす" }, { text: "ん" }]],
    [
      "取り扱い",
      "トリアツカイ",
      [
        { text: "取", reading: "と" },
        { text: "り" },
        { text: "扱", reading: "あつか" },
        { text: "い" },
      ],
    ],
    ["お金", "オカネ", [{ text: "お" }, { text: "金", reading: "かね" }]],
    [
      "引き上げる",
      "ヒキアゲル",
      [
        { text: "引", reading: "ひ" },
        { text: "き" },
        { text: "上", reading: "あ" },
        { text: "げる" },
      ],
    ],
    [
      "市外の方",
      "シガイノカタ",
      [
        { text: "市外", reading: "しがい" },
        { text: "の" },
        { text: "方", reading: "かた" },
      ],
    ],
  ])("leaves source kana outside ruby: %s", (text, reading, expected) => {
    expect(splitKanaReading(text, reading)).toEqual(expected);
  });
  it("automatically separates kana in newly added sentences using the real dictionary", () => {
    const text =
      "詳しく説明する。委員会質疑まで進んでいます。新しい取り扱いを確かめる。";
    const result = readingSegments(text, (part) => tokenizer.tokenize(part));
    expect(result.map((x) => x.text).join("")).toBe(text);
    expect(result).toContainEqual({ text: "説明", reading: "せつめい" });
    expect(result).toContainEqual({ text: "詳", reading: "くわ" });
    expect(result).toContainEqual({ text: "進", reading: "すす" });
    for (const part of result.filter((x) => x.reading))
      expect(part.text).not.toMatch(/[ぁ-んァ-ヶ]/);
  });
  it("preserves text when an unknown reading cannot be aligned", () => {
    expect(splitKanaReading("取り扱い", "フメイ")).toEqual([
      { text: "取り扱い" },
    ]);
  });
  it("preserves source text, spaces, fees, emoji and punctuation while adding readings", () => {
    const text = "安城市総合斎苑 50,000円 → 70,000円。\nAIに質問 😊";
    const result = readingSegments(text, (part) => tokenizer.tokenize(part));
    expect(result.map((part) => part.text).join("")).toBe(text);
    expect(result).toContainEqual({ text: "安城市", reading: "あんじょうし" });
    expect(result).toContainEqual({
      text: "総合斎苑",
      reading: "そうごうさいえん",
    });
    expect(result).toContainEqual({ text: "質問", reading: "しつもん" });
  });
  it("reads calendar dates and source-document terminology in context", () => {
    const result = readingSegments(
      "原資料は2027年4月1日と2026年9月12日を記載",
      (part) => tokenizer.tokenize(part)
    );
    expect(result).toContainEqual({ text: "原資料", reading: "げんしりょう" });
    expect(result).toContainEqual({
      text: "4月1日",
      reading: "しがつついたち",
    });
    expect(result).toContainEqual({
      text: "9月12日",
      reading: "くがつじゅうににち",
    });
  });
  it("uses confirmed local-name and council-term readings", () => {
    const result = readingSegments(
      "すば康貴：上程→議案質疑→委員会質疑→採決",
      (part) => tokenizer.tokenize(part)
    );
    expect(
      result.filter((part) => part.reading).map((part) => part.reading)
    ).toEqual([
      "やすたか",
      "じょうてい",
      "ぎあんしつぎ",
      "いいんかいしつぎ",
      "さいけつ",
    ]);
  });
  it("reads water-intake wells and school-meal kitchens as facility names", () => {
    const result = readingSegments("取水井と中部調理場", (part) =>
      tokenizer.tokenize(part)
    );
    expect(result).toContainEqual({ text: "取水井", reading: "しゅすいせい" });
    expect(result).toContainEqual({
      text: "調理場",
      reading: "ちょうりじょう",
    });
  });
  it("keeps unknown and non-kanji words without inventing readings", () => {
    expect(
      readingSegments("未知語カナ", () => [
        { surface_form: "未知語", reading: "*" },
        { surface_form: "カナ", reading: "カナ" },
      ])
    ).toEqual([{ text: "未知語" }, { text: "カナ" }]);
  });
  it("treats arbitrary content as text and leaves link destinations and code untouched", () => {
    const tree: Root = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "a",
          properties: { href: "https://example.com/議案" },
          children: [{ type: "text", value: "議案" }],
        },
        {
          type: "element",
          tagName: "code",
          properties: {},
          children: [{ type: "text", value: "議案" }],
        },
      ],
    };
    rehypeReadings({ 議案: [{ text: "議案", reading: "ぎあん" }] })()(tree);
    expect(tree.children[0]).toMatchObject({
      properties: { href: "https://example.com/議案" },
      children: [{ tagName: "ruby" }],
    });
    expect(tree.children[1]).toMatchObject({
      children: [{ type: "text", value: "議案" }],
    });
    expect(rubyNodes([{ text: "<script>alert(1)</script>" }])).toEqual([
      { type: "text", value: "<script>alert(1)</script>" },
    ]);
  });
});

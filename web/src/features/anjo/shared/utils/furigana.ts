import type { Element, Root, RootContent } from "hast";

export type ReadingSegment = { text: string; reading?: string };
export type ReadingMap = Record<string, ReadingSegment[]>;
export type JapaneseToken = { surface_form: string; reading?: string };

function hiragana(value: string): string {
  return value.replace(/[ァ-ヶ]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0x60)
  );
}

// Kana in the source anchors the corresponding kana in the dictionary reading.
// This handles prefixes, inflections, and internal kana (e.g. お金、進ん、取り扱い).
export function splitKanaReading(
  text: string,
  reading?: string
): ReadingSegment[] {
  if (!reading || reading === "*" || !/[\p{Script=Han}々〆]/u.test(text))
    return [{ text }];
  const parts =
    text.match(/[\p{Script=Han}々〆]+|[^\p{Script=Han}々〆]+/gu) || [];
  const pattern = parts
    .map((part) =>
      /^[\p{Script=Han}々〆]+$/u.test(part)
        ? "(.+?)"
        : hiragana(part).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    )
    .join("");
  const match = hiragana(reading).match(new RegExp(`^${pattern}$`, "u"));
  // An uncertain alignment must not attach an invented reading to a kanji.
  if (!match) return [{ text }];
  let capture = 1;
  return parts.map((part) =>
    /^[\p{Script=Han}々〆]+$/u.test(part)
      ? { text: part, reading: match[capture++] }
      : { text: part }
  );
}

// Local names and council terms take precedence over the general dictionary.
const OVERRIDES: Record<string, string> = {
  安城: "あんじょう",
  安城市: "あんじょうし",
  康貴: "やすたか",
  総合斎苑: "そうごうさいえん",
  斎苑: "さいえん",
  上程: "じょうてい",
  議案質疑: "ぎあんしつぎ",
  委員会質疑: "いいんかいしつぎ",
  採決: "さいけつ",
  令和: "れいわ",
  原案: "げんあん",
  胎: "たい",
  原資料: "げんしりょう",
  取水井: "しゅすいせい",
  調理場: "ちょうりじょう",
  公図: "こうず",
  市外の方: "しがいのかた",
  // 人名は議会中継の読み上げ・本人確認で確かめた読み。
  河合友佳: "かわいゆか",
  加藤滋伸: "かとうしげのぶ",
  鈴木佳樹: "すずきよしき",
  // 議員名は市議会の議員名簿の読みで確認（2026年12月26日、すば康貴は上の「康貴」）。
  // https://anjo-shigikai.jp/representative/member.html
  松本佳栄: "まつもとかえ",
  野場華世: "のばはなよ",
  竹内稜人: "たけうちりょうと",
  田中直樹: "たなかなおき",
  石川健一: "いしかわけんいち",
  横田雅史: "よこたまさし",
  沓名美由起: "くつなみゆき",
  伊藤康伸: "いとうやすのぶ",
  大見学: "おおみまなぶ",
  宮﨑千春: "みやざきちはる",
  宮崎千春: "みやざきちはる",
  石川いくこ: "いしかわいくこ",
  神谷和明: "かみやかずあき",
  森下祥子: "もりしたさちこ",
  守口晶治: "もりぐちしょうじ",
  宗文代: "そうふみよ",
  法福洋子: "ほうふくようこ",
  白谷隆子: "しらやたかこ",
  沓名喜代治: "くつなきよはる",
  深津修: "ふかつおさむ",
  石川翼: "いしかわつばさ",
  白山松美: "しらやままつみ",
  今原康徳: "いまはらやすのり",
  杉山朗: "すぎやまほがら",
  鈴木浩: "すずきひろし",
  松尾学樹: "まつおまなき",
  大屋明仁: "おおやあきひと",
  神谷清隆: "かみやきよたか",
  // 町名は日本郵便の郵便番号検索の読みで確認（2026年12月26日）。
  東町: "ひがしまち",
  大東町: "だいとうちょう",
  横山町: "よこやまちょう",
  三河安城町: "みかわあんじょうちょう",
  篠目町: "ささめちょう",
  美園町: "みそのちょう",
  安祥: "あんしょう",
  東祥: "とうしょう",
  南中学校: "みなみちゅうがっこう",
  茶臼山高原: "ちゃうすやまこうげん",
  大見工業: "おおみこうぎょう",
  三河: "みかわ",
  退園: "たいえん",
  有収水量: "ゆうしゅうすいりょう",
  健診: "けんしん",
  子宮頸: "しきゅうけい",
  農機: "のうき",
  繰越明許: "くりこしめいきょ",
  円余: "えんよ",
  人余: "にんよ",
  日本人学校: "にほんじんがっこう",
  活か: "いか",
  繰越明許費: "くりこしめいきょひ",
  支出済額: "ししゅつずみがく",
  税抜: "ぜいぬき",
  要否: "ようひ",
  採決日: "さいけつび",
  "道路・橋": "どうろ・はし",
  後輪: "こうりん",
  以上の方: "いじょうのかた",
  未満の方: "みまんのかた",
  // 固有名詞。長田川は愛知県知立建設事務所の管理河川の表、堀内公園は
  // 県の観光サイト、大洲市は愛媛県の市名の読みで確認（2026年12月26日）。
  長田川: "おさだがわ",
  堀内公園: "ほりうちこうえん",
  大洲市: "おおずし",
  衣浦: "きぬうら",
  道の駅: "みちのえき",
  // 一般の辞書だと語が切れて、読み違いになる語。
  管理人: "かんりにん",
  清算人: "せいさんにん",
  選挙人: "せんきょにん",
  複数人: "ふくすうにん",
  何人: "なんにん",
  一人一人: "ひとりひとり",
  何食分: "なんしょくぶん",
  本市: "ほんし",
  父母: "ふぼ",
  祖父母: "そふぼ",
  同一: "どういつ",
  一定数: "いっていすう",
  一体型: "いったいがた",
  年割: "ねんわり",
  定年前: "ていねんまえ",
  宿日直: "しゅくにっちょく",
  上期: "かみき",
  別添: "べってん",
  協働: "きょうどう",
  植栽: "しょくさい",
  外構: "がいこう",
  街区: "がいく",
  館内: "かんない",
  開苑: "かいえん",
  狭あい: "きょうあい",
  湛水: "たんすい",
  受水量: "じゅすいりょう",
  仮置場: "かりおきば",
  貸出場所: "かしだしばしょ",
  民設民営: "みんせつみんえい",
  申込み: "もうしこみ",
  着ぐるみ: "きぐるみ",
  正しく: "ただしく",
  罪種: "ざいしゅ",
  罰: "ばつ",
  罰則: "ばっそく",
  罰金: "ばっきん",
  原議案: "げんぎあん",
  納期限: "のうきげん",
  資金前渡: "しきんぜんと",
  売払代: "うりはらいだい",
  入札差金等: "にゅうさつさきんとう",
  組入資本金: "くみいれしほんきん",
  備消耗品: "びしょうもうひん",
  要保護及準要保護: "ようほごおよびじゅんようほご",
  要件の下で: "ようけんのもとで",
  環境の下で: "かんきょうのもとで",
  "、後に": "、のちに",
  重複: "ちょうふく",
  避難所: "ひなんじょ",
  大きい: "おおきい",
  雨水をため: "あまみずをため",
  開けません: "ひらけません",
  一目で: "ひとめで",
  日本では: "にほんでは",
  いつの話: "いつのはなし",
  思いを抱い: "おもいをいだい",
  確認する方: "かくにんするかた",
  きちんと行った: "きちんとおこなった",
};
// 前後の文字で読みが決まる語。
const CONTEXTUAL_READINGS: readonly (readonly [string, string, string])[] = [
  ["(?<![\\d,.])1人", "1人", "ひとり"],
  ["(?<![\\d,.])2人", "2人", "ふたり"],
  // 「年6回」「年に4つ」は「ねん」。「来年3月」「その年に」は辞書の読みに任せる。
  [
    "(?<![来去今昨翌本同毎各前\\d])年(?=\\d)|(?<![来去今昨翌本同毎各前の\\d])年(?=に\\d)",
    "年",
    "ねん",
  ],
  ["各年(?!度)", "各年", "かくねん"],
  // 「工事の間」「使っている間」は「あいだ」。
  ["(?<=の|いる|ない)間(?=[、にでな])(?!に合)", "間", "あいだ"],
  // 下水道や施設の「雨水」は「うすい」。「雨水をためる」は「あまみず」。
  ["雨水(?!をため)", "雨水", "うすい"],
  // 「運営会社」「派遣会社」は「がいしゃ」。
  ["(?<=運営|派遣|提供)会社", "会社", "がいしゃ"],
  // 数のあとの「棟」は「とう」、「1匹」は「ぴき」。
  ["(?<=\\d)棟", "棟", "とう"],
  ["(?<=(?<!\\d)1)匹", "匹", "ぴき"],
  // 「31分」「30分くらい」は「ぷん」。「15分」「7分」と「3分の1」は辞書の読みに任せる。
  ["(?<=(?:時間?|組|（|画)\\d?[134680])分(?=[\\dごく程〜])", "分", "ぷん"],
  // 「協議を行った」「受けて行っている」は「おこなう」。
  [
    "(?<=[をがはでも]|どおりに|ために|以降に|(?<!連れ|持っ|出)て)行っ(?=[たて])",
    "行っ",
    "おこなっ",
  ],
];
const CONTEXTUAL = new Map(
  CONTEXTUAL_READINGS.map(([, text, reading]) => [text, reading])
);
const contextPattern = CONTEXTUAL_READINGS.map(([p]) => p).join("|");
const overridePattern = new RegExp(
  `(\\d{1,2}月(?:分|末|中(?![旬学央])|\\d{1,2}日(?:（[日月火水木金土]）)?)?|(?<=[・〜])\\d{1,2}日(?:（[日月火水木金土]）)?|${contextPattern}|${Object.keys(
    OVERRIDES
  )
    .sort((a, b) => b.length - a.length)
    .join("|")})`,
  "g"
);

export function readingSegments(
  text: string,
  tokenize: (text: string) => JapaneseToken[]
): ReadingSegment[] {
  return text
    .split(overridePattern)
    .flatMap((part, index) => {
      if (!part) return [];
      // 奇数番目は overridePattern に当たった部分。
      const contextual = index % 2 === 1 ? CONTEXTUAL.get(part) : undefined;
      if (contextual)
        return /\d/.test(part)
          ? [{ text: part, reading: contextual }]
          : splitKanaReading(part, contextual);
      // 「9月4日・7日」の「7日」のように、月を省いた日付も同じ読み方にする。
      const date = part.match(
        /^(?:(\d{1,2})月)?(?:(\d{1,2})日(?:（([日月火水木金土])）)?|(分|末|中))?$/
      );
      if (date) {
        const months = [
          "",
          "いちがつ",
          "にがつ",
          "さんがつ",
          "しがつ",
          "ごがつ",
          "ろくがつ",
          "しちがつ",
          "はちがつ",
          "くがつ",
          "じゅうがつ",
          "じゅういちがつ",
          "じゅうにがつ",
        ];
        const specialDays: Record<number, string> = {
          1: "ついたち",
          2: "ふつか",
          3: "みっか",
          4: "よっか",
          5: "いつか",
          6: "むいか",
          7: "なのか",
          8: "ようか",
          9: "ここのか",
          10: "とおか",
          14: "じゅうよっか",
          20: "はつか",
          24: "にじゅうよっか",
        };
        const digits = [
          "",
          "いち",
          "に",
          "さん",
          "よん",
          "ご",
          "ろく",
          "しち",
          "はち",
          "く",
        ];
        const monthSuffixes: Record<string, string> = {
          分: "ぶん",
          末: "まつ",
          中: "ちゅう",
        };
        const month = date[1] ? months[Number(date[1])] : "";
        const day = Number(date[2]);
        if (
          (month || (!date[1] && date[2])) &&
          (!date[2] || (day >= 1 && day <= 31))
        ) {
          const dayReading = date[2]
            ? specialDays[day] ||
              `${day >= 20 ? digits[Math.floor(day / 10)] : ""}${day >= 10 ? "じゅう" : ""}${digits[day % 10]}にち`
            : "";
          const weekday = date[3];
          const segments: ReadingSegment[] = [
            {
              text: weekday ? part.slice(0, -3) : part,
              reading:
                month + dayReading + (date[4] ? monthSuffixes[date[4]] : ""),
            },
          ];
          if (weekday) {
            const weekdays: Record<string, string> = {
              日: "にち",
              月: "げつ",
              火: "か",
              水: "すい",
              木: "もく",
              金: "きん",
              土: "ど",
            };
            segments.push(
              { text: "（" },
              { text: weekday, reading: weekdays[weekday] },
              { text: "）" }
            );
          }
          return segments;
        }
      }
      if (Object.hasOwn(OVERRIDES, part))
        return splitKanaReading(part, OVERRIDES[part]);
      return tokenize(part).flatMap((token) =>
        splitKanaReading(token.surface_form, token.reading)
      );
    });
}

export function rubyNodes(segments: ReadingSegment[]): RootContent[] {
  return segments.map(
    ({ text, reading }): RootContent =>
      reading
        ? {
            type: "element",
            tagName: "ruby",
            properties: {},
            children: [
              { type: "text", value: text },
              {
                type: "element",
                tagName: "rt",
                properties: { ariaHidden: "true" },
                children: [{ type: "text", value: reading }],
              },
            ],
          }
        : { type: "text", value: text }
  );
}

// Transform only text nodes. Markdown links still use ReactMarkdown's safe URL handling.
export function rehypeReadings(readings: ReadingMap) {
  return () => (tree: Root) => {
    function walk(parent: Root | Element) {
      parent.children = parent.children.flatMap((node): RootContent[] => {
        if (node.type === "text" && Object.hasOwn(readings, node.value))
          return rubyNodes(readings[node.value]);
        if (
          node.type === "element" &&
          !["ruby", "code", "pre"].includes(node.tagName)
        )
          walk(node);
        return [node];
      }) as typeof parent.children;
    }
    walk(tree);
  };
}

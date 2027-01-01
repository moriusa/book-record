import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { albumCodes, sealRules } from "../src/services/albumRules.js";
import { milestones } from "../src/services/studySeals.js";
import { label, type StudyBook } from "../src/services/readingInsights.js";

function book(title: string, author = "", status = "COMPLETED"): StudyBook {
  return {
    id: randomUUID(),
    title,
    author: label(author),
    day: null,
    added: "2024-01-01",
    publisher: "",
    status,
    favorite: false,
    noted: false,
    rating: null,
  };
}
function find(rows: StudyBook[], kind: string, links: { bookId: string; listId: string }[] = []) {
  return milestones(rows, new Set(), [], links)
    .filter((a) => a.code.split(".")[2] === kind)
    .map((a) => a.memory);
}

test("exactly two albums of 54 stars and two shelf awards with independent thresholds", () => {
  assert.equal(albumCodes.length, 110);
  assert.equal(new Set(albumCodes).size, 110);
  assert.deepEqual(sealRules, {
    waiting: [1, 5, 12],
    window: [2, 4, 6],
    neighbors: [1, 3, 6],
    nextMonth: [1, 4, 10],
    pair: [1, 3, 5],
    triangle: [1, 4, 12],
    reunion: [1, 3, 8],
    letters: [1, 3, 6],
    overtake: [1, 3, 6],
    detour: [1, 4, 10],
    spines: [1, 3, 6],
    crossing: [1, 3, 6],
    echo: [1, 3, 7],
    calendar: [7, 21, 31],
    seasons: [1, 2, 3],
    card: [3, 5, 10],
    journey: [1, 3, 6],
    newYear: [1, 2, 3],
  });
});

test("opposites require distinct books, preserve definition order and normalize titles", () => {
  const both = book("朝と夜");
  assert.deepEqual(find([both], "pair"), []);
  const morning = book("朝の庭");
  assert.deepEqual(find([both, morning], "pair"), [
    {
      version: 2,
      userBookIds: [morning.id, both.id],
      keywordPair: ["朝", "夜"],
    },
  ]);
  const left = book("犬、太陽、夏、朝、空、山、春、光");
  const right = book("ねこ、月、冬、夜、海、川、秋、影");
  const all = find([right, left], "pair");
  assert.deepEqual(
    all.map((a) => a.keywordPair),
    [
      ["朝", "夜"],
      ["山", "川"],
      ["夏", "冬"],
    ],
  );
  for (const m of all) assert.deepEqual(m.userBookIds, [left.id, right.id]);
  for (const [a, b] of [
    ["光", "影"],
    ["犬", "ねこ"],
    ["犬", "ネコ"],
    ["太陽", "月"],
  ])
    assert.equal(find([book(a), book(b)], "pair").length, 1);
  assert.deepEqual(find([book("太陽"), book("12月 ３月 月曜日")], "pair"), []);
  assert.equal(
    find([morning, book("夜"), book("夜空"), book("朝日"), book("夜の海")], "pair").length,
    1,
  );
});

test("spines use the first three distinct original titles and ignore non-Han initials", () => {
  const rows = [
    "　「夜の図書館」",
    "夜を歩く",
    "夜を歩く",
    "（【夜明けの猫】）",
    "夜4",
    "夜5",
    "夜6",
  ].map((t) => book(t));
  assert.deepEqual(find(rows, "spines"), [
    {
      version: 2,
      initial: "夜",
      userBookIds: [rows[0].id, rows[1].id, rows[3].id],
    },
  ]);
  assert.deepEqual(
    find(
      ["あ夜", "あ夜2", "あ夜3"].map((t) => book(t)),
      "spines",
    ),
    [],
  );
});

test("crossings require two books and two lists, keeping book/list correspondence", () => {
  const a = book("1", " か\u3099 "),
    b = book("2", "が");
  const listA = randomUUID(),
    listB = randomUUID();
  const aa = { bookId: a.id, listId: listA },
    ab = { bookId: a.id, listId: listB };
  const ba = { bookId: b.id, listId: listA },
    bb = { bookId: b.id, listId: listB };
  assert.deepEqual(find([a, b], "crossing", [aa, ab]), []);
  assert.deepEqual(find([a, b], "crossing", [aa, ba]), []);
  assert.deepEqual(find([a, b], "crossing", [aa, ab, ba, bb]), [
    {
      version: 2,
      userBookIds: [a.id, b.id],
      listIds: [listB, listA],
    },
  ]);
  for (const raw of [null, " ", "–", "著者・サークル名未登録"]) {
    const author = label(raw);
    assert.deepEqual(
      find(
        [
          { ...a, author },
          { ...b, author },
        ],
        "crossing",
        [aa, bb],
      ),
      [],
    );
  }
});

test("undated completions qualify, all three non-completed statuses are excluded", () => {
  const a = book("夜の本", "A"),
    b = book("夜空", "B"),
    c = book("夜明けの朝", "A");
  const links = [a, c].map((b) => ({ bookId: b.id, listId: randomUUID() }));
  for (const kind of ["spines", "pair", "crossing"]) {
    assert.equal(find([a, b, c], kind, links).length, 1);
    for (const status of ["READING", "WANT_TO_READ", "ON_HOLD"])
      assert.deepEqual(find([a, b, { ...c, status }], kind, links), []);
  }
});

test("year rollovers, separate favorite seasons and strict overtake order", () => {
  const rows = ["2023-12-31", "2024-01-01", "2024-03-01", "2025-06-01", "2026-09-01"].map(
    (day, i) => ({
      ...book(String(i), "A"),
      day,
      added: "2023-12-01",
      favorite: true,
    }),
  );
  assert.equal(find(rows, "newYear")[0].newYear, 2024);
  assert.equal(find(rows, "nextMonth")[0].completedMonth, "2024-01");
  assert.equal(find(rows, "seasons").length, 1);
  assert.deepEqual(find(rows, "overtake"), []);
  rows[0].added = "2023-12-02";
  assert.deepEqual(find(rows, "overtake")[0].userBookIds, [rows[1].id, rows[0].id]);
  rows[1].day = rows[0].day;
  assert.deepEqual(find(rows.slice(0, 2), "overtake"), []);
});

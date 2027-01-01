import assert from "node:assert/strict";
import { generateKeyPairSync, randomUUID } from "node:crypto";
import {
  SignedDataVerifier,
  Environment,
} from "@apple/app-store-server-library";
import { appleRoots } from "../src/services/appleRoots.ts";
import {
  bundle,
  entitled,
  purchaseConfig,
  sandboxHealth,
  store,
  subscriptionState,
  verifyStore,
} from "../src/services/appStore.ts";
import { milestones } from "../src/services/studySeals.ts";
import { sealRules } from "../src/services/albumRules.ts";
import { apiMemory } from "../src/services/stampMemory.ts";
import { insights, todayJST, label } from "../src/services/readingInsights.ts";
import { acceptDeletion } from "../src/services/accountDeletion.ts";

const monthly = bundle + ".study.monthly",
  yearly = bundle + ".study.yearly";
const make = (i, attrs = {}) => ({
  id: "00000000-0000-4000-8000-" + String(i).padStart(12, "0"),
  title: "",
  author: "",
  publisher: "",
  noted: false,
  rating: null,
  favorite: false,
  added: "2020-01-01",
  day: null,
  status: "COMPLETED",
  ...attrs,
});
const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const day = (i) =>
  new Date(Date.UTC(2020, 0, i + 1)).toISOString().slice(0, 10);
const nth = (i, d = 1) =>
  new Date(Date.UTC(2000, i, d)).toISOString().slice(0, 10);
const sample = {
  waiting: (i) => [make(i, { day: day(90 + i) })],
  window: (i) => [make(i, { title: [..."月星雨雪花森海猫"][i] })],
  nextMonth: (i) => [make(i,{added:nth(11),day:nth(12)})],
  pair: (i) => list(2, j => make(i*2+j,{title:["朝夜","空海","山川","春秋","夏冬"][i][j]})),
  triangle: (i) =>
    list(3, (j) =>
      make(i * 3 + j, { day: nth(i), author: String(j), publisher: String(j) }),
    ),
  reunion: (i) => [
    make(i, { day: day(0), author: String(i) }),
    make(i + 100, { day: day(180), author: String(i) }),
  ],
  letters: (i) =>
    list(3, (j) => make(3 * i + j, { author: String(i), noted: true })),
  overtake: (i) => list(2,j=>make(i*2+j,{author:String(i),day:day(3+j),added:day(1-j)})),
  detour: (i) => list(3,j=>make(i*3+j,{author:String(i)+(j===1?"-other":""),day:day(3*i+j)})),
  spines: (i) => list(3,j=>make(i*3+j,{title:[..."朝夜空海山川"][i]+j})),
  crossing: (i) => list(2,j=>make(i*2+j,{author:String(i)})),
  neighbors: (i) =>
    list(2, (j) => make(2 * i + j, { added: day(i), day: nth(260 + j) })),
  echo: (i) => list(2, (j) => make(2 * i + j, { day: nth(12 * j, i + 1) })),
  calendar: (i) => [make(i, { day: day(i) })],
  seasons: (i) =>
    list(4, (j) =>
      make(4 * i + j, { day: nth(12 * i + j * 3), favorite: true }),
    ),
  card: (i) => [make(i, { noted: true })],
  journey: (i) => [make(i)],
  newYear: (i) => list(2,j=>make(i*2+j,{day:nth(12*i+11+j)})),
};
const version = kind => ["waiting","window","reunion","letters","echo","calendar","card","journey"].includes(kind) ? 2 : 3;
const qualify = (kind, n) => {
  const rows = list(n, sample[kind])
    .flat()
    .sort(
      (a, b) =>
        (a.day ?? "").localeCompare(b.day ?? "") || a.id.localeCompare(b.id),
    );
  return milestones(
    rows,
    new Set(rows.map((b) => b.id)),
    rows.map((b) => ({ id: b.id, completion: { day: day(0), ids: [b.id] } })),
    rows.map(b=>({bookId:b.id,listId:b.id})),
  ).filter((s) => s.code.split(".")[2] === kind);

};
export async function phaseH(t, request, pool, app) {
  const old = process.env.APP_STORE_ENABLED;
  const cleanup = () => {
    if (old === undefined) delete process.env.APP_STORE_ENABLED;
    else process.env.APP_STORE_ENABLED = old;
  };
  try {
    for (const [kind, thresholds] of Object.entries(sealRules)) {
      await t.test("study threshold / " + kind, () => {
        thresholds.forEach((n, tier) => {
          assert.equal(qualify(kind, n - 1).length, tier);
          const result = qualify(kind, n);
          assert.equal(result.length, tier + 1);
          assert.equal(
            result[tier].code,
            "study.v" + version(kind) + "." + kind + (tier ? ".star" + (tier + 1) : ""),
          );
          const { memory } = result[tier];
          assert.ok(memory.userBookIds.length);
          assert.equal(memory.version, 2);
          const restored = apiMemory(kind,memory);
          assert.deepEqual(restored.ids, memory.userBookIds);
          assert.deepEqual(result.slice(0,tier).map(s=>s.memory),qualify(kind,n-1).map(s=>s.memory));
          if(kind==="journey") assert.equal(restored.listId,memory.listIds[0]);
          if(kind==="calendar") assert.equal(restored.fact,day(n-1));
          if(kind==="echo") assert.deepEqual(restored.fact.split("/"),[nth(12,n),nth(0,n)]);
          if(kind==="seasons") assert.equal(restored.fact,undefined);
        });
      });
    }
    await t.test(
      "calendar boundaries, exclusions, matching paths and undated records",
      () => {
        assert.equal(label(" か\u3099 "), "が");
        for (const name of ["　", "–", "著者・サークル名未登録"])
          assert.equal(label(name), "");
        const a = make(1, {
          day: "2024-02-29",
          author: "a",
          noted: true,
          rating: 4,
        });
        const b = make(2, { day: "2023-02-28", author: "a" }),
          c = make(3, { day: "2023-03-01", author: "b" });
        const records = [
          a,
          b,
          c,
          make(4),
          make(5, { status: "WANT_TO_READ", author: "a" }),
        ];
        const view = insights(records, 2024, 2, "2024-02-29");
        assert.equal(view.previous.books, 1);
        assert.equal(view.current.high, 1);
        assert.equal(view.undated, 1);
        assert.equal(view.weekdays[3], 1);
        assert.equal(view.newAuthors, 0);
        assert.equal(view.nextId, make(5).id);
        assert.equal(
          insights(records, 2024, null, "2024-02-29").previous.books,
          1,
        );
        assert.equal(
          insights(records, 2025, 1, "2024-12-31").previous.books,
          0,
        );
        assert.equal(todayJST(Date.parse("2025-12-31T15:00Z")), "2026-01-01");
        const window = (title) =>
          milestones([make(1, { title })], new Set(), []).filter((s) =>
            s.code.includes("window"),
          );
        assert.equal(window("月曜 1月 ２月 ねこネコ猫").length, 0);
        assert.equal(window("月曜 1月 ２月 ねこネコ猫 星").length, 1);
        const pairs = ["ax", "ay", "bx", "cz"].map(([author, publisher], i) =>
          make(i, { day: day(0), author, publisher }),
        );
        const trio = milestones(pairs, new Set(), []).find((s) =>
          s.code.endsWith(".triangle"),
        );
        assert.deepEqual(trio.memory.userBookIds, [3,2,0].map(i=>make(i).id));
      },
    );
    const now = Date.now(),
      until = (Math.floor(now / 1000) + 3600) * 1000;
    const purchase = {
      productId: monthly,
      bundleId: bundle,
      transactionId: "10000000000000000001",
      originalTransactionId: "10000000000000000000",
      subscriptionGroupIdentifier: "123",
      environment: "Sandbox",
      inAppOwnershipType: "PURCHASED",
      type: "Auto-Renewable Subscription",
      purchaseDate: now - 2000,
      expiresDate: until,
    };
    const renewal = {
      productId: monthly,
      originalTransactionId: purchase.originalTransactionId,
      environment: "Sandbox",
      autoRenewStatus: 1,
    };
    await t.test(
      "seven states, renewal switch, exact expiry, retry, revocation priority",
      () => {
        const state = (status, tx = {}, r = {}) =>
          subscriptionState(
            { ...purchase, ...tx },
            { ...renewal, ...r },
            status,
            now,
          );
        assert.equal(state(1).state, "active");
        assert.equal(state(1, {}, { autoRenewStatus: 0 }).state, "ending");
        assert.equal(state(2).state, "expired");
        assert.equal(state(3).state, "retry");
        assert.equal(
          state(4, {}, { gracePeriodExpiresDate: until + 60000 }).until,
          until / 1000 + 60,
        );
        assert.equal(state(5).state, "revoked");
        assert.equal(state(1, { revocationDate: now }).state, "revoked");
        assert.equal(state(1, { isUpgraded: true }).state, "expired");
        assert.equal(
          state(1, {}, { autoRenewProductId: yearly }).product,
          monthly,
        );
        for (const [time, allowed] of [
          [until - 1, true],
          [until, false],
          [until + 1, false],
        ])
          assert.equal(entitled(state(1), time), allowed);
        assert.throws(() => state(1, { expiresDate: until / 1000 }));
        assert.throws(() => state(90));
        assert.throws(() => state(4));
        assert.equal(entitled({ ...state(1), until }), false);
      },
    );
    await t.test(
      "official verifier rejects unsigned or malformed purchases",
      async () => {
        const verifier = new SignedDataVerifier(
          appleRoots,
          true,
          Environment.SANDBOX,
          bundle,
        );
        await assert.rejects(
          verifier.verifyAndDecodeTransaction("eyJhbGciOiJub25lIn0.e30.YQ"),
        );
      },
    );
    process.env.APP_STORE_ENABLED = "false";
    const key = "test-study-" + randomUUID();
    const call = (path, method = "GET", body, user = key) =>
      request(path, method, body, user);
    const get = () => call("/membership");
    const proof = { signedTransaction: "apple.signed.transaction" };
    const post = () => call("/membership", "POST", proof);
    const seals = () => call("/membership/seals", "POST");
    const makeList = (title, appearance) =>
      call("/reading-lists?view=compact", "POST", { title, appearance });
    const first = await get();
    const owner = first.data.account;
    await t.test(
      "purchase secret validates exact group, PKCS8 and safe error labels",
      () => {
        const { privateKey } = generateKeyPairSync("ec", {
          namedCurve: "prime256v1",
        });
        const pem = privateKey.export({ type: "pkcs8", format: "pem" });
        const config = {
          issuerId: randomUUID(),
          keyId: "ABCD123456",
          privateKey: pem,
          subscriptionGroupId: "22767051",
        };
        for (const key of [
          pem,
          pem.replaceAll("\n", "\\n"),
          pem.replace(/([\w+/=])\n(?=[\w+/=])/g, "$1"),
        ]) {
          assert.equal(
            purchaseConfig(JSON.stringify({ ...config, privateKey: key }))
              .group,
            "22767051",
          );
        }
        for (const [field, value] of Object.entries({
          issuerId: "invalid",
          keyId: "bad",
          privateKey: "not-a-key",
          subscriptionGroupId: "123",
        })) {
          assert.throws(
            () => purchaseConfig(JSON.stringify({ ...config, [field]: value })),
            (e) =>
              e.status === 503 &&
              e.field === field &&
              e.message === "Store verification failed",
          );
        }
        assert.throws(
          () => purchaseConfig("{"),
          (e) => e.field === "json",
        );
      },
    );
    await t.test(
      "Sandbox connection check is private, disabled by default and redacts failures",
      async () => {
        const prev = process.env.APP_STORE_ENVIRONMENT;
        const prevName = process.env.AWS_LAMBDA_FUNCTION_NAME;
        const { handler } = await import("../src/lambda.ts");
        let failure = 0;
        const stub = t.mock.method(store, "gateway", async () => {
          if (failure === -1) throw new Error("secret details");
          return {
            checkConnection: async () => {
              if (failure)
                throw Object.assign(new Error("private details"), {
                  httpStatusCode: failure,
                });
            },
          };
        });
        try {
          process.env.APP_STORE_ENVIRONMENT = "Sandbox";
          process.env.AWS_LAMBDA_FUNCTION_NAME = "book-record-development-api";
          const event = { check: "sandbox-store" };
          assert.deepEqual(await handler(event), { check: "disabled" });
          process.env.APP_STORE_ENABLED = "true";
          const http = await handler(
            {
              version: "2.0",
              rawPath: "/membership",
              rawQueryString: "",
              headers: { host: "localhost" },
              requestContext: { http: { method: "POST", path: "/membership" } },
              body: JSON.stringify(event),
            },
            {},
          );
          assert.equal(http.statusCode, 401);
          assert.equal(stub.mock.callCount(), 0);
          assert.deepEqual(await handler(event), {
            check: "sandboxAuthenticated",
          });
          for (const [code, expected] of [
            [401, "appleAuth"],
            [403, "appleAuth"],
            [429, "appleRate"],
            [503, "appleRequest"],
            [-1, "secretOrSdk"],
          ]) {
            failure = code;
            assert.equal(await sandboxHealth(), expected);
          }
        } finally {
          stub.mock.restore();
          process.env.APP_STORE_ENABLED = "false";
          process.env.AWS_LAMBDA_FUNCTION_NAME = prevName;
          if (prev === undefined) delete process.env.APP_STORE_ENVIRONMENT;
          else process.env.APP_STORE_ENVIRONMENT = prev;
        }
      },
    );
    await t.test(
      "disabled store, no auth, strict JSON and no paid access",
      async () => {
        assert.equal(first.status, 200);
        assert.equal(first.data.available, false);
        assert.equal(first.data.state, "free");
        assert.equal((await get()).data.account, owner);
        assert.equal((await app.request("/membership")).status, 401);
        assert.equal((await post()).status, 503);
        for (const additional of [
          "account",
          "product",
          "state",
          "until",
          "isPremium",
          "userId",
          "environment",
        ])
          assert.equal(
            (
              await call("/membership", "POST", {
                ...proof,
                [additional]: true,
              })
            ).status,
            400,
          );
        assert.equal((await seals()).status, 403);
        assert.equal(
          (await call("/membership/insights?year=2024")).status,
          403,
        );
        assert.equal(
          (await call("/membership/insights?year=2024&month=13")).status,
          400,
        );
      },
    );
    let status = 1,
      submitted = { ...purchase, appAccountToken: owner },
      latest = { ...submitted },
      error = false,
      calls = 0;
    const gateway = {
      group: "123",
      transaction: async (s) =>
        s === "apple.signed.transaction" ? submitted : latest,
      renewal: async () => ({ ...renewal, productId: latest.productId }),
      statuses: async (id) => {
        calls++;
        if (error) throw new Error("simulated network");
        return {
          environment: "Sandbox",
          bundleId: bundle,
          data: [
            {
              subscriptionGroupIdentifier: "123",
              lastTransactions: [
                {
                  originalTransactionId: id,
                  status,
                  signedTransactionInfo: "transaction",
                  signedRenewalInfo: "renewal",
                },
              ],
            },
          ],
        };
      },
    };
    const fake = t.mock.method(store, "gateway", async () => gateway);
    process.env.APP_STORE_ENABLED = "true";
    await t.test(
      "secret failure and 401/429/5xx from Apple never grant access",
      async () => {
        fake.mock.mockImplementationOnce(async () => {
          throw new Error("secret unavailable");
        });
        assert.deepEqual(await get(), {
          status: 503,
          data: { code: "STORE_UNAVAILABLE" },
        });
        const original = gateway.statuses;
        try {
          for (const code of [401, 429, 500, 503]) {
            gateway.statuses = async () => {
              throw Object.assign(new Error("no response details"), {
                httpStatusCode: code,
              });
            };
            assert.deepEqual(await post(), {
              status: 503,
              data: { code: "STORE_UNAVAILABLE" },
            });
          }
          assert.equal((await get()).data.state, "free");
        } finally {
          gateway.statuses = original;
        }
      },
    );
    await t.test(
      "timeout then late Apple response does not attach an old purchase",
      async () => {
        const original = gateway.statuses;
        let release;
        const wait = new Promise((r) => (release = r));
        gateway.statuses = async (id) => {
          await wait;
          return original(id);
        };
        try {
          assert.deepEqual(await post(), {
            status: 503,
            data: { code: "STORE_UNAVAILABLE" },
          });
          release();
          await new Promise((r) => setImmediate(r));
          assert.equal((await get()).data.state, "free");
          assert.equal(
            (
              await pool.query(
                "select 1 from study_subscriptions where user_id=$1",
                [owner],
              )
            ).rowCount,
            0,
          );
        } finally {
          release();
          gateway.statuses = original;
          calls = 0;
        }
      },
    );
    const design = { binding: "stars", color: "jade", motif: "moon" };
    const lists = [];
    await t.test(
      "free concurrent list cap, no Apple lookup, flag cannot override",
      async () => {
        assert.equal((await get()).data.listLimits.lists, 3);
        const a = await Promise.all(list(4, (i) => makeList("list " + i)));
        assert.deepEqual(a.map((x) => x.status).sort(), [201, 201, 201, 403]);
        lists.push(...a.filter((x) => x.status === 201).map((x) => x.data.id));
        assert.equal(a.find((x) => x.status === 403).data.code, "LIST_LIMIT");
        process.env.LIST_DESIGN_ENABLED = "true";
        assert.equal(
          (
            await call("/reading-lists/" + lists[0], "PATCH", {
              appearance: design,
            })
          ).data.code,
          "LIST_DESIGN_REQUIRED",
        );
        assert.equal(calls, 0);
      },
    );
    const addBook = async (i) =>
      (
        await call("/books/manual", "PUT", {
          title: ["夜の窓","夜の猫","夜から朝へ"][i] ?? "Study test " + i,
          author: i < 3 ? "作者" : "",
          status: "WANT_TO_READ",
        })
      ).data.book;
    const ids = [];
    const change = (id, mode = "COMPLETED") =>
      call("/books/" + id + "?include=stamps", "PATCH", {
        status: mode,
        completedAt: mode === "COMPLETED" ? "2024-02-29" : null,
        review: mode === "COMPLETED" ? "reader note" : null,
        rating: null,
      });
    const item = (which, id) =>
      call(
        "/reading-lists/" + lists[which] + "/items/" + id + "?view=compact",
        "PUT",
      );
    await t.test("30 books, concurrent final slot and retry", async () => {
      for (let i = 0; i < 31; i++) ids.push((await addBook(i)).id);
      for (const id of ids.slice(0, 29))
        assert.equal((await item(0, id)).status, 200);
      const res = await Promise.all(ids.slice(29).map((id) => item(0, id)));
      assert.deepEqual(res.map((r) => r.status).sort(), [200, 403]);
      assert.equal(
        res.find((r) => r.status === 403).data.code,
        "LIST_BOOK_LIMIT",
      );
      assert.equal((await item(0, ids[0])).status, 200);
      assert.equal(calls, 0);
    });
    await t.test(
      "Apple ownership, bundle, environment, group, time units and product checks",
      async () => {
        const saved = submitted;
        for (const patch of [
          { appAccountToken: undefined },
          { appAccountToken: randomUUID() },
          { environment: "Production" },
          { environment: "Xcode" },
          { bundleId: "other" },
          { subscriptionGroupIdentifier: "321" },
          { inAppOwnershipType: "FAMILY_SHARED" },
          { productId: "unknown" },
          { expiresDate: until / 1000 },
        ]) {
          submitted = { ...saved, ...patch };
          const r = await post();
          assert.equal(r.status, "appAccountToken" in patch ? 409 : 400);
        }
        submitted = saved;
        latest = { ...saved, appAccountToken: randomUUID() };
        assert.equal((await post()).status, 409);
        latest = saved;
        error = true;
        assert.equal((await post()).status, 503);
        error = false;
        assert.equal((await get()).data.state, "free");
      },
    );
    await t.test(
      "failed subscription insert rolls back, lost response permits replay",
      async () => {
        await pool.query(
          "create function fail_study() returns trigger language plpgsql as $$ begin raise exception 'simulated failure'; end; $$; create trigger fail_study before insert on study_subscriptions for each row execute function fail_study()",
        );
        try {
          assert.equal((await post()).status, 500);
          assert.equal((await get()).data.state, "free");
        } finally {
          await pool.query(
            "drop trigger fail_study on study_subscriptions; drop function fail_study()",
          );
        }
        await post();
        assert.equal((await post()).data.state, "active");
        assert.equal(
          (
            await pool.query(
              "select 1 from study_subscriptions where user_id=$1",
              [owner],
            )
          ).rowCount,
          1,
        );
      },
    );
    await t.test(
      "idempotent purchase, plan switch, other account and stale refund replay",
      async () => {
        const res = await Promise.all([post(), post()]);
        assert.ok(
          res.every((r) => r.status === 200 && r.data.state === "active"),
        );
        assert.equal(
          (
            await pool.query(
              "select count(*)::int n from study_subscriptions where user_id=$1",
              [owner],
            )
          ).rows[0].n,
          1,
        );
        assert.equal(
          (await request("/membership", "POST", proof, "web")).status,
          409,
        );
        latest = { ...submitted, productId: yearly };
        assert.equal((await get()).data.product, yearly);
        status = 5;
        assert.equal((await post()).data.state, "revoked");
        status = 1;
        latest = submitted;
        assert.equal((await get()).data.product, monthly);
        assert.equal((await makeList("fourth", design)).status, 201);
        assert.equal((await item(0, ids[30])).status, 200);
        assert.equal((await item(0, ids[29])).status, 200);
      },
    );
    await t.test(
      "complete a list only on a reading transition, concurrent seals, history after expiry",
      async () => {
        for (const id of ids.slice(0, 3)) await item(1, id);
        for (const id of ids.slice(0, 3))
          assert.equal((await change(id)).status, 200);
        for (const id of ids.slice(0, 3)) await item(2, id);
        const before = (await call("/reading-lists?view=compact")).data;
        assert.deepEqual(
          before.find((l) => l.id === lists[1]).sealCompletion.ids,
          [ids[2], ids[0], ids[1]],
        );
        assert.ok(!before.find((l) => l.id === lists[2]).sealCompletion);
        const selection = (await call("/books?include=stamps")).data.stamps.filter(s=>s.code==="discovery.selection");
        assert.equal(selection.length,1);
        assert.equal(selection[0].userBookId,ids[2]);
        await pool.query("insert into reading_stamps(user_id,code,finished_count,earned_at) values ($1,'study.v2.pair',3,null)", [owner]);
        const [left, right] = await Promise.all([seals(), seals()]);
        assert.equal(left.status, 200);
        assert.deepEqual(left, right);
        assert.ok(!left.data.some(s=>s.code==="study.v2.pair"));
        const sorted = ids.slice(0,3).sort();
        const pair = left.data.find(s=>s.code==="study.v3.pair");
        assert.deepEqual(pair.memory,{ids:[ids[2],sorted.find(id=>id!==ids[2])],fact:"朝と夜"});
        assert.deepEqual(left.data.find(s=>s.code==="study.v3.spines").memory,{ids:sorted,fact:"夜"});
        const crossing = left.data.find(s=>s.code==="study.v3.crossing").memory;
        assert.deepEqual(crossing.ids,sorted.slice(0,2));
        assert.equal(new Set(crossing.fact.split("/")).size,2);
        assert.ok(crossing.fact.split("/").every(id=>lists.includes(id)));
        assert.ok(!JSON.stringify(left.data).includes("reader note"));
        const journey = left.data.find(s => s.code === "study.v2.journey");
        const completion = before.find(l => l.id === lists[1]).sealCompletion;
        assert.deepEqual(journey.memory, {ids: completion.ids, listId: lists[1], fact: completion.day});
        assert.ok(!("earnedAt" in journey));
        const stored = (await pool.query(
          "select memory, earned_at, earned_on from reading_stamps where user_id=$1 and code='study.v2.journey'",
          [owner],
        )).rows[0];
        assert.equal(stored.earned_on,null);
        assert.ok(stored.earned_at instanceof Date);
        assert.deepEqual(stored.memory, {
          version:2, userBookIds:completion.ids, listIds:[lists[1]], completedOn:completion.day,
        });
        assert.equal(
          left.data.find((s) => s.code === "study.v2.journey").userBookId,
          ids[2],
        );
        const getDates = async () => (await pool.query(
          "select code, earned_at::text, memory from reading_stamps where user_id=$1 and code like 'study.%' order by code",[owner])).rows;
        const firstDates = await getDates();
        assert.ok(firstDates.some(s=>s.code==="study.v2.pair" && s.earned_at===null));
        assert.ok(!JSON.stringify(firstDates).includes("reader note"));
        const view = await call("/membership/insights?year=2024&month=2");
        assert.equal(view.data.current.books, 3);
        assert.equal(view.data.weekdays[3], 3);
        assert.ok(!JSON.stringify(view).includes("reader note"));
        status = 2;
        assert.equal((await seals()).status, 403);
        assert.equal(
          (await call("/membership/insights?year=2024")).status,
          403,
        );
        assert.equal(
          (
            await call("/reading-lists/" + lists[0], "PATCH", {
              title: "changed",
            })
          ).data.items.length,
          31,
        );
        assert.equal(
          (
            await call("/reading-lists/" + lists[0], "PATCH", {
              appearance: { binding: "cloth", color: "auto", motif: "auto" },
            })
          ).status,
          200,
        );
        assert.equal((await change(ids[1], "READING")).status, 200);
        assert.equal((await call("/books/" + ids[2], "DELETE")).status, 200);
        const beforeRemoval = (await call("/reading-lists/" + lists[1])).data;
        assert.ok(!beforeRemoval.sealCompletion.ids.includes(ids[2]));
        await call("/reading-lists/" + lists[1], "DELETE");
        const history = (await call("/books?include=stamps&sync=1")).data
          .stamps;
        const seal = history.find((s) => s.code === "study.v2.journey");
        assert.equal(seal.userBookId, null);
        assert.equal(seal.memory.listId, undefined);
        assert.ok(!seal.memory.ids.includes(ids[2]));
        assert.ok(history.some((s) => s.code === "finished.1"));
        assert.deepEqual(await getDates(),firstDates);
        status = 1;
        assert.deepEqual(
          (await seals()).data.find((s) => s.code === seal.code),
          seal,
        );
        assert.deepEqual(await getDates(),firstDates);
      },
    );
    await t.test(
      "temporary failure isolates ordinary reads and recording",
      async () => {
        error = true;
        assert.equal((await get()).status, 503);
        assert.equal((await seals()).status, 503);
        assert.equal(
          (await makeList("offline")).data.code,
          "LIST_ACCESS_UNAVAILABLE",
        );
        assert.equal((await call("/books")).status, 200);
        assert.equal((await change(ids[0])).status, 200);
        error = false;
      },
    );
    await t.test(
      "status and renewal ownership, expiry, grace and replay after timeout",
      async () => {
        const before = gateway.renewal,
          original = gateway.statuses;
        gateway.renewal = async () => ({
          ...renewal,
          originalTransactionId: "77",
        });
        assert.equal((await get()).status, 503);
        gateway.renewal = async () => ({
          ...renewal,
          appAccountToken: randomUUID(),
        });
        assert.equal((await post()).status, 409);
        gateway.renewal = async () => ({
          ...renewal,
          gracePeriodExpiresDate: until + 60000,
        });
        status = 4;
        assert.equal((await get()).data.state, "grace");
        status = 3;
        assert.equal((await get()).data.state, "retry");
        status = 1;
        gateway.renewal = before;
        gateway.statuses = async () => {
          throw new DOMException("timeout", "TimeoutError");
        };
        assert.equal((await post()).status, 503);
        gateway.statuses = original;
        const start = calls;
        const duplicates = await Promise.all([
          verifyStore(owner, [purchase.originalTransactionId]),
          verifyStore(owner, [purchase.originalTransactionId]),
        ]);
        assert.equal(calls - start, 1);
        assert.equal(duplicates[0].best.state, "active");
      },
    );
    await t.test(
      "study query and grants for 100 and 500 completed books",
      async () => {
        for (const total of [100, 500]) {
          await pool.query(
            `with inserted as (
 insert into books(isbn,title,author,publisher) select gen_random_uuid()::text,'星','a'||n,'p'||n from generate_series(1,$1::int-(select count(*)::int from user_books where user_id=$2 and status='COMPLETED')) n returning id)
 insert into user_books(user_id,book_id,status,completed_at,review)
 select $2,b.id,'COMPLETED','2024-01-01',E'　 \n' from inserted b`,
            [total, owner],
          );
          const start = performance.now(),
            before = calls;
          const report = await call("/membership/insights?year=2024");
          const mid = performance.now();
          assert.equal(report.data.current.books, total);
          assert.equal(report.data.current.noted, 1);
          assert.equal(report.data.authors.length, 5);
          const result = await seals();
          const finish = performance.now();
          assert.equal(result.status, 200);
          assert.equal(calls - before, 2);
          assert.equal(
            new Set(result.data.map((s) => s.code)).size,
            result.data.length,
          );
          assert.ok(result.data.every((s) => s.finishedCount <= total));
          await call("/books?include=stamps");
          assert.equal(calls - before, 2);
          t.diagnostic(
            "bench " +
              total +
              " insights " +
              (mid - start).toFixed(1) +
              " ms seals " +
              (finish - mid).toFixed(1) +
              " ms",
          );
        }
      },
    );
    await t.test(
      "delete during verification cannot recreate a subscription",
      async () => {
        let resume, ready;
        const wait = new Promise((r) => (resume = r)),
          started = new Promise((r) => (ready = r));
        const original = gateway.statuses;
        gateway.statuses = async (id) => {
          ready();
          await wait;
          return original(id);
        };
        const pending = post();
        await started;
        await acceptDeletion(key, "Google_001", "1".repeat(64));
        resume();
        assert.equal((await pending).status, 401);
        assert.equal((await post()).status, 401);
        for (const table of [
          "study_subscriptions",
          "reading_stamps",
          "user_books",
          "reading_lists",
        ])
          assert.equal(
            (
              await pool.query(
                "select count(*)::int n from " + table + " where user_id=$1",
                [owner],
              )
            ).rows[0].n,
            0,
          );
        gateway.statuses = original;
      },
    );
    await t.test(
      "a fresh account cannot restore the deleted owner's purchase",
      async () => {
        const fresh = "test-recreated-" + randomUUID();
        const restored = await call("/membership", "POST", proof, fresh);
        assert.equal(restored.status, 409);
        assert.equal(restored.data.code, "ACCOUNT_MISMATCH");
        assert.equal(
          (await call("/membership", "GET", undefined, fresh)).data.state,
          "free",
        );
      },
    );
    await t.test(
      "iOS purchase and newer expiry reach Web for the same subject only",
      async () => {
        const read = (client) =>
          request("/membership", "GET", undefined, client);
        const web = await read("web");
        assert.equal(web.data.state, "free");
        assert.equal(web.data.account, (await read("ios")).data.account);
        submitted = {
          ...purchase,
          originalTransactionId: "908",
          expiresDate: now + 30000,
          appAccountToken: web.data.account,
        };
        latest = { ...submitted };
        gateway.renewal = async () => ({
          ...renewal,
          originalTransactionId: submitted.originalTransactionId,
        });
        const send = () => request("/membership", "POST", proof, "ios");
        const paid = await send();
        assert.equal(paid.data.state, "active");
        assert.deepEqual(await read("web"), paid);
        latest = {
          ...submitted,
          transactionId: "909",
          purchaseDate: now,
          expiresDate: submitted.expiresDate + 60000,
        };
        const replay = await send();
        assert.equal(replay.data.until, paid.data.until + 60);
        assert.deepEqual(await read("web"), replay);
        assert.equal((await read("other")).data.state, "free");
        assert.equal(
          (await request("/membership/insights?year=2026")).status,
          200,
        );
        status = 2;
        assert.equal((await read("web")).data.state, "expired");
        assert.equal(
          (await request("/membership/insights?year=2026")).status,
          403,
        );
      },
    );
    fake.mock.restore();
  } finally {
    cleanup();
  }
}

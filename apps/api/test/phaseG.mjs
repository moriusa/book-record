import { testAppleNotifications } from "./appleNotifications.mjs";
import assert from "node:assert/strict";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { JwtParseError } from "aws-jwt-verify/error";

export async function phaseG(parent, request, pool, logs, app) {
  await parent.test("Phase G on a disposable database", async (t) => {
    const { drainDeletions } =
      await import("../src/services/deletionWorker.ts");
    const { acceptDeletion, digest } =
      await import("../src/services/accountDeletion.ts");
    const now = Math.floor(Date.now() / 1000);
    const subject = "fictional-reader";
    const username = "Google_0001";
    const primary = {
      username,
      sub: subject,
      client_id: "ios",
      origin_jti: "old",
      auth_time: now - 600,
    };
    const second = { ...primary, origin_jti: "new", auth_time: now - 10 };
    const tokens = {
      primary,
      second,
      other: { ...second, sub: "different" },
      switched: { ...second, username: "Google_0002" },
      web: { ...second, client_id: "web" },
      refresh: { ...second, origin_jti: "old" },
      stale: { ...second, auth_time: now - 301 },
      future: { ...second, auth_time: now + 60 },
      missing: { ...second, origin_jti: undefined },
      apple: { ...primary, username: "SignInWithApple_100", sub: "apple" },
      relay: { ...primary, username: "signinwithapple_101", sub: "relay" },
      empty: { ...primary, username: "SignInWithApple_102", sub: "empty" },
      fresh: { ...primary, sub: "registered-again" },
    };
    const verifier = t.mock.method(
      CognitoJwtVerifier.prototype,
      "verify",
      async (key) => {
        if (!Object.hasOwn(tokens, key))
          throw new JwtParseError("private-proof");
        return tokens[key];
      },
    );
    const failures = {};
    const info = t.mock.method(globalThis, "fetch", async (_, options) => {
      const key = options.headers.Authorization.slice(7);
      if (failures[key]) return new Response(null, { status: failures[key] });
      return Response.json({
        sub: tokens[key].sub,
        email:
          key === "empty"
            ? undefined
            : key === "relay"
              ? "relay@privaterelay.appleid.com"
              : "shared@example.invalid",
      });
    });
    tokens.appleConfirm = {
      ...tokens.apple,
      origin_jti: "independent",
      auth_time: now - 5,
    };
    const old = process.env.ACCOUNT_DELETION_ENABLED;
    t.after(() => {
      verifier.mock.restore();
      info.mock.restore();
      if (old === undefined) delete process.env.ACCOUNT_DELETION_ENABLED;
      else process.env.ACCOUNT_DELETION_ENABLED = old;
    });
    const receipt = "b".repeat(64);
    const remove = (confirmation = "second", extra = {}, key = "primary") =>
      request("/users/me", "DELETE", { confirmation, receipt, ...extra }, key);
    const get = (key, path = "/books") => request(path, "GET", undefined, key);
    const state = async () =>
      (await get(receipt, "/users/me/deletion-status")).data.status;
    const one = async (q, args) => (await pool.query(q, args)).rows[0];
    const count = async (table) =>
      (await one("select count(*)::int as n from " + table)).n;
    const seed = async (sub) =>
      (
        await one("insert into users (cognito_sub) values ($1) returning id", [
          sub,
        ])
      ).id;
    const status = async (sub) =>
      one("select * from account_deletions where subject_key=$1", [
        digest(sub),
      ]);
    const due = () =>
      pool.query(
        "update account_deletions set next_attempt_at=now() where state='pending'",
      );
    const directory = {
      subject: async () => subject,
      signOut: async () => {},
      remove: async () => {},
    };

    await t.test(
      "disabled by default and never provisions a missing user",
      async () => {
        const before = await count("users");
        process.env.ACCOUNT_DELETION_ENABLED = "false";
        assert.equal((await remove()).status, 503);
        process.env.ACCOUNT_DELETION_ENABLED = "true";
        assert.equal((await remove()).status, 404);
        assert.equal(await count("users"), before);
      },
    );
    await t.test(
      "federated subjects are independent with the same, hidden or missing email",
      async () => {
        for (const res of await Promise.all(
          ["primary", "primary", "apple", "apple", "empty", "relay"].map((k) =>
            get(k),
          ),
        ))
          assert.deepEqual(res, { status: 200, data: [] });
        const { rows } = await pool.query(
          "select id,cognito_sub,email from users where cognito_sub=any($1)",
          [[subject, "apple", "empty", "relay"]],
        );
        assert.equal(rows.length, 4);
        assert.equal(rows.filter((r) => r.email === null).length, 3);
        const path = "/users/" + rows.find((r) => r.cognito_sub === subject).id;
        assert.equal((await get("primary", path)).status, 200);
        assert.equal((await get("apple", path)).status, 404);
        assert.equal((await get("invalid", path)).status, 401);
      },
    );
    await t.test(
      "invalid, same-session, stale, mismatched and revoked proofs never delete",
      async () => {
        for (const [key, expected] of Object.entries({
          primary: 403,
          refresh: 403,
          missing: 403,
          invalid: 403,
          stale: 403,
          future: 403,
          other: 409,
          switched: 409,
          web: 409,
        })) {
          assert.equal((await remove(key)).status, expected, key);
        }
        assert.equal((await remove("second", {}, "invalid")).status, 401);
        for (const field of ["userId", "username", "email", "sub", "receipt"])
          assert.equal(
            (await remove("second", { [field]: "bad" })).status,
            400,
          );
        for (const [key, http, expected] of [
          ["primary", 401, 401],
          ["second", 401, 403],
          ["second", 429, 429],
          ["primary", 500, 503],
        ]) {
          failures[key] = http;
          assert.equal((await remove()).status, expected);
          delete failures[key];
        }
        assert.equal(await count("account_deletions"), 0);
      },
    );
    await t.test(
      "Apple federation without upstream tokens accepts a fresh matching session, not a Google session",
      async () => {
        assert.equal((await remove("second", {}, "apple")).status, 409);
        const { status: code, data } = await request(
          "/users/me",
          "DELETE",
          { confirmation: "appleConfirm" },
          "apple",
        );
        assert.equal(code, 202);
        assert.match(data.receipt, /^[0-9a-f]{64}$/);
        assert.equal((await get("apple")).status, 401);
        await drainDeletions({ ...directory, subject: async () => "apple" });
        assert.equal(
          (await get(data.receipt, "/users/me/deletion-status")).data.status,
          "deleted",
        );
        await pool.query(
          "update account_deletions set completed_at=now()-interval '8 days' where state='done'",
        );
        await drainDeletions(directory);
        failures.apple = 401;
        assert.equal((await get("apple")).status, 401);
      },
    );
    await testAppleNotifications(t, app, tokens, get, pool, logs, now);
    await t.test(
      "empty queue does not contact Cognito, malformed and absent receipts are distinct",
      async () => {
        let called = false;
        assert.deepEqual(
          await drainDeletions({
            ...directory,
            subject: async () => {
              called = true;
            },
          }),
          { blocked: false },
        );
        assert.equal(called, false);
        assert.equal(
          (await get("bad", "/users/me/deletion-status")).status,
          401,
        );
        assert.equal(
          (await get(receipt, "/users/me/deletion-status")).status,
          404,
        );
      },
    );
    const manual = await request(
      "/books/manual",
      "PUT",
      { title: "only mine", status: "COMPLETED" },
      "primary",
    );
    const book = manual.data.book.id;
    const owner = (
      await one("select id from users where cognito_sub=$1", [subject])
    ).id;
    const list = await request(
      "/reading-lists",
      "POST",
      { title: "only mine" },
      "primary",
    );
    await request(
      "/reading-lists/" + list.data.id + "/items/" + book,
      "PUT",
      undefined,
      "primary",
    );
    await request(
      "/collections/items",
      "POST",
      { userBookId: book },
      "primary",
    );
    await request(
      "/reading-lists/favorites/" + book,
      "PUT",
      { isFavorite: true },
      "primary",
    );
    await pool.query(
      "insert into recent_book_recommendations values($1,current_date,'[]','[]')",
      [owner],
    );
    await pool.query(
      "insert into user_books(user_id,book_id,status) select $1,id,'READING' from books where source='catalog' limit 1",
      [owner],
    );
    const tables = [
      "users",
      "user_books",
      "reading_stamps",
      "reading_lists",
      "reading_list_items",
      "book_collections",
      "book_collection_items",
      "books",
      "recent_book_recommendations",
      "recent_book_feeds",
    ];
    const snapshot = async () =>
      Promise.all(
        tables.map((table) =>
          one(
            "select count(*)::int as n,sum(hashtextextended(to_jsonb(t)::text,0)) as hash from " +
              table +
              " t",
          ),
        ),
      );
    await t.test(
      "a cross-owner reference prevents a cascading change to another reader",
      async () => {
        const relayId = (
          await one("select id from users where cognito_sub='relay'")
        ).id;
        await pool.query(
          "insert into reading_stamps(user_id,user_book_id,code,finished_count) values($1,$2,'test.invalid',1)",
          [relayId, book],
        );
        assert.equal((await remove()).status, 503);
        assert.equal(
          (
            await one(
              "select user_book_id from reading_stamps where user_id=$1",
              [relayId],
            )
          ).user_book_id,
          book,
        );
        await pool.query("delete from reading_stamps where user_id=$1", [
          relayId,
        ]);
      },
    );
    const before = await snapshot();
    await t.test(
      "DB failure rolls back the entire shelf and deletion request",
      async () => {
        await pool.query(
          "create function reject_delete() returns trigger language plpgsql as $$ begin raise exception 'mock';end $$;create trigger fail before delete on users for each row execute function reject_delete()",
        );
        assert.equal((await remove()).status, 503);
        await pool.query("drop trigger fail on users");
        assert.deepEqual(await snapshot(), before);
        assert.equal(await count("account_deletions"), 0);
      },
    );
    await t.test(
      "simultaneous delete, replay, and writes preserve other readers and catalog",
      async () => {
        const writes = [
          request("/reading-lists", "POST", { title: "late" }, "primary"),
          request(
            "/books/manual",
            "PUT",
            { title: "late", status: "COMPLETED" },
            "primary",
          ),
        ];
        const [a, b, ...r] = await Promise.all([remove(), remove(), ...writes]);
        assert.equal(a.status, 202);
        assert.deepEqual(a, b);
        assert.ok(r.every((x) => [201, 401].includes(x.status)));
        assert.equal(await state(), "pending");
        assert.equal(await count("account_deletions"), 1);
        assert.equal((await get("primary")).status, 401);
        const after = await snapshot();
        // Owner had one manual and one shared title.
        assert.deepEqual(
          before.map((v, i) => v.n - after[i].n),
          [1, 2, 1, 1, 1, 1, 1, 1, 1, 0],
        );
        assert.ok(
          (await one("select id from users where cognito_sub='relay'")).id,
        );
        assert.equal((await get("relay")).status, 200);
      },
    );
    await t.test(
      "duplicate receipt cannot remove a second account or change status",
      async () => {
        tokens.checkRelay = {
          ...tokens.relay,
          origin_jti: "check-relay",
          auth_time: now,
        };
        assert.equal((await remove("checkRelay", {}, "relay")).status, 400);
        assert.equal((await get("relay")).status, 200);
        assert.equal(await state(), "pending");
        assert.equal(await count("account_deletions"), 1);
      },
    );
    await t.test(
      "timeout, lease recovery, sign-out before delete and completed receipt",
      async () => {
        const calls = [];
        const slow = {
          ...directory,
          signOut: async () => {
            throw new Error("timeout");
          },
        };
        await drainDeletions(slow);
        assert.equal((await status(subject)).attempts, 1);
        assert.ok(
          (await status(subject)).next_attempt_at.getTime() >
            Date.now() + 285000,
        );
        await drainDeletions(directory);
        assert.equal((await status(subject)).attempts, 1);
        assert.equal(await state(), "pending");
        await due();
        const ok = {
          subject: async () => {
            calls.push("check");
            return subject;
          },
          signOut: async () => calls.push("logout"),
          remove: async () => calls.push("remove"),
        };
        await Promise.all([drainDeletions(ok), drainDeletions(ok)]);
        assert.deepEqual(calls, ["check", "logout", "check", "remove"]);
        assert.equal(await state(), "deleted");
        assert.equal((await status(subject)).directory_username, null);
        assert.equal((await get("primary")).status, 401);
        assert.equal((await remove()).status, 200);
        assert.equal((await get("fresh")).data.length, 0);
      },
    );
    await t.test(
      "a recycled username must not delete a new registration",
      async () => {
        await seed("earlier");
        await acceptDeletion("earlier", username, digest("earlier"));
        let called = false;
        await drainDeletions({
          ...directory,
          subject: async () => "registered-again",
          remove: async () => {
            called = true;
          },
          signOut: async () => {
            called = true;
          },
        });
        assert.equal(called, false);
        assert.equal((await status("earlier")).state, "done");
      },
    );
    await t.test(
      "directory success then DB failure recovers via NotFound without repeating delete",
      async () => {
        await seed("lost");
        await acceptDeletion("lost", username, digest("lost"));
        let removed = 0;
        await pool.query(
          "create trigger fail before update on account_deletions for each row when (new.state='done') execute function reject_delete()",
        );
        await assert.rejects(
          drainDeletions({
            ...directory,
            subject: async () => "lost",
            remove: async () => {
              removed++;
            },
          }),
        );
        assert.equal(removed, 1);
        await pool.query("drop trigger fail on account_deletions");
        await due();
        await drainDeletions({
          ...directory,
          subject: async () => {
            throw Object.assign(new Error(), { name: "UserNotFoundException" });
          },
        });
        assert.equal((await status("lost")).state, "done");
      },
    );
    await t.test(
      "retry limit blocks resurrection, aged completed receipts expire",
      async () => {
        await seed("blocked");
        await acceptDeletion("blocked", username, digest("e".repeat(64)));
        for (let i = 0; i < 9; i++) {
          await due();
          await drainDeletions({
            ...directory,
            subject: async () => {
              throw new Error("denied");
            },
          });
        }
        const job = await status("blocked");
        assert.equal(job.state, "blocked");
        assert.equal(job.attempts, 8);
        assert.equal(
          (await get("e".repeat(64), "/users/me/deletion-status")).data.status,
          "delayed",
        );
        await pool.query(
          "update account_deletions set completed_at=now()-interval '8 days' where state='done'",
        );
        assert.equal(
          (await get(receipt, "/users/me/deletion-status")).status,
          404,
        );
        await drainDeletions(directory);
        assert.equal(
          (await get(receipt, "/users/me/deletion-status")).status,
          404,
        );
        assert.equal(await count("account_deletions"), 1);
        assert.doesNotMatch(
          logs.join(" "),
          /fictional-reader|only mine|private-proof|@example|Google_0001|bbbbbbbbbbb/,
        );
      },
    );
    await t.test(
      "manual unblock and mismatched subject after signout cannot erase a new reader",
      async () => {
        await pool.query(
          "update account_deletions set attempts=0,state='pending',next_attempt_at=now() where state='blocked'",
        );
        let checks = 0;
        let removed = false;
        await drainDeletions({
          ...directory,
          subject: async () => (++checks === 1 ? "blocked" : "fresh"),
          remove: async () => {
            removed = true;
          },
        });
        assert.equal(removed, false);
        assert.equal(checks, 2);
        assert.equal(
          (await get("e".repeat(64), "/users/me/deletion-status")).data.status,
          "deleted",
        );
      },
    );
    await t.test(
      "a single tick is bounded and never holds DB locks across directory calls",
      async () => {
        for (let i = 0; i < 11; i++) {
          const key = "job-" + i;
          await seed(key);
          await acceptDeletion(key, "Google_" + key, digest(key));
        }
        const pending = async () =>
          (
            await one(
              "select count(*)::int n from account_deletions where state='pending'",
            )
          ).n;
        await drainDeletions(directory, () => 15000);
        assert.equal(await pending(), 11);
        let calls = 0;
        const fake = {
          ...directory,
          subject: async (name) => name.slice(7),
          remove: async (name) => {
            const result = await one(
              "select attempts from account_deletions where directory_username=$1 for update nowait",
              [name],
            );
            assert.equal(result.attempts, 1);
            calls++;
          },
        };
        await drainDeletions(fake);
        assert.equal(calls, 10);
        assert.equal(await pending(), 1);
        await pool.query(
          "update account_deletions set attempts=1,next_attempt_at=now()+interval '2 minutes' where state='pending'",
        );
        await drainDeletions(fake);
        assert.equal(calls, 10);
        await due();
        await drainDeletions({
          ...fake,
          remove: async () => {
            calls++;
          },
        });
        assert.equal(calls, 11);
        assert.equal(await pending(), 0);
      },
    );
  });
}

import assert from "node:assert/strict";
import test from "node:test";
import { Store } from "../server/store.mjs";
import comments from "../server/schema-comments.json" with { type: "json" };

test("status publishes its dictionary with its schema", async () => {
  const ddl = new Set();
  const published = [];
  const store = Object.create(Store.prototype);
  store.pool = {
    async query(sql) {
      const table = /CREATE TABLE IF NOT EXISTS (\w+)/.exec(sql)?.[1];
      if (table && table !== "app_schema_comments") ddl.add(table);
    },
    async execute(sql, args) {
      if (sql.includes("app_schema_comments"))
        published.push(JSON.parse(args[0]));
    },
  };
  await store.init();
  await store.init();
  assert.deepEqual(published, [comments, comments]);
  assert.deepEqual(ddl, new Set(Object.keys(comments.tables)));
  for (const section of [
    comments.tables,
    comments.columns,
    comments.shared_columns,
  ]) {
    for (const text of Object.values(section))
      assert.match(text, /^[ -~]{3,320}$/);
  }
});

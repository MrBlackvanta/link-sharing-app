import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import type { Database, Statement } from "../../server/env";

const MIGRATIONS = "migrations";

type TestStatement = Statement & { rows: () => unknown[] };

export function createTestDatabase() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("pragma foreign_keys = on");
  for (const file of readdirSync(MIGRATIONS).toSorted()) {
    sqlite.exec(readFileSync(`${MIGRATIONS}/${file}`, "utf8"));
  }

  function statement(query: string, values: SQLInputValue[]): TestStatement {
    const rows = () => sqlite.prepare(query).all(...values);
    return {
      rows,
      bind: (...next) => statement(query, next),
      first: async <Row>() => (rows()[0] as Row) ?? null,
      run: async () => rows(),
    };
  }

  const db: Database = {
    prepare: (query) => statement(query, []),
    async batch<Row>(statements: Statement[]) {
      return (statements as TestStatement[]).map((each) => ({
        results: each.rows() as Row[],
      }));
    },
  };

  const count = (table: string) =>
    Number(sqlite.prepare(`select count(*) as n from ${table}`).get()?.n);

  return {
    db,
    count,
    dump: (table: string) => sqlite.prepare(`select * from ${table}`).all(),
  };
}

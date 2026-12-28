type Value = string | number | null;

export type Statement = {
  bind(...values: Value[]): Statement;
  first<Row>(): Promise<Row | null>;
  run(): Promise<unknown>;
};

export type Database = {
  prepare(query: string): Statement;
  batch<Row>(statements: Statement[]): Promise<{ results: Row[] }[]>;
};

export type Env = {
  DB?: Database;
  ASSETS: { fetch(url: URL): Promise<Response> };
};

export type Context = {
  request: Request;
  env: Env;
  params: Record<string, string>;
  next: () => Promise<Response>;
};

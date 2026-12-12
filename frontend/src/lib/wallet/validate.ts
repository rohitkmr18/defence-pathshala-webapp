export type Engine = "mock" | "afcat";
export const isEngine = (x: unknown): x is Engine => x === "mock" || x === "afcat";
export const isUuid = (x: unknown): x is string =>
  typeof x === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(x);

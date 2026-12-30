import { describe, expect, it } from "vitest";
import { emptyFilters, fromQuery, matches, sortOrgs, toQuery } from "../../src/lib/filter";
import { org } from "./fixtures";

const a = org({ id: "alpha", area: "ln", stack: ["Rust"], summers: [2026, 2025, 2024], projects: 5, search: "alpha fuzzing rust" });
const b = org({ id: "beta", area: "wallet", stack: ["Go", "Design"], summers: [2022], projects: 9, search: "beta wallet go" });

describe("matches", () => {
  it("needs every search word", () => {
    expect(matches(a, { ...emptyFilters(), q: "RUST alpha" })).toBe(true);
    expect(matches(a, { ...emptyFilters(), q: "rust wallet" })).toBe(false);
  });
  it("widens inside a group and narrows across groups", () => {
    expect(matches(b, { ...emptyFilters(), area: ["ln", "wallet"] })).toBe(true);
    expect(matches(b, { ...emptyFilters(), area: ["wallet"], stack: ["Rust"] })).toBe(false);
  });
  it("needs every quick pick", () => {
    expect(matches(a, { ...emptyFilters(), pick: ["latest", "regular"] })).toBe(true);
    expect(matches(a, { ...emptyFilters(), pick: ["latest", "design"] })).toBe(false);
  });
  it("can leave a group out for counting", () => {
    expect(matches(b, { ...emptyFilters(), area: ["ln"] }, "area")).toBe(true);
  });
});

describe("sortOrgs", () => {
  it("sorts without changing the input", () => {
    const list = [a, b];
    expect(sortOrgs(list, "projects").map((o) => o.id)).toEqual(["beta", "alpha"]);
    expect(sortOrgs(list, "recent").map((o) => o.id)).toEqual(["alpha", "beta"]);
    expect(list[0]).toBe(a);
  });
});

describe("shared links", () => {
  it("survives a round trip", () => {
    const f = { ...emptyFilters(), q: "c++ node", summer: ["2025", "2024"], stack: ["C++"], topic: ["full node"], sort: "name" as const };
    expect(fromQuery(toQuery(f), ["C++"], ["full node"])).toEqual(f);
  });
  it("drops values that don't exist", () => {
    expect(fromQuery("area=nope&summer=1999&stack=<b>&sort=toString&pick=constructor&topic=x", ["Rust"], ["testing"])).toEqual(emptyFilters());
  });
});

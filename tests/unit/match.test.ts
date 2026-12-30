import { expect, it } from "vitest";
import { matchOrgs } from "../../src/lib/match";
import { org } from "./fixtures";

const idea = { title: "Idea", track: "developer" };

it("ranks a stack and area fit above a stack fit, with reasons", () => {
  const both = org({ id: "both", area: "p2p", summers: [2026, 2025], ideas: [idea] });
  const stackOnly = org({ id: "stack", area: "mining", summers: [2026, 2025], ideas: [idea] });
  const result = matchOrgs([stackOnly, both], { stack: ["Rust"], area: ["p2p"], track: "developer" });
  expect(result.map((r) => r.org.id)).toEqual(["both", "stack"]);
  expect(result[0].reason).toBe("Uses Rust, works on privacy, ecash and P2P, had 1 developer idea in 2026, took part in 2 summers.");
});

it("leaves out orgs that fit nothing", () => {
  expect(matchOrgs([org({ id: "x", stack: ["Go"] })], { stack: ["Rust"], area: ["p2p"], track: "developer" })).toEqual([]);
});

it("only offers designers orgs with design work", () => {
  const list = [org({ id: "code" }), org({ id: "art", stack: ["Design"] })];
  expect(matchOrgs(list, { stack: ["Rust"], area: ["ln"], track: "designer" }).map((r) => r.org.id)).toEqual(["art"]);
});

it("still gives a reason when nothing is picked", () => {
  expect(matchOrgs([org({ id: "x", summers: [2022] })], { stack: [], area: [], track: "developer" })[0].reason).toBe("Last took part in 2022.");
});

import { describe, expect, it } from "vitest";
import { idsFromQuery, slug } from "../../src/lib/orgs";
import { aiPrompt } from "../../src/lib/prompt";

describe("shared org lists", () => {
  const known = (id: string) => ["bdk", "cove", "jam"].includes(id);
  it("keeps the order and drops repeats and unknown ids", () => {
    expect(idsFromQuery("?orgs=jam,nope,bdk,jam,<b>", known)).toEqual(["jam", "bdk"]);
  });
  it("respects the limit and empty links", () => {
    expect(idsFromQuery("?orgs=jam,bdk,cove", known, 2)).toEqual(["jam", "bdk"]);
    expect(idsFromQuery("", known)).toEqual([]);
  });
});

it("makes readable addresses for technologies", () => {
  expect(["C++", "C#", "C", "React Native"].map(slug)).toEqual(["cpp", "csharp", "c", "react-native"]);
});

it("points the AI prompt at the site it runs on", () => {
  for (const level of ["beginner", "experienced"] as const) {
    const text = aiPrompt(level, "https://example.com");
    expect(text).toContain("https://example.com/api/organizations.json");
    expect(text).toContain("https://example.com/compare/?orgs=");
  }
  expect(aiPrompt("beginner", "x")).not.toBe(aiPrompt("experienced", "x"));
});

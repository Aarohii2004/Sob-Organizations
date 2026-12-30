import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

interface Raw { name: string; stack: string[]; topics: string[]; official2026?: string; logo?: string; short: string; in2026: boolean; ideas2026: unknown[]; projects: Record<string, { students: number }[]> }
const dir = "data/organizations";
const files = readdirSync(dir);
const data: Raw[] = files.map((f) => JSON.parse(readFileSync(`${dir}/${f}`, "utf8")));

describe("organization files", () => {
  it("use lowercase names with hyphens", () => {
    for (const f of files) expect(f).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*\.json$/);
  });
  it("have unique names and short tags", () => {
    expect(new Set(data.map((o) => o.name)).size).toBe(data.length);
    expect(new Set(data.map((o) => o.short)).size).toBe(data.length);
  });
  it("took part in at least one summer", () => {
    for (const o of data) expect(o.in2026 || Object.keys(o.projects).length > 0, o.name).toBe(true);
  });
  it("don't repeat stack or topic tags", () => {
    for (const o of data) for (const tags of [o.stack, o.topics]) expect(new Set(tags).size, o.name).toBe(tags.length);
  });
  it("only link a 2026 page for orgs that took part", () => {
    for (const o of data) if (o.official2026) expect(o.in2026, o.name).toBe(true);
    const links = data.flatMap((o) => o.official2026 ?? []);
    expect(new Set(links).size).toBe(links.length);
  });
  it("only list 2026 ideas for orgs that took part", () => {
    for (const o of data) if (o.ideas2026.length) expect(o.in2026, o.name).toBe(true);
  });
  // The official pages list 50, 72, 36, 51 and 66 entries. Update these only with a source.
  it.each([["2021", 50], ["2022", 72], ["2023", 36], ["2024", 51], ["2025", 66]])("adds up for %s", (year, total) => {
    expect(data.flatMap((o) => o.projects[year] ?? []).reduce((n, p) => n + p.students, 0)).toBe(total);
  });
  it("has the 25 orgs of 2026", () => {
    expect(data.filter((o) => o.in2026)).toHaveLength(25);
  });

  it("has a file for every logo kept on this site", () => {
    const logos = data.flatMap((o) => (o.logo?.startsWith("/") ? [o.logo] : []));
    expect(logos.length).toBeGreaterThan(0);
    for (const logo of logos) expect(existsSync(`public${logo}`), logo).toBe(true);
    expect(readdirSync("public/logos").map((f) => `/logos/${f}`).sort()).toEqual([...logos].sort());
  });
});

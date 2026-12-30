// Writes data/github-stats.json: stars, open "good first issue" count and last push for each org's main repo.
// Runs daily from .github/workflows/github-stats.yml. Locally: GITHUB_TOKEN=... npm run stats
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const token = process.env.GITHUB_TOKEN;
if (!token) fail("Set GITHUB_TOKEN first.");

const dir = new URL("../data/organizations/", import.meta.url);
const names = [...new Set([
  "Aarohii2004/Sob-Organizations", // this site, for the star count in the header
  ...readdirSync(dir).filter((f) => f.endsWith(".json")).sort()
    .map((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8")).github)
    .filter((g) => g?.includes("/")),
])];

const LABELS = JSON.stringify(["good first issue", "Good First Issue", "good-first-issue"]);
const field = (name, i) => {
  const [owner, repo] = name.split("/").map((s) => JSON.stringify(s));
  return `r${i}: repository(owner: ${owner}, name: ${repo}) { stargazerCount pushedAt issues(states: OPEN, labels: ${LABELS}) { totalCount } }`;
};

const repos = {};
for (let i = 0; i < names.length; i += 25) {
  const batch = names.slice(i, i + 25);
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": "sob-explorer" },
    body: JSON.stringify({ query: `{ ${batch.map(field).join("\n")} }` }),
  });
  if (!response.ok) fail(`GitHub answered ${response.status}.`);
  const { data, errors } = await response.json();
  errors?.forEach((e) => console.warn(e.message));
  batch.forEach((name, j) => {
    const repo = data?.[`r${j}`];
    if (repo) repos[name] = { stars: repo.stargazerCount, goodFirstIssues: repo.issues.totalCount, pushed: repo.pushedAt };
  });
}

const found = Object.keys(repos).length;
if (!found) fail("No repo data came back. Keeping the old file.");
writeFileSync(new URL("../data/github-stats.json", import.meta.url), `${JSON.stringify({ updated: new Date().toISOString(), repos }, null, 2)}\n`);
console.log(`Wrote ${found} of ${names.length} repos.`);

function fail(message) {
  console.error(message);
  process.exit(1);
}

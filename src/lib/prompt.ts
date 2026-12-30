export type Level = "beginner" | "experienced";

/** The prompt behind "Find with AI". `origin` is the address the site is running on. */
export function aiPrompt(level: Level, origin: string): string {
  const about = level === "beginner"
    ? ["I am new to Bitcoin development and still building my programming basics.", "Languages I have tried: [for example Python, or none yet]"]
    : ["I can already code and have used Git and pull requests.", "Languages and tools I know: [for example TypeScript, Rust, PostgreSQL]"];
  const step = level === "beginner"
    ? "what to learn first, then one small task I could finish in a week, such as docs, tests or a clearly scoped issue"
    : "which part of the codebase to read first, and what kind of issue or 2026 idea suits my skills";
  return `Help me choose organizations for Summer of Bitcoin.

${about[0]}
${about[1]}
What interests me: [for example Lightning, wallets, privacy, mining, Nostr, or not sure]
Track: [developer or designer]
Hours I can give each week: [number]

If a bracket is still empty, ask me about it before you recommend anything. Ask at most three questions.

Data: ${origin}/api/organizations.json
Field guide: ${origin}/api/
Load the file once and filter it with code if you can. If you can't open links, ask me to attach the file. Use only what is in the data for project history, and tell me when you add something from elsewhere.

How to choose:
1. Match my languages with "stack" and my interests with "area" and "topics".
2. Prefer orgs where "in2026" is true, then orgs with several summers in "projects".
3. Look at "ideas2026" to see what the org wanted. Past participation does not promise a place in 2027.

Give me 3 to 5 organizations, best first. For each one: why it fits me, what students built there before, the GitHub link, and ${step}.

Finish with these two links, using the exact "id" values in your order:
${origin}/shortlist/?orgs=id-one,id-two
${origin}/compare/?orgs=id-one,id-two

Remind me to confirm the dates and participating organizations on https://www.summerofbitcoin.org.`;
}

export const AREAS = {
  node: "Protocol and nodes",
  ln: "Lightning",
  wallet: "Wallets and signing",
  p2p: "Privacy, ecash and P2P",
  nostr: "Nostr",
  mining: "Mining",
  learn: "Design, tools and learning",
} as const;

export type Area = keyof typeof AREAS;
export const AREA_IDS = Object.keys(AREAS) as [Area, ...Area[]];

/** Newest first. Add the next summer here when its results are out. */
export const SUMMERS = [2026, 2025, 2024, 2023, 2022, 2021] as const;
export const LATEST = 2026;

/**
 * The date the site counts down to. 2027 dates are not announced, so this is an estimate from
 * the 1 February opening in 2026. When the real date is out, change it and set estimate to false.
 */
export const NEXT_OPENING = { date: "2027-02-01T00:00:00Z", estimate: true };

/** Official project lists by summer. */
export const OFFICIAL_YEARS: Record<number, string> = {
  2021: "recb5dFNrRPnjHrWy", 2022: "recPLKAWw1UFZb7Sl", 2023: "reckGTBbHuT6Amdhk", 2024: "rectcEvzVdwHh7gwb", 2025: "recAe9uPotfR3ofxL",
};
export const officialYearUrl = (y: number) => `https://www.summerofbitcoin.org/program-details?recordId=${OFFICIAL_YEARS[y]}`;

export const MAX_COMPARE = 6;
export const REPO = "Aarohii2004/Sob-Organizations";
export const REPO_URL = `https://github.com/${REPO}`;

/** Program totals, each from the linked announcement. */
export const PROGRAM: { year: number; applicants: number; selected: number; approx?: boolean; source: string }[] = [
  { year: 2022, applicants: 20317, selected: 83, source: "https://summerofbitcoin.substack.com/p/summer-of-bitcoin-2022" },
  { year: 2023, applicants: 10357, selected: 45, source: "https://blog.summerofbitcoin.org/bitcoin-dreams-come-true-45-students-from-8-countries-selected-for-summer-of-bitcoin-2023" },
  { year: 2024, applicants: 2700, selected: 52, approx: true, source: "https://opensats.org/blog/advancements-in-developer-training" },
  { year: 2025, applicants: 5035, selected: 68, source: "https://blog.summerofbitcoin.org/summer-of-bitcoin-2025-announcing-the-next-generation-of-bitcoin-builders" },
  { year: 2026, applicants: 3272, selected: 50, source: "https://blog.summerofbitcoin.org/summer-of-bitcoin-2026-announcing-the-next-generation-of-bitcoin-builders/" },
];

export const FUNNEL_2026: [string, number][] = [["Applied", 3272], ["Challenge", 992], ["Proposal", 295], ["Selected", 50]];

/** The official post that names the orgs and counts for 2026. */
export const RESULTS_2026 = "https://blog.summerofbitcoin.org/summer-of-bitcoin-2026-announcing-the-next-generation-of-bitcoin-builders/";

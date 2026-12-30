# Contributing

Thanks for helping. Small pull requests are welcome, and you don't need to ask before fixing data.

## Fix or add an organization

1. Open `data/organizations/`. The file name is the page address, so `bdk.json` becomes `/organizations/bdk/`.
2. Edit the file, or copy one and change it.
3. Run `npm test` and `npm run build`. Both tell you if a field is wrong.
4. Open a pull request with a link that shows your source.

| Field | Meaning |
| --- | --- |
| `name` | Name as the program lists it |
| `short` | One or two characters for small tiles. Must be unique |
| `area` | `node`, `ln`, `wallet`, `p2p`, `nostr`, `mining` or `learn` |
| `description` | One plain sentence in your own words, up to 120 characters |
| `stack` | Languages and tools. Add `Design` if it takes designers |
| `topics` | A few lowercase subjects. Reuse tags that already exist |
| `github` | `owner/repo`, or `owner` if there is no single main repo |
| `logo` | GitHub account whose picture is the project logo, or a 160 by 160 file such as `/logos/kern.webp`, saved in `public/logos/`. Use only the project's own logo, never a personal photo |
| `website`, `chat`, `official2026` | Optional links |
| `in2026` | Did it take part in 2026? |
| `ideas2026` | Published ideas, each with a `track` and a one-line summary in your own words |
| `projects` | Projects by year, with how many students worked on each |

Please don't add student names, and don't paste text from the official pages.

## Change the code

1. Fork the repo and create a branch.
2. `npm install`, then `npm run dev`.
3. Keep logic in `src/lib/` so it can be unit tested.
4. Run `npm run check`, `npm test` and `npm run test:e2e`.
5. Check your change on a phone-sized screen, in light and dark mode.

For a new feature, open an issue first so nobody builds the same thing twice.

## When the 2027 dates are announced

Change `NEXT_OPENING` in `src/lib/constants.ts` and set `estimate` to `false`. The banner, hero and calendar follow.

## Add a new summer

1. Add the year to `SUMMERS` and update `LATEST` in `src/lib/constants.ts`.
2. Move the previous summer's results into `projects`.
3. Rename `in2026` and `ideas2026` in the schema and data, and update the text that mentions 2026.
4. Update the totals in `tests/unit/data.test.ts`.

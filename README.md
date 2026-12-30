<div align="center">
  <img src="public/favicon.svg" width="88" alt="">
  <h1>SoB Explorer</h1>
  <p>Find the Summer of Bitcoin organization that fits you.</p>

  [![Stars](https://img.shields.io/github/stars/Aarohii2004/sob-explorer?color=f7931a)](https://github.com/Aarohii2004/sob-explorer/stargazers)
  [![Forks](https://img.shields.io/github/forks/Aarohii2004/sob-explorer?color=f7931a)](https://github.com/Aarohii2004/sob-explorer/forks)
  [![Contributors](https://img.shields.io/github/contributors/Aarohii2004/sob-explorer?color=f7931a)](https://github.com/Aarohii2004/sob-explorer/graphs/contributors)
  [![CI](https://github.com/Aarohii2004/sob-explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/Aarohii2004/sob-explorer/actions/workflows/ci.yml)
  [![License: MIT](https://img.shields.io/badge/license-MIT-f7931a)](LICENSE)
</div>

![The landing page: each summer drawn as a block filled with organization tiles](docs/preview.png)

Summer of Bitcoin lists its organizations and past projects on separate pages for each year. SoB Explorer puts six summers in one place: 79 organizations, 275 student projects and 67 ideas from 2026.

This is an independent community project. It is not run or endorsed by Summer of Bitcoin.

## Features

- **Blocks:** every summer is a block, and every org is a tile sized by its projects
- **Search and filters** by summer, area, stack and topic, with links you can share
- **Find with AI:** a ready prompt that lets any assistant read the data and send back a shortlist link
- **A page for every org** with a projects-by-year chart, its 2026 ideas and where to talk to the team
- **Compare** up to six orgs, and share the comparison with a link
- **Shortlist** that stays in your browser, with a share link
- **Technology pages**, such as every org that uses Rust
- **Countdown** to the next application window, marked as an estimate until dates are announced
- **Getting started** guide for new contributors
- **Light and dark mode**, following your device until you choose
- **Match me:** pick your stack, interests and track, and get orgs with the reasons they fit
- **Odds and calendar** from the program's published numbers
- **Open data** at `/api/organizations.json`, with docs at `/api/`

## Run it locally

You need Node.js 22.12 or newer.

```sh
git clone https://github.com/Aarohii2004/sob-explorer.git
cd sob-explorer
npm install
npm run dev
```

Open http://localhost:4321.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site and reload on changes |
| `npm run build` | Build the static site into `dist/` |
| `npm run check` | Check types |
| `npm test` | Run unit and data tests |
| `npm run test:e2e` | Run browser tests. Run `npx playwright install chromium` once first |
| `npm run stats` | Refresh GitHub stars. Needs `GITHUB_TOKEN` |

## How it is built

[Astro](https://astro.build) renders every page to static HTML, and small TypeScript files add filtering, comparing and matching. Each page loads only its own. Astro's client router changes pages without a full reload, so page code starts through `onPage` in `src/scripts/lifecycle.ts`.

```
data/organizations/   one JSON file per org, checked on every build
src/lib/              filters, matching and the treemap, all unit tested
src/components/       page sections and shared parts
src/layouts/          the shell around every page
src/pages/            one file per route, such as match.astro for /match/
src/scripts/          browser code, one file per page plus shared state
tests/                unit and browser tests
```

## Contribute

Fixing data is the easiest way to start, because each org is a single JSON file. See [CONTRIBUTING.md](CONTRIBUTING.md).

## About the data

Orgs, ideas and project titles come from the official [2026 organizations](https://www.summerofbitcoin.org/organizations) and [past programs](https://www.summerofbitcoin.org/past-programs) pages, read on 30 December 2026.

- Descriptions, idea summaries, stack and topic tags are written for this site.
- Student names are left out on purpose.
- Projects are counted from the listed entries. The official year totals differ by one in 2021 (49, listed 50) and 2024 (52, listed 51).
- Mostro is in the [2026 results](https://blog.summerofbitcoin.org/summer-of-bitcoin-2026-announcing-the-next-generation-of-bitcoin-builders/) but not on the official org page, so it has no ideas here.
- Some 2022 entries list several ideas at once. The one that fits the org is kept.

## License

The code is under the [MIT License](LICENSE). Organization names, logos and project titles belong to their owners.

<div align="center">
  <img src="public/favicon.svg" width="88" alt="">
  <h1>SoB Organizations</h1>
  <p>Find the Summer of Bitcoin organization that fits you.</p>
  <p><a href="https://soborganizations.xyz"><b>soborganizations.xyz</b></a> · <a href="https://sob-organizations.vercel.app">sob-organizations.vercel.app</a></p>

  [![Stars](https://img.shields.io/github/stars/Aarohii2004/Sob-Organizations?color=f7931a)](https://github.com/Aarohii2004/Sob-Organizations)
  [![Forks](https://img.shields.io/github/forks/Aarohii2004/Sob-Organizations?color=f7931a)](https://github.com/Aarohii2004/Sob-Organizations/forks)
  [![Contributors](https://img.shields.io/github/contributors/Aarohii2004/Sob-Organizations?color=f7931a)](https://github.com/Aarohii2004/Sob-Organizations/graphs/contributors)
  [![License: MIT](https://img.shields.io/badge/license-MIT-f7931a)](LICENSE)
</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/preview-dark.png">
  <img src="docs/preview.png" alt="The home page: search and filters next to cards for each organization">
</picture>

Summer of Bitcoin lists its organizations and past projects on separate pages for each year. SoB Organizations puts six summers in one place: 78 organizations, 275 student projects and 67 ideas from 2026.

This is an independent community project. It is not run or endorsed by Summer of Bitcoin.

## Features

**Find an org**

- **Search and filters** by summer, area, stack and topic. The filters stay in view while you scroll, and the link keeps your choices so you can share it
- **Load more** opens the list 24 orgs at a time, and Back returns you to the same spot
- **Match me:** pick your stack, interests and track, and get orgs with the reasons they fit
- **Find with AI:** a ready prompt that lets any assistant read the data and send back a shortlist link

**Look closer**

- **A page for every org** with a projects-by-year chart, its 2026 ideas and where to talk to the team
- **Compare** up to six orgs, and share the comparison with a link
- **Shortlist** that stays in your browser, with a share link
- **Technology pages**, such as every org that uses Rust

**Plan ahead**

- **Odds and calendar** from the program's published numbers
- **Countdown** to the next application window, marked as an estimate until dates are announced
- **Getting started** guide for new contributors

**And also**

- **Light and dark mode**, following your device until you choose
- **Open data** at [`/api/organizations.json`](https://sob-organizations.vercel.app/api/organizations.json), with [docs](https://sob-organizations.vercel.app/api/)
- **No accounts, ads or analytics**

## Pages

| Page | What it shows |
| --- | --- |
| [`/`](https://sob-organizations.vercel.app/) | Every org, with search and filters |
| [`/match/`](https://sob-organizations.vercel.app/match/) | Orgs that fit your skills |
| [`/compare/`](https://sob-organizations.vercel.app/compare/) | Up to six orgs side by side |
| [`/shortlist/`](https://sob-organizations.vercel.app/shortlist/) | The orgs you saved |
| [`/odds/`](https://sob-organizations.vercel.app/odds/) | How many people applied and got in |
| [`/calendar/`](https://sob-organizations.vercel.app/calendar/) | How the 2026 rounds ran |
| [`/getting-started/`](https://sob-organizations.vercel.app/getting-started/) | What to do before applications open |
| [`/landing/`](https://sob-organizations.vercel.app/landing/) | Every summer as a block of org tiles |

## Run it locally

You need Node.js 22.12 or newer.

```sh
git clone https://github.com/Aarohii2004/Sob-Organizations.git
cd Sob-Organizations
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
public/logos/         logos kept on this site, one per org
src/lib/              filters, matching and the treemap, all unit tested
src/components/       page sections and shared parts
src/layouts/          the shell around every page
src/pages/            one file per route, such as match.astro for /match/
src/scripts/          browser code, one file per page plus shared state
tests/                unit and browser tests
```

## Contribute

Fixing data is the easiest way to start, because each org is a single JSON file. [CONTRIBUTING.md](CONTRIBUTING.md) explains every field and how to add a logo.

These orgs still need a logo: Lightning Network, lnprototest, pyasic and python-bitcoin-utils.

- [Report a bug](https://github.com/Aarohii2004/Sob-Organizations/issues/new?template=bug.yml) if something on the site doesn't work
- [Fix or add data](https://github.com/Aarohii2004/Sob-Organizations/issues/new?template=data.yml) if an org is wrong or missing
- [Suggest a feature](https://github.com/Aarohii2004/Sob-Organizations/issues/new?template=feature.yml) if you have an idea

## About the data

Orgs, ideas and project titles come from the official [2026 organizations](https://www.summerofbitcoin.org/organizations) and [past programs](https://www.summerofbitcoin.org/past-programs) pages, read on 30 December 2026.

- Descriptions, idea summaries, stack and topic tags are written for this site.
- Student names are left out on purpose.
- Projects are counted from the listed entries. The official year totals differ by one in 2021 (49, listed 50) and 2024 (52, listed 51).
- Some 2022 entries list several ideas at once. The one that fits the org is kept.

## Built by

[Aarohi](https://github.com/Aarohii2004), [@0xAarohi](https://x.com/0xAarohi) on X.

## License

The code is under the [MIT License](LICENSE). Organization names, logos and project titles belong to their owners.

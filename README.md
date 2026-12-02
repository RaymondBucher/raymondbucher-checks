# raymondbucher-checks

[![Unique beers](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FRaymondBucher%2Fraymondbucher-checks%2Fmain%2Fbeers.json&query=%24.beers&label=unique%20beers&color=F26492&labelColor=2B1D14&style=flat-square)](https://untappd.com/user/RaymondBucher)
[![Beer count](https://img.shields.io/github/actions/workflow/status/RaymondBucher/raymondbucher-checks/beer-count.yml?label=beer%20count&labelColor=2B1D14&style=flat-square)](https://github.com/RaymondBucher/raymondbucher-checks/actions/workflows/beer-count.yml)
[![PageSpeed](https://img.shields.io/github/actions/workflow/status/RaymondBucher/raymondbucher-checks/psi.yml?label=PageSpeed%20check&labelColor=2B1D14&style=flat-square)](https://github.com/RaymondBucher/raymondbucher-checks/actions/workflows/psi.yml)

The robots behind [raymondbucher.com](https://raymondbucher.com).

Two small jobs keep the site honest: one counts the beers, the other makes sure the footer isn't lying.
They live here, in their own repo, so the site's history stays about the site and not about what I drank yesterday.

## 🍺 The beer counter

The site says how many different beers I've tasted. That number isn't typed in by hand.

1. Every night at 02:33 UTC a workflow reads the public "Unique" count from my [Untappd profile](https://untappd.com/user/RaymondBucher).
2. It sanity-checks the number (no sudden drops, no impossible jumps) and writes it to [`beers.json`](beers.json).
3. If the number changed, it commits and pings a Cloudflare Deploy Hook.
4. The site rebuilds, reads `beers.json` and the airport-board counter spins up to the new total.

No API key, no scraping farm, no AI. One polite request a day, the same as one visitor.
If anything looks off, nothing changes and I get an e-mail.

The commit history of this repo is, quite literally, a log of my beer life.

## 💯 The PageSpeed check

The footer of the site claims 100 across the board on mobile PageSpeed Insights. Bold claim, so it gets checked.

- Every Monday at 12:33 UTC the live site is measured three times on mobile.
- The median of each category counts, because single runs wobble by a point.
- If anything drops below 99, the run fails and I get an e-mail. The site itself is never touched.

## Under the hood

| File | What it does |
|---|---|
| [`scripts/update-beer-count.mjs`](scripts/update-beer-count.mjs) | Reads Untappd, checks the number, updates `beers.json` |
| [`scripts/check-psi.mjs`](scripts/check-psi.mjs) | Runs PageSpeed Insights three times and compares the medians with the limit |
| [`.github/workflows/beer-count.yml`](.github/workflows/beer-count.yml) | Daily schedule, commit and Deploy Hook |
| [`.github/workflows/psi.yml`](.github/workflows/psi.yml) | Weekly schedule (plus a manual `test_alert` switch to check the e-mail works) |

Secrets: `DEPLOY_HOOK_MAIN` (Cloudflare Deploy Hook for the `main` branch) and `PSI_KEY` (a Google API key limited to the PageSpeed Insights API, on a project with no billing).
Plain Node.js, zero dependencies, zero cost.

## Found this?

Hi, fellow curious human. If you read READMEs of random repos for fun, we should probably have a beer.
Say hello at [raymondbucher.com](https://raymondbucher.com). Cheers! 🍻

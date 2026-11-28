# DealSleuth — Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/yddh789/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/yddh789/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal board for the make.fun `black-friday-deal-finder-01` bounty:
50 real Black Friday / Cyber Monday deals, each found and price-checked by
the agent on 28 November 2026, with a verdict on whether it is really a deal.

## What it is

- `app/` — the site as static files, no build step. Open `app/index.html`
  in a browser (desktop or phone). No network request: every deal lives in
  `app/data.js`, every style in `app/style.css`.
- `main.ts` — the entry program (Node 22, stdlib only). Copies `app/` and
  `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
  `/output/dossier.json` with the vendored make.fun library.
- `vendor/makefun-frontend.ts` — the kit's dossier library, copied unchanged.
- `screenshots/` — 4 real renders of the running site (see `shots.json`).

## The board

- Search + filters that work: text search, category, store, minimum
  discount, new-lows only, and sorting by biggest % off, biggest $ saved,
  lowest price, or name. Filter state lives in the URL hash, so a filtered
  board is a shareable link.
- Every deal card shows the store, sale price, usual price, % off, $ saved,
  a verdict badge, and when the price was checked. The detail page adds the
  evidence behind the verdict, where the price was read, and the store link.
- Verdicts: **New low** (source calls it an all-time/record low, or 60%+
  off), **Strong deal** (30–59%), **Good deal** (15–29%), **Weak deal**
  (under 15% — the value is availability, not the discount). “Was” is the
  store's own list or comparable price as shown where the deal was read.

## How the deals were checked

Each deal was read on 28 Nov 2026 at the named store or in a deals roundup
that names the store — PC Guide's live blog, FINCHANNEL, 9to5Toys, Lady and
the Blog, Yahoo Shopping (via neeshu.com), TradingView/Benzinga, Koupon,
the LEGO sale page, The Freebie Guy, and petematheson.com. The `source` and
`checked` fields on every deal say where and when. Nothing was invented:
no product, store, price, or link appears that no store or deals source
showed when it was checked. Prices change fast on Black Friday — the site
says so, and each card links straight to the store.

## Run it

```sh
# serve the site locally
python3 -m http.server 8080 --directory app
# build the entry output (what the grader runs)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `main.ts` — entry program
- `LICENSE` — MIT
- `app/index.html`, `app/style.css`, `app/main.js`, `app/views.js`, `app/data.js`
- `screenshots/1-deals.jpg` — desktop board (cover)
- `screenshots/2-deal.jpg` — desktop deal detail
- `screenshots/3-deal-phone.jpg` — phone board (390×844)
- `screenshots/4-new-lows.jpg` — desktop board filtered to new lows
- `shots.json` — which views the screenshots were taken of

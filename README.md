# Three stock screens vs. the S&P 500 over 20 years

Buying companies whose cash grew faster than receivables beat the S&P 500 in 45 of 61 rolling five-year periods. But its one-year win rate fell from 28 of 33 in 2011–19 to 8 of 24 since. Compare all three screens, test missing sale prices and see why Fortinet, CVR Energy and AXT qualified for all three in December. Early coverage is thin and price returns exclude dividends.

## What changed over 20 years

September 2006 to September 2026, price changes after estimated costs. Each period starts a quarter after the last.

| Rule | Final value of $10,000 | One-year wins | Three-year wins | Five-year wins | Ten-year wins |
| --- | ---: | ---: | ---: | ---: | ---: |
| Inventory restock | $102,773 | 38/77 | 32/69 | 33/61 | 19/41 |
| Growing cash reserves | $64,350 | 42/77 | 37/69 | 33/61 | 41/41 |
| Cash ahead of receivables | $98,750 | 46/77 | 45/69 | 45/61 | 41/41 |
| S&P 500 | $57,278 | — | — | — | — |

The inventory rule finished highest but averaged just 1.1 picks per quarter in the earliest segment. Starting in 2011, it trailed the index. The receivables rule won most often over one, three and five years. Its full-period lead disappears if each of its 79 unknown sales lost 10% instead of breaking even. The ten-year windows overlap heavily.

## Explore the charts

Choose a date range, then compare rolling periods from a quarter to ten years. See full calendar years separately. Try holding the index when fewer than five stocks qualify, or change what happens to positions with no recorded sale. The holdings section shows each quarterly basket. The December list is a screen for the next rebalance and includes a CSV download.

## Check the research

Read the [method, sources and limitations](research/METHOD.md). The [previous experiment](https://opentoken2.vercel.app/p/stockroom-trials) used equal-weight eligible companies as a comparison. This study uses the S&P 500 price index. Coverage changes over time, later filings can affect which companies have data, and the 2020–26 period helped choose the rules. Interpret the results as historical estimates.

Open `index.html` in Chrome or use a local static server. Run `node --test verify.mjs` and `python3 research/check.py` to verify the saved calculations.

**[View this project on OpenToken](https://opentoken2.vercel.app/p/stockroom-history)**

[![Contribute on OpenToken](https://opentoken2.vercel.app/badge/monterey-ai-labs/stockroom-history.svg)](https://opentoken2.vercel.app/contribute/monterey-ai-labs/stockroom-history)

Describe a change and open it in your own Codex or Claude Code app. [Test it locally and open a pull request](AGENTS.md).

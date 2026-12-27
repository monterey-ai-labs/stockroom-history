# Reading the 20-year test

A $10,000 position starts at the September 2006 quarter end. The last return ends September 30, 2026, the latest complete quarter in the source portfolio. The December 2026 list is prospective. No fourth-quarter performance enters the graphs.

## The three rules

These are trials 211, 174 and 258 in the [original search](https://github.com/monterey-ai-labs/new-projects/blob/main/stockroom-trials/selection.md). The 2020–26 observations helped choose them from 480 variants. We fixed the three rules before looking at the earlier returns. Older data offers a historical check, with considerable uncertainty from changes in coverage.

All require estimated market value above $1 billion. All growth rates compare an available positive base 350–380 days earlier.

| Short label | Additional tests |
| --- | --- |
| Inventory | Inventory growth above 20%, positive cash growth, a positive signal-quarter price change and a known industry outside healthcare |
| Reserves | Cash above 20% of assets, cash growth above 20%, current assets above current liabilities and price above $10 |
| Receivables | Receivables growth above 10%, cash growth above 5% and faster than receivables, price above $10 |

## Why the start date matters

- **September 2006 to December 2010** uses a small fixed group. Starting with Vanguard’s June 2006 13F, match names to unique issuers in the third quarter filing index. A name filter omitted common bank, insurance and fund terms. Take the largest 150 matching positions by reported dollar value and exclude two issuers that reported after the initial cutoff. That left a target group of 148 issuers. Only 80 had balance sheets that passed extraction, with 940 reports across those companies. Two banks had incomplete filing histories. There is no requirement to survive to 2010. We read the covers and balance sheets of available [Form 10-Q filings](https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data). We looked for an identifiable period, units, share count, cash, assets and current assets, checking their order of magnitude and consistency. The text extraction misses tables with different layouts and can make errors. It omits annual reports in this interval. A qualifying prior reading can carry forward for up to 185 days. Some quarters have very few usable reports. A year spent mostly in cash can look unusually good in a falling market.
- **January 2011 to December 2019** expands to positions in Vanguard Group’s [Form 13F disclosures](filings.csv). We match issuer names to a unique recent filer after normalizing common corporate suffixes and abbreviations. The [SEC’s financial statement data sets](https://www.sec.gov/dera/data/financial-statement-data-sets.html) supply reporting dates and industry codes. Financials come from [SEC XBRL frames](https://www.sec.gov/search-filings/edgar-application-programming-interfaces), with filing dates checked against accession numbers. Eligible counts change sharply with filing coverage. The source is incomplete even among large companies.
- **January 2020 to September 2026** uses the original [Stockroom data](https://github.com/monterey-ai-labs/new-projects/blob/main/stockroom/research/SOURCES.md) and the published portfolios, using Vanguard Total Stock Market Index Fund Form N-PORT reports. One difference affects the first quarter. The original sample began with September 2019 prices. A missing prior price left the inventory rule in cash for the first quarter of 2020. The longer history supplies the June 2019 marks. Of 27 companies meeting the remaining criteria, 25 could be joined and 16 had risen. They lost 17.31% after costs that quarter. See [the 27 candidates](bridge.json). The other 26 quarters and both other screens are unchanged.

The main bias is that a frame may retain a revision made many years later. We reject later filings, leaving holes in older data. A company that stopped filing after an acquisition may be easier to match than an ongoing company. This can exaggerate the influence of takeover targets. Comparing 2011–19 with 2020–26 can also reflect changing data sources. A continuous 20-year line does not mean each quarter has comparable coverage.

## Price changes and trade dates

Quarter-end security prices are inferred from reported market value divided by shares. We combine rows of the same share class within a report. Historical 13F values are [reported in thousands of dollars](https://www.sec.gov/rules-regulations/staff-guidance/frequently-asked-questions-about-form-13f). The March 2007 report uses the last trading day. The [filing list](filings.csv) labels each quarter by its calendar end. The price source changes at September 2019. In June 2007 and December 2008, conflicting lines for Exxon implied very different prices. We used the second manager category with a consistent price of $83.88 and $79.83 respectively. For General Electric we likewise used $38.28 in June 2007, also visible in this [historical close table](https://www.sec.gov/Archives/edgar/data/1114446/000111444611013792/stp348038i_0fwp.htm).

To start a position in December, use September holdings, September prices and the June-to-September move. Use the latest eligible observation of each financial field through September, filed before December 25. Other quarters use the same six-day cutoff. A figure can be up to 185 days old relative to the signal. Cash and receivables can refer to different reporting dates. Price times the available share count estimates capitalization. Join security prices across quarters by the same share-class identifier. Split adjustments use reported split factors corroborated by quantity changes and the original study's documented overrides for later periods. Splits, mergers and identifier changes can still introduce large errors.

Each quarter has equal initial weights. Every filled buy and sell costs 0.1%. Failed entries stay in cash. Unknown sales assume an unchanged price before fees by default. A switch tests a 30% loss on every such sale. The sensitivity table also shows smaller losses. Actual proceeds can be higher or lower. Cash earns zero and no taxes are modeled. A second switch replaces any basket of fewer than five signal matches with the index price return before checking whether orders filled. It charges no costs on the index.

The benchmark uses [S&P 500 historical closes](https://finance.yahoo.com/quote/%5EGSPC/history/) on the last trading day of each quarter. [FRED explains the price-only series](https://fred.stlouisfed.org/series/SP500). Both sides exclude dividends. The study measures cumulative price returns, not an investor’s total return. It uses the published index directly, so the comparison includes differences in size, industry and weighting.

A rolling year consists of four successive quarterly returns compounded together. Move the start by one quarter and repeat. The 80 quarters give 77 one-year, 69 three-year, 61 five-year and 41 ten-year windows. Overlap means adjacent windows share most of their observations. The comparison counts only strictly higher returns as wins. The calendar grid separately shows non-overlapping full years. Drawdown is the largest percentage decline from a previous quarter-end high.

## December 2026

The next scheduled trade is December 31. The [September portfolio](https://www.sec.gov/Archives/edgar/data/36405/000003640526000663/0000036405-26-000663-index.htm) was filed in November. We used its September marks, June-to-September price moves and reports indexed through December 23. This matches the quarterly trading convention. These are screening results, not recorded purchases or live quotes. The [SEC ticker map](https://www.sec.gov/files/company_tickers.json) provides labels. Three historical matches were removed from the current list because the companies had already been acquired — [Arcosa](https://www.sec.gov/Archives/edgar/data/849395/000119312526429523/d187492dex991.htm), [Bio-Techne](https://www.nasdaqtrader.com/TraderNews.aspx?id=ECA2026-890) and [Personalis](https://www.tempus.com/news/pr/tempus-completes-acquisition-of-personalis/).

The three-way overlap is [Fortinet](https://www.sec.gov/Archives/edgar/data/1262039/000126203926000027/ftnt-20260930.htm), [CVR Energy](https://www.sec.gov/Archives/edgar/data/1376139/000137613926000043/cvi-20260930.htm) and [AXT](https://www.sec.gov/Archives/edgar/data/1051627/000143774926036542/axti20261101_10q.htm). All rules share cash growth. For example, AXT disclosed $600.1 million in net proceeds from an April 2026 equity offering. More cash can come from shareholders.

## Reproduce the calculations

Run the following from the project directory with Python 3.11 or newer and Node 24. Both checks work offline.

```sh
python3 research/check.py
node --test verify.mjs
```

The Python script reads the compressed inputs and compares its holdings with the browser’s data. To recheck the last 27 quarters from the original Stockroom panel too, use `python3 research/check.py --original ../stockroom/equities.gz` in the new-projects repository. The Node tests recalculate returns and independently check the rolling windows.

- `history.json.gz` contains the older candidates with usable data for at least part of a rule, including non-matches. It records financial values, dates, filing accession numbers, price estimates, splits and entries. Earlier filters such as the size floor and availability of cash growth have already been applied.
- `december.json.gz` contains the December matches before the three acquisition exclusions. It supports checking why each candidate passed. It cannot establish that every possible match was captured.
- `data.js` holds all 80 quarterly baskets, the benchmark price changes and the current list. A null sale is unresolved. An unfilled order is recorded separately.
- In the input files, `inv` means inventory, `ar` receivables, `a` total assets, `ca` current assets and `cl` current liabilities. A trailing `g` denotes growth, `mom` denotes the previous price change, and `acc` identifies the source filing. Growth and returns are decimals.

All numbers are historical estimates. The checks establish arithmetic and timing on the saved inputs. They cannot remove sampling bias or recover missing corporate actions.

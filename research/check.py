"""Rebuild the three portfolios and compare each holding with the browser data.

Run from any directory with Python 3.11+. Pass --original and the original
Stockroom equities.gz to independently recheck the final 27 periods as well.
"""
from __future__ import annotations

import argparse
import gzip
import json
from collections import defaultdict
from datetime import date, timedelta
from math import isclose, prod
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
APP = json.loads((HERE.parent / "data.js").read_text().split("=", 1)[1].strip().rstrip(";"))
NAMES = ["Inventory", "Reserves", "Receivables"]
QUARTERS = APP["quarters"]


def read(path):
    with gzip.open(path) as handle:
        return json.load(handle)


def match(row):
    """Null comparisons fail a screen. Growth rates are decimals."""
    if (row.get("cap") or 0) <= 1e9 or row.get("cashg") is None:
        return []
    cash_growth = row["cashg"]
    results = []
    if (row.get("industry") not in (None, "Healthcare")
            and (row.get("invg") or 0) > .20 and cash_growth > 0
            and (row.get("mom") or 0) > 0):
        results.append(0)
    if row["price"] > 10:
        if ((row.get("a") or 0) > 0 and (row.get("cash") or 0) / row["a"] > .2
                and cash_growth > .2 and row.get("ca") is not None
                and row.get("cl") is not None and row["ca"] > row["cl"]):
            results.append(1)
        if cash_growth > .05 and cash_growth > (row.get("arg") or 0) > .1:
            results.append(2)
    return results


def rebuild():
    books = defaultdict(lambda: [[], [], []])
    for row in read(HERE / "history.json.gz"):
        entry = date.fromisoformat(row["entry"])
        signal = date.fromisoformat(row["signal"])
        assert signal < entry < date.fromisoformat(row["exit"])
        for field in ("cash", "inv", "ar", "shares", "a", "ca", "cl"):
            if field not in row:
                continue
            filed = date.fromisoformat(row[field + "_filed"])
            period = date.fromisoformat(row[field + "_end"])
            assert period <= filed < entry - timedelta(days=6)
            assert 0 <= (signal - period).days <= 185
            if field + "_prior" in row:
                lag = (period - date.fromisoformat(row[field + "_prior"])).days
                assert 350 <= lag <= 380
        if row["purchase"] is None:
            change = "unfilled"
        elif row["sale"] is None:
            change = None
        else:
            change = round(row["sale"] * row["split"] / row["purchase"] - 1, 7)
        for idx in match(row):
            books[row["exit"]][idx].append([row["name"], change])
    for quarter in QUARTERS[:53]:
        assert books[quarter["end"]] == quarter["books"], quarter["end"]

    expected = {s["cik"]: s["rules"] for s in APP["stocks"]}
    actual = {}
    for row in read(HERE / "december.json.gz"):
        assert row["cash_filed"] <= "2026-12-23"
        if row["ticker"] and match(row):
            actual[row["cik"]] = match(row)
    assert actual == expected


def original(path):
    data = read(path)
    assert len(data["periods"]) == 27
    aliases = dict(market_cap="cap", sector="industry", assets="a",
                   last_quarter="mom", cash_growth="cashg", inventory_growth="invg",
                   receivables_growth="arg", short_assets="ca", short_liabilities="cl")
    columns = [aliases.get(c, c) for c in data["columns"]]
    bridge = {r["name"]: r for r in json.loads((HERE / "bridge.json").read_text())}
    for group, q in zip(data["periods"], QUARTERS[53:], strict=True):
        books = [[], [], []]
        for values in group["rows"]:
            row = dict(zip(columns, values, strict=True))
            if group["end"] == "2020-03-31" and row["name"] in bridge:
                mark = bridge[row["name"]]
                if row["price"] == mark["sep"] and mark["june"]:
                    row["mom"] = row["price"] / mark["june"] - 1
            for j in match(row):
                r = row["exit_return"] if row["entry"] else "unfilled"
                books[j].append([row["name"], r])
        assert q["end"] == group["end"] and q["books"] == books, q["end"]


def growth(book, missing=0.0):
    if not book:
        return 1
    amounts = []
    for _, r in book:
        if r == "unfilled":
            amounts.append(1)
        else:
            amounts.append(.999 * (1 + (missing if r is None else r)) * .999)
    return sum(amounts) / len(amounts)


def report(quarters):
    index = [1 + q["sp"] for q in quarters]
    print(f"S&P 500 {prod(index)-1:+.1%}")
    for j, name in enumerate(NAMES):
        books = [q["books"][j] for q in quarters]
        returns = [growth(b) for b in books]
        total = prod(returns)
        no_price = prod(growth(b, -.30) for b in books)
        fallback = prod(r if len(b) >= 5 else sp for b, r, sp in zip(books, returns, index))
        print(f"{name} {total-1:+.1%}   unknown exits at -30% {no_price-1:+.1%}"
              f"   index below five stocks {fallback-1:+.1%}")
        for size in (1, 4, 12, 20, 40):
            if size > len(quarters):
                continue
            gaps = [prod(returns[i:i+size]) - prod(index[i:i+size])
                    for i in range(len(quarters) - size + 1)]
            wins = sum(v > 1e-10 for v in gaps)
            print(f"  {size:2} quarters   {wins}/{len(gaps)} wins"
                  f"   median lead {100*median(gaps):+.1f} percentage points")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--original", type=Path)
    options = parser.parse_args()
    assert len(QUARTERS) == 80
    rebuild()
    if options.original:
        original(options.original)
    assert isclose(prod(1 + q["sp"] for q in QUARTERS), 7651.54 / 1335.85, rel_tol=1e-6)
    for label, rows in (("20 years", QUARTERS), ("2011 onward", QUARTERS[17:]),
                        ("2011–19", QUARTERS[17:53]), ("2020 onward", QUARTERS[53:])):
        print(label)
        report(rows)

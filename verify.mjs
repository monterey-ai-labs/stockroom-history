import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { basket, path, windows, drawdown } = require('./stats.js')
const sample = JSON.parse(
  readFileSync(new URL('./data.js', import.meta.url), 'utf8')
    .split(/^[^=]+=/)[1]
    .trim()
    .slice(0, -1),
)
const { start, quarters, stocks } = sample
function near(a, b, err = 1e-7) {
  assert.ok(Math.abs(a - b) < err, a + ' != ' + b)
}
test('all 80 quarters are consecutive and have 3 baskets', () => {
  assert.equal(start, '2006-09-30')
  assert.equal(quarters.length, 80)
  quarters.forEach((q, i) => {
    assert.equal(q.end, new Date(Date.UTC(2006, 12 + i * 3, 0)).toISOString().slice(0, 10))
    assert.equal(q.books.length, 3)
    for (const book of q.books)
      for (const [issuer, r] of book) {
        assert.ok(issuer)
        assert.ok(r === null || r === 'unfilled' || (Number.isFinite(r) && r >= -1))
      }
  })
  const full = path(quarters)
  near(full.at(-1)[3], 7651.54 / 1335.85)
  near(full[53][3], 3230.78 / 1335.85)
  near(full[69][3], 4769.83 / 1335.85)
})
test('finalists match the original experiment in January 2024 to September 2026', () => {
  const recent = path(quarters.slice(-11))
  ;[1.88235895, 1.60938506, 1.50242605, 1.60415361].forEach((v, j) => near(recent.at(-1)[j], v))
  assert.deepEqual(
    [0, 1, 2].map((j) => windows(recent, 1).filter((w) => w.gaps[j] > 0).length),
    [5, 6, 3],
  )
})
test('holding costs, unfilled purchases, and missing exits', () => {
  near(
    basket(
      [
        ['A', 0.1],
        ['B', null],
        ['C', 'unfilled'],
      ],
      -0.3,
    ),
    ((1.1 + 0.7) * 0.999 ** 2 + 1) / 3 - 1,
  )
  assert.equal(basket([]), 0)
  const full = path(quarters),
    bad = path(quarters, -0.3),
    fallback = path(quarters, 0, 5)
  quarters.forEach((q, i) =>
    q.books.forEach((book, j) => {
      assert.ok(bad[i + 1][j] <= full[i + 1][j] + 1e-10)
      if (book.length < 5) near(fallback[i + 1][j] / fallback[i][j], 1 + q.sp)
    }),
  )
  near(drawdown([[1], [2], [1.5], [3]], 0), -0.25)
})
test('each overlapping start is compared against the same index dates', () => {
  for (const size of [1, 4, 12, 20, 40]) {
    const results = windows(path(quarters), size)
    assert.equal(results.length, 81 - size)
    for (const [start, w] of results.entries()) {
      const qs = quarters.slice(start, start + size)
      const index = qs.reduce((a, q) => a * (1 + q.sp), 1)
      for (const j of [0, 1, 2]) {
        const wealth = qs.reduce((a, q) => a * (1 + basket(q.books[j])), 1)
        near(w.gaps[j], wealth - index)
      }
    }
  }
  const early = windows(path(quarters.slice(17, 53)), 4)
  assert.deepEqual(
    [0, 1, 2].map((j) => early.filter((w) => w.gaps[j] > 0).length),
    [9, 22, 28],
  )
})
test('the missing 2019 price history is filled before testing the 2020 crash', () => {
  assert.equal(quarters[53].books[0].length, 16)
  near(basket(quarters[53].books[0]), -0.17307835)
})
test('current screen matches, reported dates and rule overlap', () => {
  assert.equal(new Set(stocks.map((s) => s.cik)).size, 259)
  assert.deepEqual(
    stocks
      .filter((s) => s.rules.length === 3)
      .map((s) => s.ticker)
      .sort(),
    ['AXTI', 'CVI', 'FTNT'],
  )
  assert.deepEqual(
    [0, 1, 2].map((j) => stocks.filter((s) => s.rules.includes(j)).length),
    [33, 103, 171],
  )
  for (const s of stocks) {
    assert.ok(s.cash_filed <= '2026-12-23' && s.cash_end <= '2026-09-30' && s.cap > 1e9)
    if (s.rules.includes(0))
      assert.ok(s.invg > 0.2 && s.cashg > 0 && s.mom > 0 && s.industry !== 'Healthcare')
    if (s.rules.includes(1))
      assert.ok(s.cashg > 0.2 && s.ratio > 0.2 && s.current > 1 && s.price > 10)
    if (s.rules.includes(2)) assert.ok(s.cashg > s.arg && s.arg > 0.1 && s.price > 10)
  }
})

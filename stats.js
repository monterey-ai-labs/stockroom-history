// Returns are decimals. A missing sale is different from an unfilled purchase.
function basket(book, loss = 0) {
  let total = 0
  for (const [, r] of book) if (r !== 'unfilled') total += (1 + (r ?? loss)) * 0.999 ** 2 - 1
  return book.length ? total / book.length : 0
}
function path(quarters, loss = 0, minimum = 0) {
  const rows = [[1, 1, 1, 1]]
  for (const q of quarters) {
    const changes = [
      ...q.books.map((book) => (book.length < minimum ? q.sp : basket(book, loss))),
      q.sp,
    ]
    rows.push(rows.at(-1).map((v, j) => v * (1 + changes[j])))
  }
  return rows
}
function windows(rows, length) {
  return rows.slice(length).map((end, i) => {
    const returns = end.map((v, j) => v / rows[i][j] - 1)
    return {
      start: i,
      end: i + length,
      returns,
      gaps: returns.slice(0, 3).map((r) => r - returns[3]),
    }
  })
}
function drawdown(rows, j) {
  let high = 1,
    worst = 0
  for (const r of rows) {
    high = Math.max(high, r[j])
    worst = Math.min(worst, r[j] / high - 1)
  }
  return worst
}
if (typeof module !== 'undefined') module.exports = { basket, path, windows, drawdown }

// Turns the saved baskets in data.js into data.json, which the page draws. Run: node make.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { basket } = createRequire(import.meta.url)('./stats.js')
const text = readFileSync(new URL('./data.js', import.meta.url), 'utf8')
const { start, quarters, stocks } = JSON.parse(text.split(/^[^=]+=/)[1].trim().slice(0, -1))

const names = { FTNT: 'Fortinet', LITE: 'Lumentum', COST: 'Costco', SNDK: 'Sandisk', BE: 'Bloom Energy', FIX: 'Comfort Systems', AVGO: 'Broadcom', AMD: 'AMD', INTC: 'Intel', ORCL: 'Oracle', TXN: 'Texas Instruments', NVDA: 'Nvidia', AAPL: 'Apple', ETN: 'Eaton' }
const picks = (j) => {
  const all = stocks.filter((s) => s.rules.includes(j)).sort((a, b) => b.cap - a.cap)
  const top = all.slice(0, 5).map((s) => names[s.ticker] ?? s.name)
  return ['December picks:', `${top.slice(0, -1).join(', ')}, ${top.at(-1)} and ${all.length - 5} more.`]
}
const recheck = (rate) => ['Checked again:', `on a fuller list of companies, with dividends, a close copy of this rule made ${rate}% a year since 2011. The S&P 500 made 13.7%.`]
const ideas = [
  ['Inventory restock', 'Buy companies stocking up while their cash and share price rise', recheck('11.1'),
    'Inventory up more than 20% in a year, cash up, share price up last quarter, worth over $1 billion, not in healthcare. In the first years only one or two companies qualified at a time, and that’s when it earned its lead.'],
  ['Growing cash', 'Buy companies whose big pile of cash keeps growing', recheck('9.6'),
    'Cash above 20% of everything the company owns and up more than 20% in a year, short-term bills covered, share price over $10, worth over $1 billion.'],
  ['Cash before bills', 'Buy companies whose cash grows faster than what customers owe them', recheck('8.8'),
    'Unpaid customer bills up more than 10% in a year, cash up even more, share price over $10, worth over $1 billion.'],
].map(([name, rule, check, how], j) => ({
  name, rule, check, now: picks(j), how: [how],
  start: start.slice(0, 7), every: 4,
  dates: quarters.map((q) => q.end.slice(0, 7)),
  mine: quarters.map((q) => +basket(q.books[j]).toFixed(5)),
  index: quarters.map((q) => +q.sp.toFixed(5)),
}))
writeFileSync(new URL('./data.json', import.meta.url), JSON.stringify({
  title: 'Three stock ideas against the S&P 500 for 20 years',
  ideas,
  how: [
    'Equal amounts in every match, picked again each quarter, 0.1% per trade. Neither line includes dividends.',
    'The early data is thin, and the rules were chosen partly by looking at 2020 to 2026. In 79 cases the sale price is unknown and counted as no change. If each had lost 10%, the lead of Cash before bills would be gone.',
    'This is research, not investment advice.',
  ],
  more: ['The full method and sources', 'https://github.com/monterey-ai-labs/stockroom-history/blob/main/research/METHOD.md'],
}))

'use strict'
const $ = (id) => document.getElementById(id)
const names = ['Inventory restock', 'Cash reserves', 'Cash vs. receivables', 'S&P 500']
const short = ['Inventory', 'Reserves', 'Receivables', 'S&P 500']
const colors = ['#047956', '#b95b1e', '#6d50b2', '#253f58']
const definitions = [
  'Inventory grew more than 20% year over year, cash grew and the share price rose in the signal quarter. Excludes healthcare.',
  'Cash grew more than 20% year over year, exceeded 20% of assets and current assets exceeded current liabilities. Price above $10.',
  'Receivables grew more than 10% year over year. Cash grew more than 5% and faster than receivables. Price above $10.',
]
const escapeText = (v) =>
  String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const money = (v) => '$' + Math.round(v * 10000).toLocaleString('en-US')
const fmt = (v, dp = 1) =>
  v == null
    ? '—'
    : Math.abs(v) < 0.0005 && Math.abs(v) > 1e-10
      ? (v < 0 ? '−' : '+') + Math.abs(v * 100).toFixed(3) + '%'
      : (v > 1e-10 ? '+' : '') + (100 * v).toFixed(dp) + '%'
const signed = (v) => '<span class="' + (v > 0 ? 'pos' : 'neg') + '">' + fmt(v) + '</span>'
const pp = (v) => (v > 0 ? '+' : '') + (100 * v).toFixed(1) + ' pp'
const stamp = (d) => ['', 'Mar', 'Jun', 'Sep', 'Dec'][Number(d.slice(5, 7)) / 3] + ' ' + d.slice(0, 4)
const label = (j) =>
  '<span class="row"><i class="dot" style="--tone:' + colors[j] + '"></i>' + names[j] + '</span>'
const { quarters, stocks, start } = sample
const dates = [start, ...quarters.map((q) => q.end)]
const ranges = [
  ['20 years', 0, 80],
  ['2011–26', 17, 80],
  ['2024–26', 69, 80],
  ['2006–10', 0, 17],
  ['2011–19', 17, 53],
  ['2020–26', 53, 80],
]
const widths = [1, 4, 12, 20, 40]
let range = 0,
  period = 4,
  series = 2,
  selected = [],
  values = [],
  timeline = [],
  rolling = [],
  hover = null,
  inspecting = null
const hidden = new Set()
function controls(id, options, current, change) {
  const el = $(id)
  el.replaceChildren()
  for (const [key, title, disabled] of options) {
    const btn = document.createElement('button')
    btn.textContent = title
    btn.setAttribute('aria-pressed', key === current)
    btn.disabled = !!disabled
    btn.onclick = () => {
      change(key)
      if (!btn.isConnected) $(id).querySelector('[aria-pressed=true]')?.focus({ preventScroll: true })
    }
    el.append(btn)
  }
}
function refresh() {
  const [, a, b] = ranges[range]
  selected = quarters.slice(a, b)
  const floor = $('thin').checked ? 5 : 0
  values = path(selected, $('stress').checked ? -0.3 : 0, floor)
  timeline = dates.slice(a, b + 1)
  if (period > selected.length) period = 4
  hover = null
  inspecting = null
  rolling = windows(values, period)
  controls(
    'ranges',
    ranges.map(([name], i) => [i, name]),
    range,
    (i) => {
      range = i
      refresh()
    },
  )
  controls(
    'horizons',
    widths.map((n, i) => [n, ['3M', '1Y', '3Y', '5Y', '10Y'][i], n > selected.length]),
    period,
    (n) => {
      period = n
      refresh()
    },
  )
  controls(
    'series',
    short.slice(0, 3).map((n, i) => [i, n]),
    series,
    (n) => {
      series = n
      refresh()
    },
  )
  $('span').textContent = stamp(timeline[0]) + ' – ' + stamp(timeline.at(-1))
  $('foot').innerHTML =
    (a < 17
      ? '<b>2006–10 uses a small sample. Some quarters had no matches.</b>'
      : '<b>Equal weights · 0.1% per trade each way</b>') +
    '<span>Price returns only · Dividends excluded · Some exit prices unknown</span>'
  const wins = names.slice(0, 3).map((name, j) => {
    const count = rolling.filter((r) => r.gaps[j] > 1e-10).length
    const pct = Math.round((100 * count) / rolling.length)
    return (
      '<div class="win" style="--tone:' +
      colors[j] +
      '"><div class="winName"><span>' +
      short[j] +
      ' <small> ' +
      count +
      ' / ' +
      rolling.length +
      '</small></span><b>' +
      pct +
      '%</b></div><div class="track"><i style="width:' +
      pct +
      '%"></i></div></div>'
    )
  })
  $('wins').innerHTML = wins.join('')
  const horizon = period === 1 ? '3-month' : period / 4 + '-year'
  $('rollingNote').textContent =
    'Share of ' +
    horizon +
    ' periods ahead of the index. Start every quarter.' +
    (period > 1 ? ' Periods overlap.' : '')
  $('spreadIntro').textContent =
    names[series] +
    ' minus the S&P 500 over each ' +
    horizon +
    ' period, in percentage points. Green bars won. Rust bars lost.'
  $('breadth').textContent =
    (floor
      ? 'Index fallback counts quarters with fewer than five matches. Ties count as no win.'
      : '“Cash only” counts quarters with zero filled positions.') +
    ' Drawdowns use quarter ends. Average picks counts all matches.'
  $('score').innerHTML =
    '<thead><tr><th>Investment</th><th>Return</th><th>Annualized</th><th>Worst drawdown</th><th>Avg. picks</th><th>' +
    (floor ? 'Index fallback' : 'Cash only') +
    '</th><th>Missing exits</th></tr></thead><tbody>' +
    names
      .map((name, j) => {
        const books = selected.map((q) => q.books[j] || [])
        const picks = books.flat()
        const traded = books.filter((b) => b.length >= floor)
        const total = values.at(-1)[j]
        const cash = traded.filter((b) => !b.some(([, r]) => r !== 'unfilled')).length
        const miss = traded.flat().filter(([, r]) => r === null).length
        return (
          '<tr><td>' +
          label(j) +
          '</td><td>' +
          fmt(total - 1) +
          '</td><td>' +
          fmt(total ** (4 / selected.length) - 1) +
          '</td><td>' +
          fmt(drawdown(values, j)) +
          '</td>' +
          (j === 3
            ? '<td>—</td><td>—</td><td>—</td>'
            : '<td>' +
              (picks.length / books.length).toFixed(1) +
              '</td><td>' +
              (floor ? books.length - traded.length : cash) +
              ' / ' +
              books.length +
              '</td><td>' +
              miss +
              '</td>') +
          '</tr>'
        )
      })
      .join('') +
    '</tbody>'
  drawChart()
  drawSpread()
  calendarYears()
  sensitivity(floor)
}
function grid(id, lo, hi, count, spacing) {
  const node = $(id),
    w = node.clientWidth,
    h = node.clientHeight
  const left = 48,
    top = 11,
    bottom = h - 25,
    right = w - 12
  const dx = (right - left) / count
  const x = (i) => left + (i + spacing) * dx
  const y = (v) => bottom - ((v - lo) * (bottom - top)) / (hi - lo)
  const items = []
  const line = (x1, y1, x2, y2, style) =>
    items.push(
      '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" ' + style + '/>',
    )
  const text = (a, b, t, anchor = 'middle') =>
    items.push('<text x="' + a + '" y="' + b + '" text-anchor="' + anchor + '">' + t + '</text>')
  const mark = (v, str) => {
    line(
      left,
      y(v),
      right,
      y(v),
      v === 0 ? 'stroke="#a3b9b0"' : 'stroke="#dce4de" stroke-dasharray="4 4"',
    )
    text(left - 7, y(v) + 4, str, 'end')
  }
  const axis = (list) => {
    if (list.length === 1) {
      text(x(0), h - 5, stamp(list[0]))
      return
    }
    const n = Math.max(1, Math.min(list.length - 1, Math.floor((right - left) / 80)))
    for (let tick = 0; tick <= n; tick++) {
      const i = Math.round((tick * (list.length - 1)) / n)
      text(
        x(i),
        h - 5,
        list.length > 24 ? list[i].slice(0, 4) : stamp(list[i]),
        tick === n ? 'end' : tick === 0 ? 'start' : 'middle',
      )
    }
  }
  const show = () =>
    (node.innerHTML =
      '<svg width="100%" height="100%" viewBox="0 0 ' +
      w +
      ' ' +
      h +
      '" aria-hidden="true">' +
      items.join('') +
      '</svg>')
  return { left, right, bottom, top, x, y, dx, items, line, text, mark, axis, show }
}
function stepSize(x) {
  const p = 10 ** Math.floor(Math.log10(x))
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((v) => v * p >= x) * p
}
function drawChart() {
  const ix = hover ?? values.length - 1
  const shown = names.map((_, i) => i).filter((i) => !hidden.has(i))
  const max = Math.max(...values.flatMap((r) => shown.map((i) => r[i])))
  const step = stepSize(max / 5),
    ticks = Math.ceil(max / step)
  const g = grid('chart', 0, step * ticks, selected.length, 0)
  if (range === 0 || range === 3) {
    g.items.push(
      '<rect x="' +
        g.left +
        '" y="' +
        g.top +
        '" width="' +
        (g.x(17) - g.left) +
        '" height="' +
        (g.bottom - g.top) +
        '" fill="#f8f4e9"/>',
    )
    if (g.right > 430) g.text(g.left + 8, 27, 'Small sample', 'start')
  }
  for (let t = 0; t <= ticks; t++) g.mark(t * step, '$' + Number((t * step * 10).toFixed(2)) + 'k')
  g.axis(timeline)
  if (hover !== null)
    g.line(g.x(ix), g.top, g.x(ix), g.bottom, 'stroke="#889b96" stroke-dasharray="3 3"')
  for (const j of [...shown].reverse()) {
    const pts = values.map((r, i) => g.x(i) + ',' + g.y(r[j])).join(' ')
    g.items.push(
      '<polyline points="' +
        pts +
        '" fill="none" stroke="' +
        colors[j] +
        '" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6" ' +
        (j === 3 ? 'stroke-dasharray="6 5"' : '') +
        '/>',
    )
    g.items.push(
      '<circle cx="' +
        g.x(ix) +
        '" cy="' +
        g.y(values[ix][j]) +
        '" r="4.4" fill="' +
        colors[j] +
        '" stroke="white" stroke-width="1.4"/>',
    )
  }
  g.show()
  $('caption').innerHTML =
    '<span>' +
    stamp(timeline[ix]) +
    '</span> Tap a label to hide its line. Explore the chart by quarter.'
  if (!$('keys').childElementCount)
    names.forEach((n, j) => {
      const btn = document.createElement('button')
      btn.style.setProperty('--tone', colors[j])
      btn.className = 'key'
      btn.innerHTML = '<strong><i class="dot"></i>' + short[j] + '</strong><b></b>'
      btn.onclick = () => {
        if (hidden.has(j)) hidden.delete(j)
        else if (hidden.size < 3) hidden.add(j)
        drawChart()
      }
      $('keys').append(btn)
    })
  ;[...$('keys').children].forEach((btn, j) => {
    btn.classList.toggle('dim', hidden.has(j))
    btn.setAttribute('aria-pressed', !hidden.has(j))
    btn.lastChild.textContent = money(values[ix][j])
  })
}
function drawSpread() {
  const ix = inspecting ?? rolling.length - 1
  const gaps = rolling.map((r) => r.gaps[series])
  const step = stepSize(Math.max(0.001, ...gaps.map(Math.abs)) / 2.7)
  const hi = Math.max(step, Math.ceil(Math.max(...gaps) / step) * step)
  const lo = Math.min(-step, Math.floor(Math.min(...gaps) / step) * step)
  const g = grid('spread', lo, hi, gaps.length, 0.5)
  for (let i = Math.round(lo / step); i <= Math.round(hi / step); i++)
    g.mark(i * step, Number((i * step * 100).toFixed(2)))
  g.axis(rolling.map((r) => timeline[r.end]))
  gaps.forEach((v, i) => {
    const w = Math.max(1, g.dx * 0.8)
    g.items.push(
      '<rect x="' +
        (g.x(i) - w / 2) +
        '" y="' +
        g.y(Math.max(0, v)) +
        '" width="' +
        w +
        '" height="' +
        Math.max(1, Math.abs(g.y(v) - g.y(0))) +
        '" fill="' +
        (Math.abs(v) < 1e-10 ? '#d0d8d3' : v > 0 ? '#12845f' : '#bd5534') +
        '" opacity="' +
        (i === ix ? 1 : 0.75) +
        '" ' +
        (i === ix ? 'stroke="#133d34"' : '') +
        '/>',
    )
  })
  g.show()
  const r = rolling[ix]
  $('example').innerHTML =
    stamp(timeline[r.start]) +
    ' – ' +
    stamp(timeline[r.end]) +
    ' &nbsp; · &nbsp; ' +
    short[series] +
    ' <b>' +
    fmt(r.returns[series]) +
    '</b> &nbsp; · &nbsp; S&P 500 <b>' +
    fmt(r.returns[3]) +
    '</b> &nbsp; · &nbsp; <b>' +
    pp(r.gaps[series]) +
    '</b>'
}
function interactions(id, isBar) {
  const el = $(id)
  const last = () => (isBar ? rolling.length - 1 : values.length - 1)
  const move = (k) => {
    const n = k == null ? null : Math.min(last(), Math.max(0, k))
    if (isBar) {
      inspecting = n
      drawSpread()
    } else {
      hover = n
      drawChart()
    }
  }
  const pointer = (e) => {
    const fraction = (e.clientX - el.getBoundingClientRect().left - 48) / (el.clientWidth - 60)
    move(isBar ? Math.floor(fraction * (last() + 1)) : Math.round(fraction * last()))
  }
  el.addEventListener('pointerdown', pointer)
  el.addEventListener('pointermove', pointer)
  el.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') move(null)
  })
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') move(null)
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      move(((isBar ? inspecting : hover) ?? last()) + (e.key === 'ArrowRight' ? 1 : -1))
    }
  })
}

let filter = -1,
  page = 0
const pageSize = 12
const choice = (s, k) => k === -1 || (k === 3 ? s.rules.length === 3 : s.rules.includes(k))
function matches() {
  const term = $('search').value.toLowerCase().trim()
  return stocks.filter(
    (s) => choice(s, filter) && (s.ticker + ' ' + s.name).toLowerCase().includes(term),
  )
}
function showPicks() {
  const opts = ['All stocks', ...short.slice(0, 3), 'All three'].map((name, i) => [
    i - 1,
    name + ' · ' + stocks.filter((s) => choice(s, i - 1)).length,
  ])
  controls('filter', opts, filter, (k) => {
    page = 0
    filter = k
    showPicks()
  })
  $('asof').textContent =
    'For the Dec 31 rebalance, we used Sep 30 prices and filings indexed through Dec 23, 2026. Growth is year over year. The list excludes three companies acquired after September.'
  $('ruleNote').textContent =
    filter === -1
      ? 'Fortinet, CVR Energy and AXT met all three rules. Stocks are sorted by number of matches, then market value.'
      : filter === 3
        ? 'All three rules use cash growth, so they can flag the same event. AXT raised $600.1 million by issuing shares in April 2026.'
        : 'Market value above $1 billion. ' + definitions[filter]
  const list = matches()
  const first = page * pageSize
  const rows = list.slice(first, first + pageSize).map((s) => {
    const tags = s.rules
      .map((i) => '<span class="badge" style="--tone:' + colors[i] + '">' + short[i] + '</span>')
      .join('')
    return (
      '<tr><td><span class="symbol">' +
      escapeText(s.ticker) +
      '</span> <small>' +
      escapeText(s.name) +
      '</small></td><td>' +
      tags +
      '</td><td>' +
      fmt(s.cashg) +
      '</td><td>' +
      fmt(s.invg) +
      '</td><td>' +
      fmt(s.arg) +
      '</td><td>' +
      s.cash_end +
      '</td></tr>'
    )
  })
  $('pickTable').innerHTML = rows.length
    ? '<table><thead><tr><th>Company</th><th>Passing rules</th><th>Cash</th><th>Inventory</th><th>Receivables</th><th>Cash as of</th></tr></thead><tbody>' +
      rows.join('') +
      '</tbody></table>'
    : '<p>No matching stocks. Try another ticker or rule.</p>'
  $('pager').innerHTML =
    '<span>' +
    (list.length
      ? first + 1 + '–' + Math.min(first + pageSize, list.length) + ' of ' + list.length
      : '0 matches') +
    '</span><div><button class="outline" id="prev">Previous</button><button class="outline" id="next">Next</button></div>'
  $('prev').disabled = page === 0
  $('next').disabled = first + pageSize >= list.length
  $('prev').onclick = () => {
    page--
    showPicks()
  }
  $('next').onclick = () => {
    page++
    showPicks()
  }
  $('download').disabled = !list.length
}
function download() {
  const rows = [
    [
      'Ticker',
      'Company',
      'Rules',
      'CIK',
      'Market value USD',
      'Price Sep 30',
      'Q3 price change',
      'Cash growth',
      'Inventory growth',
      'Receivables growth',
      'Cash/assets',
      'Current ratio',
      'Cash as of',
      'Inventory as of',
      'Receivables as of',
      'Cash filing',
      'Assets as of',
      'Current assets as of',
      'Current liabilities as of',
    ],
  ]
  for (const s of matches())
    rows.push([
      s.ticker,
      s.name,
      s.rules.map((j) => names[j]).join(' / '),
      s.cik,
      s.cap,
      s.price,
      s.mom,
      s.cashg,
      s.invg,
      s.arg,
      s.ratio,
      s.current,
      s.cash_end,
      s.inv_end,
      s.ar_end,
      s.cash_filed,
      s.a_end,
      s.ca_end,
      s.cl_end,
    ])
  const quote = (v) => '"' + String(v ?? '').replaceAll('"', '""') + '"'
  const csv = rows.map((row) => row.map(quote).join(',')).join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  a.download = 'stockroom-december-2026.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1500)
}
function holdings() {
  const q = quarters[+$('period').value]
  const k = +$('portfolio').value
  const positions = q.books[k]
  const fallback = $('thin').checked && positions.length < 5
  const ret = fallback ? q.sp : basket(positions, $('stress').checked ? -0.3 : 0)
  const lines = positions.map(
    ([name, r]) =>
      '<tr><td>' +
      escapeText(name) +
      '</td><td>' +
      (r === 'unfilled' ? 'Unfilled' : r === null ? 'Unknown' : signed(r)) +
      '</td></tr>',
  )
  $('positions').innerHTML =
    '<p>' +
    positions.length +
    ' selections · ' +
    (fallback ? 'Index fallback ' : 'After costs ') +
    signed(ret) +
    ' · S&P 500 ' +
    signed(q.sp) +
    '</p>' +
    (positions.length
      ? '<div class="scroll"><table><thead><tr><th>Company</th><th>Before costs</th></tr></thead><tbody>' +
        lines.join('') +
        '</tbody></table></div>'
      : '<p>No matches with available data.</p>')
}
$('definitions').innerHTML =
  '<p>All three require market value above $1 billion.</p>' +
  definitions.map((text, i) => '<p><strong>' + names[i] + '</strong> · ' + text + '</p>').join('')
$('explain').onclick = () => $('method').showModal()
$('close').onclick = () => $('method').close()
$('thin').onchange = $('stress').onchange = () => {
  refresh()
  holdings()
}
$('search').oninput = () => {
  page = 0
  showPicks()
}
$('download').onclick = download
$('period').replaceChildren(...quarters.map((q, i) => new Option(stamp(q.end), i)).reverse())
$('portfolio').replaceChildren(...names.slice(0, 3).map((n, i) => new Option(n, i)))
$('period').onchange = $('portfolio').onchange = holdings
interactions('chart', false)
interactions('spread', true)
refresh()
showPicks()
holdings()
new ResizeObserver(() => {
  drawChart()
  drawSpread()
}).observe($('chart'))

function calendarYears() {
  const years = windows(values, 4).filter((r) => timeline[r.end].endsWith('12-31'))
  $('calendarText').textContent =
    'Each tile shows a January–December price return. Green beat the index, rust lagged. Partial years are left out.'
  const blocks = []
  for (let i = 0; i < years.length; i += 10) {
    const items = years.slice(i, i + 10)
    const hdr = items.map((r) => '<th>' + timeline[r.end].slice(0, 4) + '</th>').join('')
    const rows = names.map((name, j) => {
      const tds = items
        .map((r) => {
          const trend =
            j === 3
              ? 'neutral'
              : Math.abs(r.gaps[j]) < 1e-10
                ? 'neutral'
                : r.gaps[j] > 0
                  ? 'ahead'
                  : 'behind'
          return '<td class="' + trend + '">' + fmt(r.returns[j]) + '</td>'
        })
        .join('')
      return '<tr><th scope="row">' + short[j] + '</th>' + tds + '</tr>'
    })
    blocks.push(
      '<table><thead><tr><th>Year</th>' +
        hdr +
        '</tr></thead><tbody>' +
        rows.join('') +
        '</tbody></table>',
    )
  }
  $('calendar').innerHTML = blocks.join('')
}

// Calculate every assumption from individual positions, without replacing known outcomes.
function sensitivity(floor) {
  const tests = [0, 0.05, 0.1, 0.2, 0.3]
  const series = tests.map((loss) => path(selected, -loss, floor).at(-1))
  $('riskText').textContent =
    'Each column applies the same loss to all missing sales. Tiles show returns over the selected dates. Green beat the index (' +
    fmt(series[0][3] - 1) +
    '). A merger can also pay a premium.'
  $('risk').innerHTML =
    '<div class="scroll"><table><thead><tr><th>Loss per unknown sale</th>' +
    tests.map((v) => '<th>' + Math.round(v * 100) + '%</th>').join('') +
    '</tr></thead><tbody>' +
    short
      .slice(0, 3)
      .map(
        (n, j) =>
          '<tr><th scope="row">' +
          n +
          '</th>' +
          series
            .map(
              (v) =>
                '<td class="' +
                (Math.abs(v[j] - v[3]) < 1e-10 ? 'neutral' : v[j] > v[3] ? 'ahead' : 'behind') +
                '">' +
                fmt(v[j] - 1) +
                '</td>',
            )
            .join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table></div>'
}

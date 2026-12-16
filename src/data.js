export const rate = 300

export const pad = (n) => String(n).padStart(2, '0')
export function day(d = new Date()) {
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
}
export const date = (s) => new Date(s + 'T12:00:00')
export const move = (s, n) => {
  let d = date(s)
  d.setDate(d.getDate() + n)
  return day(d)
}
export function period(v = day(), type = 'month') {
  const d = date(v),
    y = d.getFullYear(),
    m = d.getMonth()
  if (type === 'all') return { type, from: '1900-01-01', to: '9999-12-31' }
  if (type === 'year') return { type, from: y + '-01-01', to: y + '-12-31' }
  if (type === 'today') return { type, from: v, to: v }
  return { type, from: v.slice(0, 7) + '-01', to: day(new Date(y, m + 1, 0)) }
}
export const formatted = (
  v,
  options = { day: 'numeric', month: 'short', year: 'numeric' },
) => date(v).toLocaleDateString('tr-TR', options)
export const money = (n) =>
  (n / 100).toLocaleString('tr-TR', {
    minimumFractionDigits: n % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }) + ' ₼'
export const num = (n) => n.toLocaleString('tr-TR')
export const initials = (s) =>
  s
    .trim()
    .split(/\s+/)
    .filter((x, i, a) => !i || i === a.length - 1)
    .map((x) => x[0])
    .join('')
    .toLocaleUpperCase('tr')
export const id = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-')
export const valueOf = (e) => (e.doc ? (e.price ?? e.qty * rate) : e.amount)
export const shownDate = (e, long = false) =>
  !e.date
    ? 'Tarihsiz'
    : e.date.length === 7
      ? formatted(e.date + '-01', { month: 'long', year: 'numeric' })
      : formatted(
          e.date,
          long ? { year: 'numeric', month: 'long', day: 'numeric' } : undefined,
        )
export function included(e, p) {
  if (p.type === 'all') return true
  if (!e.date) return false
  if (e.date.length === 7) {
    const m = period(e.date + '-01')
    return p.from <= m.from && p.to >= m.to
  }
  return e.date >= p.from && e.date <= p.to
}
export function pending(j) {
  if (!j.remaining) return { open: 0, partial: 0, partPaid: 0 }
  const qty = j.entry.qty,
    unit = Math.floor(j.value / qty),
    rest = j.value % qty
  const due = j.remaining
  let paid = j.value - due,
    closed = 0
  if (rest) {
    closed = Math.min(rest, Math.floor(paid / (unit + 1)))
    paid -= closed * (unit + 1)
  }
  if (closed === rest) {
    const n = Math.floor(paid / unit)
    closed += n
    paid -= n * unit
  }
  return {
    open: qty - closed,
    partial: paid ? unit + (closed < rest ? 1 : 0) - paid : 0,
    partPaid: paid,
  }
}
export function sum(entries) {
  let earned = 0,
    paid = 0,
    count = 0,
    payments = 0
  for (let e of entries)
    if (e.doc) {
      earned += valueOf(e)
      count += e.qty
    } else {
      paid += e.amount
      payments++
    }
  return { earned, paid, count, payments, balance: earned - paid }
}
export function check(raw) {
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Baku',
  }).format(new Date())
  let a = JSON.parse(raw)
  if (a.version !== 1 || !Array.isArray(a.doctors) || !Array.isArray(a.entries))
    throw Error()
  const valid = (s, n = 100) => typeof s === 'string' && s.length <= n
  const ids = new Set(),
    unique = (v) => {
      if (!v || !valid(v) || ids.has(v)) throw Error()
      ids.add(v)
      return v
    }
  const doctors = a.doctors.map((d) => {
    if (!valid(d.name, 60) || !d.name.trim() || !valid(d.clinic, 80))
      throw Error()
    return { id: unique(d.id), name: d.name, clinic: d.clinic }
  })
  const docs = new Set(ids)
  const entries = a.entries.map((e) => {
    const month =
      e.doc &&
      /^\d{4}-(0[1-9]|1[0-2])$/.test(e.date) &&
      e.date >= '1900-01' &&
      e.date <= today.slice(0, 7)
    const noDate = !e.doc && e.date === ''
    if (
      !valid(e.note, 300) ||
      !valid(e.date, 10) ||
      (!month &&
        !noDate &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(e.date) ||
          e.date < '1900-01-01' ||
          e.date > today ||
          day(date(e.date)) !== e.date))
    )
      throw Error()
    let obj = { id: unique(e.id), date: e.date, note: e.note }
    if (Number.isInteger(e.row)) obj.row = e.row
    if (e.doc && e.patient && valid(e.patient, 100)) obj.patient = e.patient
    if (e.doc && !obj.patient && e.row && e.note.startsWith('Hasta · ')) {
      obj.patient = e.note.slice(8)
      obj.note = ''
    }
    if (e.price != null) {
      if (
        !e.doc ||
        !Number.isSafeInteger(e.price) ||
        e.price < e.qty ||
        e.price > 999999999
      )
        throw Error()
      obj.price = e.price
    }
    if (e.original === e.price && e.price != null) obj.original = e.price
    if (
      e.doc &&
      docs.has(e.doc) &&
      Number.isInteger(e.qty) &&
      e.qty > 0 &&
      e.qty <= 9999 &&
      e.amount == null
    )
      return { ...obj, doc: e.doc, qty: e.qty }
    if (
      !e.doc &&
      Number.isInteger(e.amount) &&
      e.amount > 0 &&
      e.amount <= 999999999 &&
      e.qty == null
    )
      return { ...obj, amount: e.amount }
    throw Error()
  })
  return { version: 1, doctors, entries }
}
export function points(rows, p, now) {
  let lo = p.from,
    hi = p.to > now ? now : p.to
  if (p.type === 'all') {
    lo = rows.filter((x) => x.doc).at(-1)?.date || now
    if (lo.length === 7) lo += '-01'
  }
  const length = Math.round((date(hi) - date(lo)) / 86400000)
  const size =
    p.type === 'all'
      ? p.annual
        ? 4
        : 7
      : p.type === 'year'
        ? 7
        : length > 740
          ? 4
          : length > 61
            ? 7
            : 10
  let start = lo.slice(0, size),
    end = hi.slice(0, size),
    series = new Map()
  for (let t = start; t <= end;) {
    series.set(t, {
      value: 0,
      qty: 0,
      label:
        size === 4
          ? t
          : size === 7
            ? formatted(t + '-01', {
                month: 'short',
                ...(start.slice(0, 4) === end.slice(0, 4)
                  ? {}
                  : { year: '2-digit' }),
              })
            : formatted(t, { month: 'short', day: 'numeric' }),
      title:
        size === 4
          ? t
          : size === 7
            ? formatted(t + '-01', { month: 'long', year: 'numeric' })
            : formatted(t),
    })
    if (t === end) break
    if (size === 4) t = String(+t + 1)
    else if (size === 7) {
      let d = date(t + '-01')
      d.setMonth(d.getMonth() + 1)
      t = day(d).slice(0, 7)
    } else t = move(t, 1)
  }
  for (let e of rows)
    if (e.doc) {
      let item = series.get(e.date.slice(0, size))
      if (item) {
        item.value += valueOf(e)
        item.qty += e.qty
      }
    }
  return Array.from(series.values())
}
// Oldest unfinished work is settled first. The stored list is newest entry first.
// Matching the two queues independently also carries unused advances to later work.
export function allocate(entries) {
  const chronological = [...entries]
    .reverse()
    .sort((a, b) => a.date.localeCompare(b.date))
  const jobs = [],
    payments = [],
    byId = new Map(),
    byDoc = new Map()
  for (const e of chronological) {
    const value = valueOf(e)
    const item = { entry: e, value, remaining: value, links: [] }
    byId.set(e.id, item)
    if (e.doc) {
      jobs.push(item)
      if (!byDoc.has(e.doc)) byDoc.set(e.doc, [])
      byDoc.get(e.doc).push(item)
    } else payments.push(item)
  }
  let j = 0
  for (const p of payments) {
    while (p.remaining > 0 && j < jobs.length) {
      const job = jobs[j],
        amount = Math.min(job.remaining, p.remaining)
      job.links.push({ entry: p.entry, amount })
      p.links.push({ entry: job.entry, amount })
      job.remaining -= amount
      p.remaining -= amount
      if (!job.remaining) j++
    }
  }
  return { byId, byDoc }
}
export function owed(jobs = []) {
  const value = jobs.reduce((n, j) => n + j.value, 0),
    remaining = jobs.reduce((n, j) => n + j.remaining, 0)
  const teeth = jobs.reduce((n, j) => n + j.entry.qty, 0),
    open = jobs.reduce((n, j) => n + pending(j).open, 0),
    paid = value - remaining
  return {
    value,
    remaining,
    teeth,
    open,
    paid,
    closed: teeth - open,
    partial: jobs.map((j) => pending(j).partial).find(Boolean) || 0,
  }
}

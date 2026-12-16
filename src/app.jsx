import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
  useId,
} from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard,
  BriefcaseBusiness,
  UsersRound,
  Wallet,
  Settings,
  ChevronDown,
  CalendarDays,
  Plus,
  Banknote,
  ArrowRight,
  ArrowUpRight,
  TrendingUp,
  Clock3,
  Eye,
  EyeOff,
  ArrowDownLeft,
  MoreHorizontal,
  Search,
  X,
  Check,
  Download,
  Upload,
  Trash2,
  Pencil,
  ChevronRight,
  WalletCards,
  Info,
  CircleCheck,
  Minus,
  ArrowLeft,
} from 'lucide-react'
import {
  DoctorHistory,
  Outstanding,
  AllocationDetail,
  Preview,
} from './tracking'
import { cloud } from './cloud'
import { Cloud, CloudCheck, RefreshCw } from 'lucide-react'
import {
  valueOf,
  shownDate,
  included,
  allocate,
  day,
  date,
  move,
  num,
  period,
  formatted,
  money,
  initials,
  id,
  rate,
  check,
  sum,
  points,
} from './data'
const palette = [
  '#00ad91',
  '#5587f8',
  '#9369ee',
  '#ffad46',
  '#ef7d9f',
  '#40b8d0',
]
const nav = [
  ['home', 'Genel bakış', LayoutDashboard],
  ['jobs', 'İşler', BriefcaseBusiness],
  ['doctors', 'Doktorlar', UsersRound],
  ['payments', 'Ödemeler', Wallet],
]
const normalize = (s) =>
  s
    .trim()
    .replace(/^dr\.?\s+/i, '')
    .trim()
const lower = (s) =>
  s
    .toLocaleLowerCase('tr')
    .replaceAll('ı', 'i')
    .replaceAll('ə', 'e')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
function Tooth({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3.8C8.4 2.1 3.5 2 3.5 8c0 2.9 1.5 3.4 2 7.6.5 3.5 1.5 5.6 2.9 5.6 2.1 0 1-7.5 3.6-7.5s1.5 7.5 3.6 7.5c1.4 0 2.4-2.1 2.9-5.6.5-4.2 2-4.7 2-7.6 0-6-5-5.9-8.5-4.2Z" />
      <path d="M11.9 3.8l2.2.9" />
    </svg>
  )
}
function Brand() {
  return (
    <div className="brand">
      <svg width="38" height="40" viewBox="0 0 38 40" fill="none">
        <path
          fill="#00aa91"
          d="M19 4C13.1 1.9 5.1.1 2.5 8.2-.1 16 6 21.1 7.6 29.6c.8 4.3 2.7 7.6 5.3 7.6 4.8 0 2.7-13.9 6.1-13.9s1.4 13.9 6.1 13.9c2.8 0 4.5-3.1 5.5-8.6 1.7-8.6 7.4-13 4.9-20.4C32.7-.1 24.4 2 19 4Z"
        />
        <path
          d="m6.5 19.1 6.8-6.7 5.2 4.9 7.6-7.4m-5.2 0h5.2v5.3"
          stroke="white"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Dent<span>Flow</span>
    </div>
  )
}
function Avatar({ doc }) {
  const i = doc.color % 6
  return (
    <b
      className="avatar"
      style={{
        background: palette[i] + '1d',
        color: [
          '#008672',
          '#376ada',
          '#7543ca',
          '#ba6a13',
          '#c44a70',
          '#1d869e',
        ][i],
      }}
    >
      {initials(doc.name)}
    </b>
  )
}
function Button({ icon: Icon, children, primary = false, cls = '', ...props }) {
  return (
    <button
      type="button"
      className={'btn ' + (primary ? 'primary ' : '') + cls}
      {...props}
    >
      {Icon && <Icon size={18} />}
      {children}
    </button>
  )
}
function Icon({ icon: I, label, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className="icon"
      {...props}
    >
      <I size={19} />
    </button>
  )
}
function Modal({ title, onClose, children }) {
  const r = ref()
  effect(() => {
    let dialog = r.current
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      ref={r}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === r.current) onClose()
      }}
    >
      <section className="modalBody">
        <header>
          <h2>{title}</h2>
          <Icon label="Kapat" icon={X} onClick={onClose} />
        </header>
        {children}
      </section>
    </dialog>
  )
}
function PeriodPicker({ p, set, now, open }) {
  const [show, toggle] = state(false),
    r = ref()
  effect(() => {
    function out(e) {
      if (
        e.key === 'Escape' ||
        (e.type === 'pointerdown' && !r.current.contains(e.target))
      )
        toggle(false)
    }
    document.addEventListener('pointerdown', out)
    document.addEventListener('keydown', out)
    return () => {
      document.removeEventListener('pointerdown', out)
      document.removeEventListener('keydown', out)
    }
  }, [])
  const presets = [
    ['Bugün', period(now, 'today')],
    ['Bu ay', period(now)],
    ['Geçen ay', period(move(period(now).from, -1))],
    ['Bu yıl', period(now, 'year')],
    ['Geçen yıl', period(move(period(now, 'year').from, -1), 'year')],
    ['Tüm zamanlar', period(now, 'all')],
  ]
  let label =
    presets.find(([n, v]) => v.type === p.type && v.from === p.from)?.[0] ||
    (p.type === 'month'
      ? formatted(p.from, { month: 'long', year: 'numeric' })
      : p.type === 'year'
        ? p.from.slice(0, 4)
        : formatted(p.from) + ' – ' + formatted(p.to))
  return (
    <div className="picker" ref={r}>
      <Button
        icon={CalendarDays}
        aria-expanded={show}
        onClick={() => toggle(!show)}
      >
        <span>{label}</span>
        <ChevronDown size={15} />
      </Button>
      {show && (
        <div className="pop">
          {presets.map(([n, v]) => (
            <button
              key={n}
              className={label === n ? 'selected' : ''}
              onClick={() => {
                set(v)
                toggle(false)
              }}
            >
              {n}
              {label === n && <Check size={16} />}
            </button>
          ))}
          <button
            onClick={() => {
              toggle(false)
              open('range')
            }}
          >
            Tarih seç
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
function Range({ p, now, set, close }) {
  const [type, change] = state('custom'),
    [from, start] = state(p.type === 'all' ? now : p.from),
    [to, end] = state(p.to > now ? now : p.to)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        set(type === 'custom' ? { type, from, to } : period(from, type))
        close()
      }}
    >
      <div className="switch">
        {[
          ['custom', 'Tarih aralığı'],
          ['month', 'Ay'],
          ['year', 'Yıl'],
        ].map(([k, n]) => (
          <button
            type="button"
            key={k}
            onClick={() => {
              if (!from) start(now)
              change(k)
            }}
            className={type === k ? 'on' : ''}
          >
            {n}
          </button>
        ))}
      </div>
      {type === 'custom' ? (
        <>
          <label>
            Başlangıç
            <input
              required
              type="date"
              min="1900-01-01"
              max={now}
              value={from}
              onChange={(e) => start(e.target.value)}
            />
          </label>
          <label>
            Bitiş
            <input
              required
              type="date"
              min={from}
              max={now}
              value={to}
              onChange={(e) => end(e.target.value)}
            />
          </label>
        </>
      ) : (
        <div className="pair">
          {type === 'month' && (
            <label>
              Ay
              <select
                value={from.slice(5, 7)}
                onChange={(e) =>
                  start(from.slice(0, 5) + e.target.value + '-01')
                }
              >
                {Array.from({ length: 12 }, (_, i) => {
                  let v = String(i + 1).padStart(2, '0')
                  return (
                    <option
                      key={i}
                      value={v}
                      disabled={from.slice(0, 4) + '-' + v > now.slice(0, 7)}
                    >
                      {formatted('2020-' + v + '-01', { month: 'long' })}
                    </option>
                  )
                })}
              </select>
            </label>
          )}
          <label>
            Yıl
            <select
              value={from.slice(0, 4)}
              onChange={(e) => {
                let v = e.target.value + from.slice(4, 7) + '-01'
                start(v > now ? now : v)
              }}
            >
              {Array.from({ length: +now.slice(0, 4) - 1899 }, (_, i) => (
                <option key={i}>{+now.slice(0, 4) - i}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      <Button primary type="submit">
        Uygula
      </Button>
    </form>
  )
}
function curve(xy) {
  return xy.reduce((s, [x, y], i) => {
    if (i === 0) return 'M' + x + ',' + y
    const [px, py] = xy[i - 1],
      dx = (x - px) * 0.39
    return (
      s +
      ' C' +
      (px + dx) +
      ',' +
      py +
      ' ' +
      (x - dx) +
      ',' +
      y +
      ' ' +
      x +
      ',' +
      y
    )
  }, '')
}
function Mini({ values, color }) {
  const id = useId().replaceAll(':', ''),
    max = Math.max(...values, 1)
  if (values.length < 2 || !values.some(Boolean)) return null
  const xy = values.map((v, i) => [
    (i * 110) / (values.length - 1),
    47 - (v * 41) / max,
  ])
  const path = curve(xy)
  return (
    <svg className="mini" viewBox="0 0 110 52" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".23" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={path + ' L110,52 L0,52Z'} fill={'url(#' + id + ')'} />
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  )
}
function Stats({ total, stats, rows, series, open }) {
  const [hide, mask] = state(false)
  const payments = rows
    .filter((x) => !x.doc)
    .reverse()
    .map((x) => x.amount)
  const values = series.map((x) => x.value)
  return (
    <div className="stats">
      <article className="balance">
        <div className="cardname">
          <Wallet size={20} />
          {total.balance < 0 ? 'Avans bakiyesi' : 'Kalan alacak'}
          <button
            className="mask"
            title={hide ? 'Bakiyeyi göster' : 'Bakiyeyi gizle'}
            onClick={() => mask(!hide)}
          >
            {hide ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        <strong>{hide ? '••••• ₼' : money(Math.abs(total.balance))}</strong>
        <button
          className="explain"
          aria-label="Bakiye ayrıntıları"
          title="Bakiye ayrıntıları"
          onClick={() => open('balance')}
        >
          <Clock3 size={14} /> Tüm zamanlar <ChevronRight size={13} />
        </button>
      </article>
      <article>
        <div className="cardname">
          <span className="symbol">
            <TrendingUp size={19} />
          </span>
          Toplam kazanç
        </div>
        <strong>{money(stats.earned)}</strong>
        <small>
          <Tooth size={16} />
          {num(stats.count)} diş{' '}
          {stats.count * rate === stats.earned ? (
            <>
              <em>×</em> 3 ₼
            </>
          ) : (
            '· farklı ücretler'
          )}
        </small>
        <Mini values={values.slice(-32)} color="#00b492" />
      </article>
      <article className="purple">
        <div className="cardname">
          <span className="symbol">
            <WalletCards size={19} />
          </span>
          Patron ödemeleri
        </div>
        <strong>{money(stats.paid)}</strong>
        <small>
          <Banknote size={16} />
          {stats.payments} ödeme
        </small>
        <Mini
          values={payments.length > 1 ? [0, ...payments.slice(-20)] : payments}
          color="#8d66ee"
        />
      </article>
    </div>
  )
}
function NoData({ text = 'Bu dönemde henüz iş yok', sub }) {
  return (
    <div className="empty">
      <Tooth size={32} />
      <b>{text}</b>
      {sub && <p>{sub}</p>}
    </div>
  )
}
function Analysis({ series, p, set, now, rows }) {
  const [at, hover] = state(null),
    [width, w] = state(500),
    r = ref()
  effect(() => {
    if (!r.current) return
    const obs = new ResizeObserver(([e]) => w(e.contentRect.width))
    obs.observe(r.current)
    return () => obs.disconnect()
  }, [series.length])
  const peak = Math.max(...series.map((t) => t.value), 0),
    raw = Math.max(1, peak / 400),
    exp = 10 ** Math.floor(Math.log10(raw)),
    step =
      [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
        .map((n) => n * exp)
        .find((n) => n >= raw) || 10 * exp,
    limit = step * 400
  const xy = series.map((d, i) => [
    series.length === 1 ? 300 : (i / (series.length - 1)) * 600,
    178 - (d.value / limit) * 178,
  ])
  let path = curve(xy)
  const count = Math.min(
    Math.max(2, Math.floor(width / 72) + 1),
    xy.length,
    Math.floor(
      (xy.length - 1) /
        Math.max(
          1,
          Math.ceil(
            ((series[0]?.label.length > 6 ? 66 : 49) * (xy.length - 1)) / width,
          ),
        ),
    ) + 1,
  )
  const labels = new Set(
    Array.from({ length: count }, (_, i) =>
      Math.round((i * (xy.length - 1)) / Math.max(1, count - 1)),
    ),
  )
  let mark = at ?? series.findIndex((t) => t.value === peak)
  if (!xy[mark]) mark = 0
  const selected = series[mark],
    anchor = p.to > now ? now : p.to
  const current =
    p.type === 'all' && p.annual
      ? 'all'
      : p.type === 'year' || p.type === 'all'
        ? 'year'
        : 'month'
  return (
    <article className="chart">
      <header>
        <h2>Kazanç grafiği</h2>
        <div className="switch">
          {[
            ['month', 'Günlük'],
            ['year', 'Aylık'],
            ['all', 'Yıllık'],
          ].map(([k, n]) => (
            <button
              key={k}
              className={current === k && p.type !== 'custom' ? 'on' : ''}
              title={
                k === 'month'
                  ? 'Seçili ayı günlere göre göster'
                  : k === 'year'
                    ? 'Seçili yılı aylara göre göster'
                    : 'Tüm kayıtları yıllara göre göster'
              }
              onClick={() => {
                hover(null)
                set(
                  k === 'all'
                    ? { ...period(anchor, 'all'), annual: true }
                    : k === 'year' && p.type === 'all'
                      ? period(anchor, 'all')
                      : period(anchor, k),
                )
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </header>
      <div
        className="graph"
        ref={r}
        style={limit >= 100000 ? { marginLeft: 64 } : undefined}
      >
        {!peak ? (
          <NoData
            text={
              rows.some((e) => e.doc && e.date.length === 7)
                ? 'Excel’de gün bilgisi yok'
                : 'Bu dönemde henüz iş yok'
            }
            sub={
              rows.some((e) => e.doc && e.date.length === 7)
                ? 'Bu işleri görmek için Aylık görünümü seçin.'
                : null
            }
          />
        ) : (
          <>
            {Array.from({ length: 5 }, (_, i) => (
              <div className="gridline" key={i} style={{ top: i * 25 + '%' }}>
                <span>{money(Math.round(step * 100 * (4 - i)))}</span>
              </div>
            ))}
            <svg viewBox="0 0 600 178" preserveAspectRatio="none">
              <defs>
                <linearGradient id="area" x2="0" y2="1">
                  <stop stopColor="#00b998" stopOpacity=".24" />
                  <stop offset="1" stopColor="#00b998" stopOpacity=".015" />
                </linearGradient>
              </defs>
              <path
                fill="url(#area)"
                d={xy.length === 1 ? '' : path + ' L600 178 L0 178 Z'}
              />
              <path
                vectorEffect="non-scaling-stroke"
                d={path}
                stroke="#00aa8c"
                fill="none"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
            {xy.map(
              ([x], i) =>
                labels.has(i) && (
                  <span
                    key={i}
                    className="xlabel"
                    style={{ left: x / 6 + '%' }}
                  >
                    {series[i].label}
                  </span>
                ),
            )}
            <div
              className="guide"
              style={{
                left: xy[mark][0] / 6 + '%',
                top: xy[mark][1] / 1.78 + '%',
              }}
            >
              <span />
              <div
                className={
                  'tip ' +
                  (at !== null ? 'over' : '') +
                  (xy[mark][0] < 120
                    ? ' first'
                    : xy[mark][0] > 480
                      ? ' last'
                      : '')
                }
              >
                {at !== null && <small>{selected.title}</small>}
                {money(selected.value)}
                {at !== null && ' · ' + selected.qty + ' diş'}
              </div>
            </div>
            <div
              tabIndex="0"
              role="slider"
              aria-label="Kazanç grafiği"
              aria-valuemin="1"
              aria-valuemax={series.length}
              aria-valuenow={mark + 1}
              aria-valuetext={selected.title + ' ' + money(selected.value)}
              className="touch"
              onKeyDown={(e) => {
                if (['ArrowLeft', 'ArrowRight'].includes(e.key))
                  hover(
                    Math.min(
                      xy.length - 1,
                      Math.max(0, mark + (e.key === 'ArrowLeft' ? -1 : 1)),
                    ),
                  )
              }}
              onPointerMove={(e) => {
                let box = e.currentTarget.getBoundingClientRect()
                hover(
                  Math.round(
                    Math.max(
                      0,
                      Math.min(1, (e.clientX - box.left) / box.width),
                    ) *
                      (xy.length - 1),
                  ),
                )
              }}
              onPointerLeave={() => hover(null)}
              onBlur={() => hover(null)}
            />
          </>
        )}
      </div>
    </article>
  )
}
function Breakdown({ docs, stats, go, open }) {
  const active = docs.filter((d) => d.qty).sort((a, b) => b.qty - a.qty)
  let parts =
    active.length > 5
      ? [
          ...active.slice(0, 4),
          {
            name: 'Diğer',
            qty: active.slice(4).reduce((a, b) => a + b.qty, 0),
          },
        ]
      : active
  let pos = 0
  return (
    <article className="breakdown">
      <header>
        <h2>Doktor dağılımı</h2>
        <Icon
          icon={ArrowUpRight}
          label="Doktorlara git"
          onClick={() => go('doctors')}
        />
      </header>
      {!parts.length ? (
        <NoData />
      ) : (
        <div className="donutWrap">
          <div className="donut">
            <svg viewBox="0 0 120 120">
              {parts.map((d, i) => {
                const portion = (d.qty / stats.count) * 100,
                  start = pos
                pos += portion
                return (
                  <circle
                    key={i}
                    r="50"
                    cx="60"
                    cy="60"
                    pathLength="100"
                    fill="none"
                    stroke={palette[i]}
                    strokeWidth="14"
                    strokeDasharray={
                      Math.max(
                        0.08,
                        portion -
                          (parts.length === 1
                            ? 0
                            : Math.min(0.85, portion * 0.15)),
                      ) + ' 100'
                    }
                    strokeDashoffset={-start}
                  >
                    <title>
                      {d.name} · {d.qty} diş
                    </title>
                  </circle>
                )
              })}
            </svg>
            <div>
              <strong>{num(stats.count)}</strong>
              <span>Toplam diş</span>
            </div>
          </div>
          <div className="legend">
            {parts.map((d, i) => (
              <button
                key={i}
                title={
                  d.name +
                  ' · ' +
                  d.qty +
                  ' diş · ' +
                  money(
                    d.income ??
                      stats.earned -
                        active.slice(0, 4).reduce((n, d) => n + d.income, 0),
                  )
                }
                onClick={() => {
                  if (!d.id) go('doctors')
                  else open('history', d)
                }}
              >
                <i style={{ background: palette[i] }} />
                <span>
                  {d.id ? 'Dr. ' : ''}
                  {d.name}
                </span>
                <b>{d.qty}</b>
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
function Table({ rows, docs, home, go, open, page }) {
  const [limit, more] = state(20)
  return (
    <article className="tableCard">
      {home && (
        <header>
          <h2>Son hareketler</h2>
          <button className="link" onClick={() => go('all')}>
            Tümünü gör <ArrowRight size={16} />
          </button>
        </header>
      )}
      {!rows.length ? (
        <NoData
          text="Kayıt bulunamadı"
          sub="Farklı bir dönem seçebilir veya yeni kayıt ekleyebilirsiniz."
        />
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Doktor / Açıklama</th>
                <th>İşlem</th>
                <th>Tarih</th>
                <th>Diş sayısı</th>
                <th>Tutar</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, home ? 5 : limit).map((e) => {
                const d = docs.find((x) => x.id === e.doc),
                  title = d ? 'Dr. ' + d.name : 'Patron ödemesi'
                const edit = () => open('detail', e)
                return (
                  <tr key={e.id} onClick={edit}>
                    <td>
                      <div className="person">
                        {d ? (
                          <Avatar doc={d} />
                        ) : (
                          <b className="avatar bank">
                            <Wallet size={17} />
                          </b>
                        )}
                        <div>
                          {d ? (
                            <button
                              className="doctorName"
                              onClick={(ev) => {
                                ev.stopPropagation()
                                open('history', d)
                              }}
                            >
                              <b>{title}</b>
                            </button>
                          ) : (
                            <b>{title}</b>
                          )}
                          {(e.patient || e.note) && (
                            <small className="note">
                              {e.patient ? 'Hasta · ' + e.patient : e.note}
                            </small>
                          )}
                          <small className="mobile">
                            {shownDate(e)}
                            {d ? ' · ' + e.qty + ' diş' : ' · Ödeme'}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={'tag ' + (d ? '' : 'pay')}>
                        {d ? <Tooth size={14} /> : <ArrowDownLeft size={14} />}
                        {d ? 'Diş işi' : 'Ödeme'}
                      </span>
                    </td>
                    <td>{shownDate(e)}</td>
                    <td>{d ? num(e.qty) + ' diş' : '—'}</td>
                    <td className={d ? 'plus' : 'negative'}>
                      {d ? '+' : '−'}
                      {money(valueOf(e))}
                    </td>
                    <td>
                      <Icon
                        label={title + ' ayrıntıları'}
                        icon={MoreHorizontal}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!home && rows.length > limit && (
            <button className="link more" onClick={() => more(limit + 30)}>
              Daha fazla göster <ChevronDown size={15} />
            </button>
          )}
        </>
      )}
    </article>
  )
}
function DoctorList({ docs, filter, go, open }) {
  if (!docs.length)
    return (
      <article>
        <NoData
          text="Doktor bulunamadı"
          sub="Yeni bir doktor ekleyebilir veya aramanızı değiştirebilirsiniz."
        />
      </article>
    )
  return (
    <div className="docgrid">
      {docs.map((d) => (
        <article key={d.id} onClick={() => open('history', d)}>
          <header>
            <button
              className="person"
              onClick={(e) => {
                e.stopPropagation()
                open('history', d)
              }}
            >
              <Avatar doc={d} />
              <div>
                <b>Dr. {d.name}</b>
                {d.clinic && <small>{d.clinic}</small>}
              </div>
            </button>
            <Icon
              icon={MoreHorizontal}
              label="Doktoru düzenle"
              onClick={(e) => {
                e.stopPropagation()
                open('doc', d)
              }}
            />
          </header>
          <div className="docstats">
            <div>
              Diş sayısı<b>{num(d.qty)}</b>
            </div>
            <div>
              İşlerden kazanç<b>{money(d.income)}</b>
            </div>
          </div>
          <Outstanding items={d.items} compact />
          <footer>
            <button
              className="link"
              onClick={(e) => {
                e.stopPropagation()
                open('history', d)
              }}
            >
              İş geçmişi <ArrowRight size={15} />
            </button>
            <Button
              icon={Plus}
              onClick={(e) => {
                e.stopPropagation()
                open('job', null, d.id)
              }}
            >
              İş ekle
            </Button>
          </footer>
        </article>
      ))}
    </div>
  )
}
function DocInputs({ name, setName, clinic, setClinic }) {
  return (
    <>
      <label>
        Doktorun adı ve soyadı
        <input
          required
          maxLength="60"
          placeholder="Ad soyad"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        Klinik adı <span>(isteğe bağlı)</span>
        <input
          placeholder="Klinik"
          value={clinic}
          maxLength="80"
          onChange={(e) => setClinic(e.target.value)}
        />
      </label>
    </>
  )
}
function parseAmount(v) {
  if (!/^\d{1,7}([.,]\d{1,2})?$/.test(v)) return 0
  return Math.round(Number(v.replace(',', '.')) * 100)
}
function EntryForm({ type, record, db, initial, save, open, now }) {
  const isDoc = type === 'doc',
    job = type === 'job',
    payment = type === 'pay'
  const [when, setWhen] = state(
      record?.date?.length === 10 ? record.date : now,
    ),
    [amount, setAmount] = state(
      record?.amount ? String(record.amount / 100).replace('.', ',') : '',
    ),
    [qty, setQty] = state(String(record?.qty || 1)),
    [note, setNote] = state(record?.note || '')
  const [patient, setPatient] = state(record?.patient || '')
  const [doctor, select] = state(
      record?.doc || initial || (!db.doctors.length ? 'new' : ''),
    ),
    [name, setName] = state(record?.name || ''),
    [clinic, setClinic] = state(record?.clinic || ''),
    [error, err] = state('')
  const add = isDoc || (job && doctor === 'new')
  const validQty = /^[1-9]\d{0,3}$/.test(qty)
  const cents = parseAmount(amount)
  const [special, custom] = state(
    record?.price ? String(record.price / 100).replace('.', ',') : '',
  )
  const [precise, setPrecise] = state(
    !record || record.date?.length === 10 || isDoc,
  )
  const whenValue = precise ? when : record?.date
  const before = sum(db.entries.filter((e) => e.id !== record?.id)).balance
  const after = before - cents
  let preview = null
  if (payment && cents && when) {
    const pending = {
      id: record?.id || 'preview',
      date: whenValue,
      amount: cents,
    }
    preview = allocate(
      record
        ? db.entries.map((x) => (x.id === record.id ? pending : x))
        : [pending, ...db.entries],
    ).byId.get(pending.id)
  }
  function submit(e) {
    e.preventDefault()
    let doctors = db.doctors,
      doc = doctor,
      entries = db.entries
    if (add) {
      let n = normalize(name)
      if (!n) return err('Doktor adını yazın.')
      if (
        doctors.some(
          (d) =>
            d.id !== record?.id &&
            lower(d.name) === lower(n) &&
            lower(d.clinic) === lower(clinic.trim()),
        )
      )
        return err(
          'Bu doktor zaten kayıtlı. Aynı isimde farklı bir doktor için klinik bilgisi ekleyin.',
        )
      doc = isDoc && record ? record.id : id()
      const item = { id: doc, name: n, clinic: clinic.trim() }
      doctors = doctors.some((d) => d.id === doc)
        ? doctors.map((d) => (d.id === doc ? item : d))
        : [...doctors, item]
    }
    if (!isDoc) {
      if (job && (!doc || !validQty))
        return err('Doktor seçin ve 1–9999 arasında bir diş sayısı girin.')
      if (payment && !cents)
        return err('Geçerli bir tutar girin. Örneğin 125,50 ₼.')
      if (job && special && parseAmount(special) < +qty)
        return err('Özel toplamı kontrol edin.')
      let item = {
        id: record?.id || id(),
        date: whenValue,
        note: note.trim(),
        ...(job
          ? {
              doc,
              qty: +qty,
              ...(special ? { price: parseAmount(special) } : {}),
            }
          : { amount: cents }),
      }
      if (record?.row) item.row = record.row
      if (job && patient.trim()) item.patient = patient.trim()
      entries = record
        ? entries.map((x) => (x.id === record.id ? item : x))
        : [item, ...entries]
    }
    save(
      { version: 1, doctors, entries },
      record
        ? 'Değişiklikler kaydedildi'
        : isDoc
          ? 'Doktor eklendi'
          : job
            ? 'İş kaydedildi'
            : 'Ödeme kaydedildi',
      isDoc || !precise ? null : when,
    )
  }
  const used = isDoc && record && db.entries.some((x) => x.doc === record.id)
  return (
    <form onSubmit={submit}>
      {job && db.doctors.length > 0 && (
        <label>
          Doktor
          <select
            required
            value={doctor}
            onChange={(e) => select(e.target.value)}
          >
            <option value="" disabled>
              Doktor seçin
            </option>
            {db.doctors.map((d) => (
              <option key={d.id} value={d.id}>
                Dr. {d.name}
                {d.clinic ? ' · ' + d.clinic : ''}
              </option>
            ))}
            <option value="new">＋ Yeni doktor ekle</option>
          </select>
        </label>
      )}
      {add && <DocInputs {...{ name, setName, clinic, setClinic }} />}
      {job && (
        <div className="pair">
          <label>
            Diş sayısı
            <div className="counter">
              <Icon
                label="Azalt"
                icon={Minus}
                onClick={() => setQty(String(Math.max(+qty - 1, 1)))}
              />
              <input
                required
                maxLength="4"
                aria-label="Diş sayısı"
                inputMode="numeric"
                value={qty}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setQty(e.target.value.replace(/\D/g, ''))}
              />
              <Icon
                label="Artır"
                icon={Plus}
                onClick={() => setQty(String(Math.min(+qty + 1, 9999)))}
              />
            </div>
          </label>
          <label>
            İş tutarı (₼)
            <input
              inputMode="decimal"
              placeholder={validQty ? money(+qty * rate) : '3 ₼ / diş'}
              maxLength="10"
              value={special}
              onChange={(e) => custom(e.target.value)}
            />
          </label>
        </div>
      )}
      {job && (
        <p className="sub rateHint">
          Standart ücret 3 ₼ / diş. Farklı bir ücret için işin toplam tutarını
          yazın.
        </p>
      )}
      {payment && (
        <>
          <p className="sub">
            Patronunuzdan aldığınız tutar, en eski işten başlayarak dağıtılır.
            Aynı gün için önce girilen iş önceliklidir.
          </p>
          <label>
            Ödeme tutarı (₼)
            <input
              inputMode="decimal"
              placeholder="0,00"
              required
              maxLength={10}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
        </>
      )}
      {job && (
        <label>
          Hasta adı <span>(isteğe bağlı)</span>
          <input
            value={patient}
            maxLength="100"
            placeholder="Hasta adı"
            onChange={(e) => setPatient(e.target.value)}
          />
        </label>
      )}
      {!isDoc && (
        <>
          {precise ? (
            <label>
              Tarih
              <input
                type="date"
                min="1900-01-01"
                max={now}
                required
                value={when}
                onChange={(e) => setWhen(e.target.value)}
              />
            </label>
          ) : (
            <div className="summary">
              {shownDate(record)}
              <button
                type="button"
                className="link"
                onClick={() => setPrecise(true)}
              >
                Tam tarih gir
              </button>
            </div>
          )}
          <label>
            Not <span>(isteğe bağlı)</span>
            <input
              maxLength="300"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Kısa bir açıklama"
            />
          </label>
        </>
      )}
      {job && (
        <div className="summary">
          Alacağa eklenen
          <b>
            {money(
              validQty ? (special ? parseAmount(special) : +qty * rate) : 0,
            )}
          </b>
        </div>
      )}
      {payment && (
        <div className="paySummary">
          <div>
            Ödeme öncesi bakiye<b>{money(before)}</b>
          </div>
          <div>
            {after < 0 ? 'Kalan avans' : 'Kalan alacak'}
            <b>{money(Math.abs(after))}</b>
          </div>
          {after < 0 && (
            <p>Fazla ödeme avans olarak sonraki kazançlardan düşülecek.</p>
          )}
        </div>
      )}
      {preview && <Preview item={preview} docs={db.doctors} />}
      {error && <p className="error">{error}</p>}
      {used && (
        <p className="sub">
          Bu doktorun iş kayıtları var. Doktoru silmek için önce bu işleri başka
          bir doktora taşıyın veya silin.
        </p>
      )}
      <footer>
        {record && !used && (
          <Button
            icon={Trash2}
            cls="danger"
            onClick={() => open(isDoc ? 'deleteDoc' : 'delete', record)}
          >
            Sil
          </Button>
        )}
        <Button primary type="submit">
          {record
            ? 'Değişiklikleri kaydet'
            : isDoc
              ? 'Doktoru ekle'
              : job
                ? 'İşi kaydet'
                : 'Ödemeyi kaydet'}
        </Button>
      </footer>
    </form>
  )
}
function Detail({ e, item, docs, open }) {
  let d = docs.find((x) => x.id === e.doc)
  return (
    <div className="details">
      <div className="person">
        {d ? (
          <Avatar doc={d} />
        ) : (
          <b className="avatar bank">
            <Wallet size={18} />
          </b>
        )}
        <b>
          {d ? (
            <button className="doctorName" onClick={() => open('history', d)}>
              {'Dr. ' + d.name}
              <ChevronRight size={15} />
            </button>
          ) : (
            'Patron ödemesi'
          )}
        </b>
      </div>
      {d?.clinic && <p>{d.clinic}</p>}
      <div>
        Tarih<b>{shownDate(e, true)}</b>
      </div>
      {d && (
        <div>
          Diş sayısı
          <b>
            {e.qty} diş{e.price ? ' · Özel tutar' : ' × 3 ₼'}
          </b>
        </div>
      )}
      <div>
        {d ? 'Kazanç' : 'Ödeme'}
        <b>{money(valueOf(e))}</b>
      </div>
      {e.patient && <p>Hasta · {e.patient}</p>}
      {e.note && <p>{e.note}</p>}
      {e.row && <p>Excel · Hesabat, satır {e.row}</p>}
      <AllocationDetail
        {...{ item, docs }}
        onDoctor={(doc) => open('history', doc)}
      />
      {d && (
        <button
          type="button"
          className="link"
          onClick={() => open('history', d)}
        >
          Doktorun iş geçmişi <ArrowRight size={15} />
        </button>
      )}
      <footer>
        <Button icon={Trash2} cls="danger" onClick={() => open('delete', e)}>
          Sil
        </Button>
        <Button
          icon={Pencil}
          primary
          onClick={() => open(d ? 'job' : 'pay', e)}
        >
          Düzenle
        </Button>
      </footer>
    </div>
  )
}
function download(db) {
  let blob = new Blob([JSON.stringify(db, null, 2)], {
    type: 'application/json',
  })
  let a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'DentFlow-' + day() + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
function Options({ db, open, status }) {
  const file = ref(),
    [error, err] = state('')
  async function read(e) {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      const data = check(await f.text())
      open('restore', data)
    } catch {
      err('Bu dosya geçerli bir DentFlow yedeği değil.')
    }
    e.target.value = ''
  }
  return (
    <div className="options">
      <div className="summary">
        <span>
          <Tooth />
          Diş başına ücret
        </span>
        <b>3 ₼</b>
      </div>
      <h3>Firebase · {status}</h3>
      <p>Yönetici olarak giriş yaptınız. İndirilen yedek şifresizdir.</p>
      <Button icon={RefreshCw} onClick={() => cloud.sync()}>
        Şimdi eşitle
      </Button>
      <p>
        {db.doctors.length} doktor · {db.entries.length} hareket
      </p>
      <Button icon={Download} onClick={() => download(db)}>
        Yedeği indir
      </Button>
      <Button
        onClick={() =>
          cloud
            .logout()
            .catch(() => err('Çıkış yapılamadı. Bağlantınızı kontrol edin.'))
        }
      >
        Bu cihazda oturumu kapat
      </Button>
      <Button icon={Upload} onClick={() => file.current.click()}>
        Yedekten geri yükle
      </Button>
      <input
        hidden
        type="file"
        accept="application/json,.json"
        ref={file}
        onChange={read}
      />
      {error && <p className="error">{error}</p>}
    </div>
  )
}
function App({ initialData }) {
  const [status, report] = state(cloud.label)
  const [saving, setSaving] = state(false)
  const [now, time] = state(day()),
    [db, store] = state(initialData),
    [page, tab] = state('home'),
    [p, set] = state(() => period(day(), 'all')),
    [query, search] = state(''),
    [filterDoc, filter] = state(''),
    [modal, show] = state(null),
    [toast, msg] = state(''),
    [fail, failure] = state('')
  const data = db
  const home = page === 'home',
    payments = page === 'payments',
    doctors = page === 'doctors',
    jobs = page === 'jobs'
  const total = sum(data.entries)
  const rows = data.entries
    .filter((e) => included(e, p))
    .sort((a, b) => b.date.localeCompare(a.date))
  const stats = sum(rows),
    series = points(rows, p, now)
  const ledger = React.useMemo(() => allocate(data.entries), [data.entries])
  const counts = new Map(),
    incomes = new Map()
  rows.forEach((e) => {
    if (e.doc) incomes.set(e.doc, (incomes.get(e.doc) || 0) + valueOf(e))
  })
  rows.forEach((e) => {
    if (e.doc) counts.set(e.doc, (counts.get(e.doc) || 0) + e.qty)
  })
  const docs = data.doctors.map((d, i) => ({
    ...d,
    qty: counts.get(d.id) || 0,
    income: incomes.get(d.id) || 0,
    color: i,
    items: ledger.byDoc.get(d.id) || [],
  }))
  const map = new Map(docs.map((d) => [d.id, d]))
  const matches = (s) => lower(s).includes(lower(query.trim()))
  const visible = rows.filter(
    (e) =>
      !(payments && e.doc) &&
      !(jobs && !e.doc) &&
      (!filterDoc || filterDoc === e.doc) &&
      matches(
        [
          e.note,
          e.patient,
          e.doc
            ? 'Dr. ' + map.get(e.doc).name + ' ' + map.get(e.doc).clinic
            : 'Patron ödemesi',
        ].join(' '),
      ),
  )
  const filtered = sum(visible)
  const visibleDocs = docs.filter((d) =>
    matches('Dr. ' + d.name + ' ' + d.clinic),
  )
  const go = (k) => {
    search('')
    filter('')
    tab(k)
    window.scrollTo(0, 0)
  }
  function open(type, record = null, initial = '') {
    failure('')
    show({ type, record, initial })
  }
  const close = () => {
    if (saving) return
    show(null)
    failure('')
  }
  const { type, record, initial } = modal || {}
  const title = {
    history: 'Doktor ayrıntıları',
    balance: 'Bakiye ayrıntıları',
    doc: record ? 'Doktoru düzenle' : 'Doktor ekle',
    pay: record ? 'Patron ödemesini düzenle' : 'Patron ödemesi ekle',
    job: record ? 'İşi düzenle' : 'İş ekle',
    options: 'Ayarlar ve yedekleme',
    range: 'Dönem seç',
    delete: 'Kaydı sil',
    deleteDoc: 'Doktoru sil',
    detail: record?.doc ? 'İş ayrıntıları' : 'Patron ödemesi',
    restore: 'Yedeği geri yükle',
  }[type]
  async function save(next, message, when) {
    if (saving) return
    setSaving(true)
    try {
      await cloud.save(next)
    } catch (e) {
      const errors = {
        full: 'Defter boyut sınırına ulaştı. Yedek alın.',
        conflict:
          'Başka bir cihazda değişiklik yapıldı. Bu kayıt gönderilmedi. Pencereyi kapatıp Ayarlar’dan eşitleyin ve tekrar deneyin.',
        invalid: 'Kayıt bilgilerini kontrol edin.',
      }
      return failure(
        errors[e.message] ||
          'Kaydedilemedi. Bağlantıyı kontrol edip tekrar deneyin.',
      )
    } finally {
      setSaving(false)
    }
    store(next)
    close()
    msg(message)
    if (type === 'restore') {
      go('home')
      set(period(now))
    } else {
      if (when && (when < p.from || when > p.to)) set(period(when))
      if (type === 'deleteDoc' || ['job', 'pay', 'doc'].includes(type)) {
        filter('')
        search('')
      }
    }
  }
  function confirm() {
    if (type === 'restore') save(record, 'Yedek geri yüklendi')
    if (type === 'delete')
      save(
        { ...db, entries: db.entries.filter((x) => x.id !== record.id) },
        'Kayıt silindi',
      )
    if (type === 'deleteDoc')
      save(
        { ...db, doctors: db.doctors.filter((x) => x.id !== record.id) },
        'Doktor silindi',
      )
  }
  effect(() => {
    if (toast) {
      let t = setTimeout(() => msg(''), 2900)
      return () => clearTimeout(t)
    }
  }, [toast])
  effect(() => {
    return cloud.listen(report, (next) => {
      store(next)
      close()
      filter('')
      msg('Defter güncellendi')
    })
  }, [])
  effect(() => {
    const timer = setInterval(() => time(day()), 30000)
    return () => clearInterval(timer)
  }, [])
  return (
    <>
      <div className="top">
        <div className="wrap">
          <button className="logo" onClick={() => go('home')}>
            <Brand />
          </button>
          <nav>
            {nav.map(([k, n, I]) => (
              <button
                key={k}
                aria-current={page === k ? 'page' : undefined}
                onClick={() => {
                  go(k)
                  if (k === 'payments' && data.entries.some((e) => !e.date))
                    set(period(now, 'all'))
                }}
              >
                <I size={18} />
                {n}
              </button>
            ))}
          </nav>
          <div className="tools">
            <button
              className={
                'cloudStatus ' + (status === 'Eşitlendi' ? 'good' : '')
              }
              onClick={() => open('options')}
            >
              {status === 'Eşitlendi' ? (
                <CloudCheck size={17} />
              ) : (
                <Cloud size={17} />
              )}
              {status}
            </button>
            <Icon
              label="Ayarlar"
              icon={Settings}
              onClick={() => open('options')}
            />
            <div className="divider" />
            <button
              className="profile"
              title="Diş teknisyeni · Ayarlar"
              onClick={() => open('options')}
            >
              DT
            </button>
          </div>
        </div>
      </div>
      <main className="wrap">
        <div className="title">
          <h1>
            {page === 'payments' ? (
              'Patron ödemeleri'
            ) : page === 'all' ? (
              <>
                <Icon
                  icon={ArrowLeft}
                  label="Genel bakışa dön"
                  onClick={() => go('home')}
                />
                Tüm hareketler
              </>
            ) : (
              nav.find((n) => n[0] === page)?.[1]
            )}
          </h1>
          <div className="actions">
            <PeriodPicker {...{ p, set, now, open }} />
            {(home || payments || page === 'all') && (
              <Button
                icon={Wallet}
                primary={payments}
                onClick={() => open('pay')}
              >
                Ödeme ekle
              </Button>
            )}
            {!payments && (
              <Button
                icon={Plus}
                primary
                onClick={() => open(doctors ? 'doc' : 'job', null, filterDoc)}
              >
                {doctors ? 'Doktor ekle' : 'İş ekle'}
              </Button>
            )}
          </div>
        </div>
        {data.entries.some((e) => e.date.length < 10) && (
          <div className="importHint">
            <Info size={15} />
            <span>
              Excel’de işlerin yalnızca ayı biliniyor. Tarihsiz ödemeler “Tüm
              zamanlar” seçildiğinde görünür.
            </span>
            <button
              className="link"
              onClick={() => {
                go('payments')
                set(period(now, 'all'))
              }}
            >
              Ödemeleri gör
            </button>
          </div>
        )}
        {home ? (
          <>
            <Stats {...{ total, stats, rows, series, open }} />
            <div className="charts">
              <Analysis {...{ p, set, now, series, rows }} />
              <Breakdown {...{ docs, stats, go, open }} />
            </div>
            <Table {...{ rows, docs, home, go, open, page }} />
          </>
        ) : (
          <>
            <div className="filters">
              <label className="search">
                <Search size={17} />
                <input
                  aria-label="Ara"
                  placeholder={
                    doctors
                      ? 'Doktor veya klinik ara'
                      : payments
                        ? 'Ödeme notu ara'
                        : 'Doktor, hasta veya not ara'
                  }
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              {!doctors && !payments && (
                <select
                  aria-label="Doktor filtresi"
                  value={filterDoc}
                  onChange={(e) => filter(e.target.value)}
                >
                  <option value="">Tüm doktorlar</option>
                  {docs.map((d) => (
                    <option key={d.id} value={d.id}>
                      Dr. {d.name}
                      {d.clinic ? ' · ' + d.clinic : ''}
                    </option>
                  ))}
                </select>
              )}
              <div className="results">
                {doctors
                  ? visibleDocs.length + ' doktor'
                  : visible.length +
                    (jobs ? ' iş' : payments ? ' ödeme' : ' hareket')}
                {!payments && (
                  <>
                    {' '}
                    ·{' '}
                    {num(
                      doctors
                        ? visibleDocs.reduce((a, d) => a + d.qty, 0)
                        : filtered.count,
                    )}{' '}
                    diş
                  </>
                )}
                <b>
                  {doctors
                    ? money(visibleDocs.reduce((a, d) => a + d.income, 0))
                    : payments
                      ? money(filtered.paid)
                      : jobs
                        ? money(filtered.earned)
                        : 'Net ' + money(filtered.balance)}
                </b>
              </div>
            </div>
            {doctors ? (
              <>
                <p className="fifoHint">
                  <Info size={16} />
                  Diş sayısı ve kazanç seçili dönemi gösterir. Kalan dişler tüm
                  dönemleri kapsar. Patron ödemeleri önce en eski işlerden
                  düşülür.
                </p>
                <DoctorList docs={visibleDocs} {...{ go, filter, open }} />
              </>
            ) : (
              <Table
                key={page + query + filterDoc + p.from + p.to}
                rows={visible}
                {...{ docs, home, go, open, page }}
              />
            )}
          </>
        )}
        <div className="foot">
          <span>
            <Cloud size={16} /> Firebase · {status}
          </span>
          <button className="link" onClick={() => download(db)}>
            <Download size={14} /> Yedek al
          </button>
        </div>
      </main>
      {modal && (
        <Modal key={type} title={title} onClose={close}>
          {['job', 'doc', 'pay'].includes(type) && (
            <EntryForm
              {...{ type, record, initial, save, open, now }}
              db={db}
            />
          )}
          {type === 'history' && (
            <DoctorHistory doc={record} {...{ p, open }} />
          )}
          {type === 'detail' && (
            <Detail
              e={record}
              item={ledger.byId.get(record.id)}
              {...{ docs, open }}
            />
          )}
          {type === 'balance' && (
            <div className="details">
              <p>
                Tüm zamanlar · Standart ücret diş başına 3 ₼. Özel tutarlı işler
                kendi bedeliyle hesaplanır. Patronunuzun ödemeleri biriken
                toplamdan düşülür.
              </p>
              <div>
                Yapılan diş<b>{num(total.count)} diş</b>
              </div>
              <div>
                Toplam kazanç<b>{money(total.earned)}</b>
              </div>
              <div>
                Patronun ödediği<b>−{money(total.paid)}</b>
              </div>
              <div className="summary">
                {total.balance < 0 ? 'Avans bakiyesi' : 'Kalan alacak'}
                <b>{money(Math.abs(total.balance))}</b>
              </div>
              <Button
                primary
                onClick={() => {
                  close()
                  go('all')
                  set(period(now, 'all'))
                }}
              >
                Tüm hareketleri gör
              </Button>
            </div>
          )}
          {type === 'options' && <Options {...{ open, status }} db={db} />}
          {type === 'range' && <Range {...{ p, now, set, close }} />}
          {['delete', 'deleteDoc', 'restore'].includes(type) && (
            <div className="confirm">
              {type === 'restore' && (
                <>
                  <p>
                    Yedekte {record.doctors.length} doktor ve{' '}
                    {record.entries.length} hareket var. Mevcut kayıtlarınız bu
                    yedekle değiştirilecek.
                  </p>
                  {db && (
                    <button className="link" onClick={() => download(db)}>
                      <Download size={16} /> Önce mevcut yedeği indir
                    </button>
                  )}
                </>
              )}
              {type === 'delete' && (
                <p>
                  {shownDate(record)} tarihli{' '}
                  {record.doc
                    ? money(valueOf(record)) + ' tutarındaki iş'
                    : money(record.amount) + ' tutarındaki ödeme'}{' '}
                  silinecek ve bakiyeniz güncellenecek. Bu işlem geri alınamaz.
                </p>
              )}
              {type === 'deleteDoc' && (
                <p>
                  Dr. {record.name} doktor listesinden silinecek. Bu işlem geri
                  alınamaz.
                </p>
              )}
              <footer>
                <Button onClick={close}>Vazgeç</Button>
                <Button
                  primary
                  cls={type.startsWith('delete') ? 'red' : ''}
                  onClick={confirm}
                >
                  {type === 'restore' ? 'Geri yükle' : 'Sil'}
                </Button>
              </footer>
            </div>
          )}
          {saving && <p>Kaydediliyor…</p>}
          {fail && (
            <p role="alert" className="error">
              {fail}
            </p>
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <CircleCheck size={19} />
          {toast}
        </div>
      )}
    </>
  )
}
// Discard fragments from bookmarks created before the admin login was added.
if (location.hash) history.replaceState(null, '', '/')

function Start() {
  const [data, init] = state(null)
  const [status, setStatus] = state('loading')
  const [visible, show] = state(false)

  async function start(credentials) {
    setStatus(credentials ? 'submitting' : 'loading')
    try {
      init(await cloud.start(credentials))
    } catch (e) {
      if (e.message === 'access') setStatus(credentials ? 'invalid' : 'login')
      else if (e.message === 'limited') setStatus('limited')
      else setStatus(e.message === 'config' ? 'config' : 'offline')
    }
  }

  effect(() => {
    start()
  }, [])
  if (data) return <App initialData={data} />
  const loading = status === 'loading'
  const submitting = status === 'submitting'
  const failed = status === 'offline' || status === 'config'
  function submit(e) {
    e.preventDefault()
    if (submitting) return
    const fields = new FormData(e.currentTarget)
    start({ email: fields.get('email'), password: fields.get('password') })
  }
  return (
    <main className="opening">
      <article className="welcome">
        <div className="cover">
          <Brand />
        </div>
        <div className="accessBody">
          <h1>
            {loading
              ? 'Defter açılıyor…'
              : failed
                ? 'Bağlantı kurulamadı'
                : 'Yönetici girişi'}
          </h1>
          {loading ? (
            <p>Oturum kontrol ediliyor.</p>
          ) : failed ? (
            <>
              <p>
                {status === 'config'
                  ? 'Vercel ortam değişkenlerini kontrol edin.'
                  : 'İnternet bağlantısını ve Firebase ayarlarını kontrol edin.'}
              </p>
              <Button onClick={() => start()} primary>
                Tekrar dene
              </Button>
            </>
          ) : (
            <form onSubmit={submit} method="post">
              <label>
                E-posta
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="username"
                  autoCapitalize="none"
                  placeholder="E-posta adresiniz"
                />
              </label>
              <div>
                <label htmlFor="password">Şifre</label>
                <div className="passfield">
                  <input
                    id="password"
                    name="password"
                    required
                    type={visible ? 'text' : 'password'}
                    autoComplete="current-password"
                    maxLength={512}
                    placeholder="Şifreniz"
                  />
                  <Icon
                    label={visible ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    icon={visible ? EyeOff : Eye}
                    onClick={() => show(!visible)}
                  />
                </div>
              </div>
              {status === 'invalid' && (
                <p role="alert" className="error">
                  E-posta veya şifre hatalı.
                </p>
              )}
              {status === 'limited' && (
                <p role="alert" className="error">
                  Çok fazla deneme yapıldı. Bir dakika sonra tekrar deneyin.
                </p>
              )}
              <Button type="submit" primary disabled={submitting}>
                {submitting ? 'Giriş yapılıyor…' : 'Giriş yap'}
                <ArrowRight size={17} />
              </Button>
            </form>
          )}
        </div>
      </article>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<Start />)

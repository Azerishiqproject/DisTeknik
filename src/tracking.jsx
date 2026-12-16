import React, { useState as state } from 'react'
import { ChevronDown, ChevronRight, ArrowRight } from 'lucide-react'
import {
  money,
  num,
  formatted,
  owed,
  shownDate,
  pending,
  included,
} from './data'
const fmt = (v) =>
  formatted(v, { day: 'numeric', month: 'short', year: 'numeric' })
export function Outstanding({ items = [], compact = false }) {
  const a = owed(items)
  return (
    <div className={'outstanding ' + (a.remaining ? '' : 'settled')}>
      <div>
        <span>{compact ? 'Kalan diş' : 'Ödemesi beklenen'}</span>
        <b>
          {num(a.open)} diş · {money(a.remaining)}
        </b>
      </div>
      {!!a.partial && (
        <small>1 diş kısmen ödendi. Bu dişten kalan {money(a.partial)}.</small>
      )}
    </div>
  )
}
function PaymentsForJob({ item }) {
  return (
    <div className="links">
      {!item.links.length && <p>Bu iş için henüz ödeme ayrılmadı.</p>}
      {item.links.map(({ entry, amount }) => (
        <div key={entry.id}>
          <span>
            {shownDate(entry)} ·{' '}
            {entry.date && entry.date < item.entry.date
              ? 'Avans'
              : 'Patron ödemesi'}
          </span>
          <b>{money(amount)}</b>
        </div>
      ))}
      {!!item.remaining && (
        <div>
          <span>Bu işten kalan</span>
          <b>
            {num(pending(item).open)} diş · {money(item.remaining)}
          </b>
        </div>
      )}
      {!!pending(item).partial && (
        <small>
          Bir diş için {money(pending(item).partPaid)} ödendi,{' '}
          {money(pending(item).partial)} kaldı.
        </small>
      )}
    </div>
  )
}
export function AllocationDetail({ item, docs, onDoctor }) {
  if (!item) return null
  const job = !!item.entry.doc
  return (
    <section className="distribution">
      <h3>{job ? 'Bu işe ayrılan ödemeler' : 'Ödemenin dağılımı'}</h3>
      {job ? (
        <PaymentsForJob item={item} />
      ) : (
        <>
          {item.links.map(({ entry, amount }) => {
            const doc = docs.find((d) => d.id === entry.doc)
            return (
              <button
                type="button"
                key={entry.id}
                className="split"
                onClick={() => onDoctor(doc)}
              >
                <span>
                  Dr. {doc.name}
                  <small>
                    {shownDate(entry)} · {entry.qty} dişlik iş
                  </small>
                </span>
                <b>{money(amount)}</b>
                <ChevronRight size={16} />
              </button>
            )
          })}
          {!!item.remaining && (
            <div className="advance">
              <span>Sonraki işlere kalan avans</span>
              <b>{money(item.remaining)}</b>
            </div>
          )}
        </>
      )}
    </section>
  )
}
export function Preview({ item, docs }) {
  const parts = new Map()
  for (const { entry, amount } of item.links)
    parts.set(entry.doc, (parts.get(entry.doc) || 0) + amount)
  return (
    <div className="distribution preview">
      <h3>Ödemenin dağılımı</h3>
      {[...parts].map(([id, amount]) => (
        <div key={id}>
          <span>Dr. {docs.find((d) => d.id === id)?.name}</span>
          <b>{money(amount)}</b>
        </div>
      ))}
      {!!item.remaining && (
        <div>
          <span>Avans</span>
          <b>{money(item.remaining)}</b>
        </div>
      )}
    </div>
  )
}
export function DoctorHistory({ doc, p, open }) {
  const [all, toggle] = state(true),
    [max, more] = state(20)
  const history = [...doc.items]
    .reverse()
    .filter((j) => all || included(j.entry, p))
  const a = owed(history)
  const label = all ? 'Tüm zamanlar' : fmt(p.from) + ' – ' + fmt(p.to)
  return (
    <div className="history">
      <div className="doc-head">
        <div>
          <h3>Dr. {doc.name}</h3>
          {doc.clinic && <small>{doc.clinic}</small>}
        </div>
        <button className="link" onClick={() => open('doc', doc)}>
          Düzenle
        </button>
      </div>
      {p.type !== 'all' && (
        <div className="switch">
          <button className={all ? 'on' : ''} onClick={() => toggle(true)}>
            Tüm zamanlar
          </button>
          <button className={!all ? 'on' : ''} onClick={() => toggle(false)}>
            Seçili dönem
          </button>
        </div>
      )}
      {!all && <small>{label}</small>}
      <div className="historyStats">
        <div>
          Yapılan iş
          <b>
            {history.length} iş · {num(a.teeth)} diş
          </b>
        </div>
        <div>
          Kazanç<b>{money(a.value)}</b>
        </div>
        <div>
          Patron ödemesi<b>{money(a.paid)}</b>
        </div>
      </div>
      <Outstanding items={history} />
      <p className="explanation">
        Patron ödemeleri tüm doktorların işleri arasında en eski işten
        başlayarak dağıtılır. Kalan diş ve tutarlar bugünkü durumu gösterir.
      </p>
      <h3>İş geçmişi</h3>
      {!history.length && <p>Bu dönemde iş kaydı yok.</p>}
      <div className="historyList">
        {history.slice(0, max).map((item) => {
          const { entry: e, remaining: r, value } = item
          return (
            <details key={e.id}>
              <summary>
                <div>
                  <b>{shownDate(e)}</b>
                  {e.patient && <small>Hasta · {e.patient}</small>}
                  <small>
                    {e.qty} diş · {money(value)}
                  </small>
                </div>
                <div className="right">
                  <span className={'status ' + (r ? 'pending' : '')}>
                    {!r ? 'Ödendi' : r === value ? 'Bekliyor' : 'Kısmi ödeme'}
                  </span>
                  <small>
                    {r
                      ? num(pending(item).open) + ' diş · ' + money(r)
                      : num(e.qty) + ' diş ödendi'}
                  </small>
                </div>
                <ChevronDown size={16} />
              </summary>
              {e.note && <p>{e.note}</p>}
              <PaymentsForJob item={item} />
              <button className="link" onClick={() => open('detail', e)}>
                İş ayrıntıları <ArrowRight size={14} />
              </button>
            </details>
          )
        })}
      </div>
      {history.length > max && (
        <button className="link" onClick={() => more(max + 20)}>
          Daha fazla göster
        </button>
      )}
      <button
        type="button"
        className="btn primary"
        onClick={() => open('job', null, doc.id)}
      >
        Bu doktora iş ekle
      </button>
    </div>
  )
}

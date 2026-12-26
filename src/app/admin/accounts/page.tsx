'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { SERVICES } from '@/lib/services'
import { AccountBooking, CATEGORIES, Direction, EQUIPMENT, EXPENSES, METHODS, Tracking, Transaction, TxnStatus, brandsFor, expenseType, groupEntries, joinItem, splitItem, totals } from '@/lib/accounts'

const GREEN = 'var(--a-green)', RED = 'var(--a-red)', GOLD = 'var(--a-gold-text)', MUTED = 'var(--a-muted)'

async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession()
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${session?.access_token ?? ''}`,
  }
}

const rupees = (n: number) => `${n < 0 ? '-' : ''}₹${Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
const dateText = (s: string) => new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

type Period = 'month' | 'last' | 'fy' | 'all'
const PERIODS: { key: Period; label: string }[] = [
  { key: 'month', label: 'This Month' }, { key: 'last', label: 'Last Month' }, { key: 'fy', label: 'Financial Year' }, { key: 'all', label: 'All Time' },
]

/** First and last day of a period. The financial year runs April to March. */
function range(p: Period): [string, string] {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth()
  if (p === 'month') return [isoDate(new Date(y, m, 1)), isoDate(new Date(y, m + 1, 0))]
  if (p === 'last')  return [isoDate(new Date(y, m - 1, 1)), isoDate(new Date(y, m, 0))]
  if (p === 'fy')    { const s = m >= 3 ? y : y - 1; return [`${s}-04-01`, `${s + 1}-03-31`] }
  return ['0000-01-01', '9999-12-31']
}

const emptyForm = () => ({
  direction: 'in' as Direction, status: 'paid' as TxnStatus, amount: '', txn_date: isoDate(new Date()),
  category: CATEGORIES.in[0], service: 'weddings', party: '', method: 'UPI', reference: '', notes: '', booking_id: '', brand: '', model: '',
})

const inputStyle: React.CSSProperties = { width: '100%', boxSizing: 'border-box', background: 'var(--a-surface)', border: '1px solid var(--a-border)', borderRadius: 6, padding: '10px 12px', color: 'var(--a-text)', fontSize: 15, outline: 'none', colorScheme: 'light' }
const labelStyle: React.CSSProperties = { display: 'block', fontSize: 14, letterSpacing: 0.5, textTransform: 'uppercase', color: MUTED, marginBottom: 6 }
const panel: React.CSSProperties = { background: 'var(--a-surface)', border: '1px solid var(--a-border)', borderRadius: 8 }
const heading: React.CSSProperties = { fontSize: 14, letterSpacing: 1, textTransform: 'uppercase', color: MUTED, marginBottom: 12, fontWeight: 400 }
const smallButton: React.CSSProperties = { background: 'var(--a-soft)', border: 'none', borderRadius: 4, padding: '6px 12px', color: 'var(--a-text-2)', fontSize: 14 }
const cell: React.CSSProperties = { padding: '10px 14px', textAlign: 'right', whiteSpace: 'nowrap' }

function filterButton(on: boolean): React.CSSProperties {
  return { fontSize: 14, letterSpacing: 1, padding: '8px 14px', borderRadius: 6, border: 'none', background: on ? 'var(--a-primary)' : 'var(--a-soft)', color: on ? 'var(--a-on-primary)' : 'var(--a-text-2)', fontWeight: on ? 600 : 400 }
}

export default function AccountsPage() {
  const [rows, setRows]         = useState<Transaction[]>([])
  const [bookings, setBookings] = useState<AccountBooking[]>([])
  const [state, setState]       = useState<'loading' | 'ready' | 'setup' | 'error'>('loading')
  const [period, setPeriod]     = useState<Period>('month')
  const [show, setShow]         = useState<'all' | Direction | 'pending'>('all')
  const [search, setSearch]     = useState('')
  const [form, setForm]         = useState(emptyForm)
  const [editing, setEditing]   = useState<Transaction | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [busy, setBusy]         = useState(false)
  const [openKey, setOpenKey]   = useState('')

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/accounts', { headers: await authHeaders(), cache: 'no-store' })
      const d = await res.json()
      if (d.setup) { setState('setup'); return }
      if (!d.success) throw new Error(d.message || d.error)
      setRows(d.transactions)
      setBookings(d.bookings)
      setState('ready')
    } catch (err) {
      setState('error')
      toast.error(err instanceof Error ? err.message : 'Could not load accounts')
    }
  }, [])
  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!formOpen) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setFormOpen(false) }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [formOpen])

  const bookingName = useCallback((id: string | null) => bookings.find(b => b.id === id)?.couple_name ?? '', [bookings])

  const inPeriod = useMemo(() => {
    const [from, to] = range(period)
    return rows.filter(r => r.txn_date >= from && r.txn_date <= to)
  }, [rows, period])
  const sum = totals(inPeriod)
  const due = totals(rows) // money still due is shown for all dates, so nothing old is missed

  const listed = (show === 'pending' ? rows.filter(r => r.status === 'pending') : inPeriod.filter(r => show === 'all' || r.direction === show))
    .filter(r => {
      const q = search.trim().toLowerCase()
      return !q || [r.party, r.category, r.reference, r.notes, bookingName(r.booking_id)].some(v => v.toLowerCase().includes(q))
    })

  // Cards are chosen by the filters above, but each one always tracks its full history
  const groups = useMemo(() => groupEntries(rows, bookings), [rows, bookings])
  const listedIds = new Set(listed.map(r => r.id))
  const shownGroups = groups.filter(g => g.rows.some(r => listedIds.has(r.id)))

  const months = useMemo(() => {
    const by = new Map<string, Transaction[]>()
    inPeriod.forEach(r => { const k = r.txn_date.slice(0, 7); by.set(k, [...(by.get(k) ?? []), r]) })
    return [...by].sort((a, b) => b[0].localeCompare(a[0])).map(([k, list]) => ({ key: k, name: new Date(k + '-01T00:00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), sub: '', ...totals(list) }))
  }, [inPeriod])

  // Where the money went in this period, biggest first
  const spending = useMemo(() => {
    const paid = inPeriod.filter(r => r.direction === 'out' && r.status === 'paid')
    return Object.keys(EXPENSES).map(type => {
      const list = paid.filter(r => expenseType(r.category) === type)
      const items = [...new Set(list.map(r => r.category))].map(name => ({ name, value: totals(list.filter(r => r.category === name)).spent })).sort((a, b) => b.value - a.value)
      return { type, value: totals(list).spent, items }
    }).filter(x => x.value > 0).sort((a, b) => b.value - a.value)
  }, [inPeriod])

  const set = (patch: Partial<ReturnType<typeof emptyForm>>) => setForm(f => ({ ...f, ...patch }))
  const openNew = (direction: Direction, g?: Tracking<Transaction>) => {
    setEditing(null)
    const last = g?.rows[g.rows.length - 1]
    const equipment = g?.key === 'equipment'
    setForm({
      ...emptyForm(), direction, service: direction === 'in' ? 'weddings' : '',
      category: direction === 'in' && g?.rows.some(r => r.category === 'Booking Advance') ? 'Part Payment' : equipment ? EXPENSES[EQUIPMENT][0] : CATEGORIES[direction][0],
      ...(g && { booking_id: g.booking_id ?? '', service: last?.service ?? '', party: g.key.startsWith('p:') ? g.name : direction === 'in' ? g.rows.find(r => r.direction === 'in')?.party ?? '' : '' }),
    })
    setFormOpen(true)
  }
  const openEdit = (r: Transaction) => {
    setEditing(r)
    setForm({ direction: r.direction, status: r.status, amount: String(r.amount), txn_date: r.txn_date, category: r.category, service: r.service, party: r.party, method: r.method, reference: r.reference, booking_id: r.booking_id ?? '', ...splitItem(r.direction === 'out' ? r.category : '', r.notes) })
    setFormOpen(true)
  }

  const send = async (url: string, method: string, body: unknown, done: string) => {
    setBusy(true)
    try {
      const res = await fetch(url, { method, headers: await authHeaders(), body: body ? JSON.stringify(body) : undefined })
      const d = await res.json()
      if (!d.success) throw new Error(d.message || d.error)
      toast.success(done)
      await load()
      return true
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong')
      return false
    } finally { setBusy(false) }
  }

  const type = expenseType(form.category)
  const buying = form.direction === 'out' && type === EQUIPMENT
  const brands = brandsFor(form.category)
  const pickCategory = (category: string) => set({ category, brand: brandsFor(category).includes(form.brand) ? form.brand : '' })

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const { brand, model, ...entry } = form
    const body = { ...entry, notes: buying ? joinItem(brand, model, form.notes) : form.notes }
    const ok = await send(editing ? `/api/accounts/${editing.id}` : '/api/accounts', editing ? 'PUT' : 'POST', body, editing ? 'Entry updated' : 'Entry added')
    if (ok) setFormOpen(false)
  }
  const markPaid = (r: Transaction) => send(`/api/accounts/${r.id}`, 'PUT', { ...r, status: 'paid', txn_date: isoDate(new Date()) }, r.direction === 'in' ? 'Marked as received today' : 'Marked as paid today')
  const remove = (r: Transaction) => {
    if (confirm(`Delete this ${rupees(Number(r.amount))} entry? This cannot be undone.`)) send(`/api/accounts/${r.id}`, 'DELETE', null, 'Entry deleted')
  }

  const exportCsv = () => {
    // Text starting with = + - @ could run as a formula in Excel, so it is prefixed with '
    const esc = (v: string | number) => { const s = typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v); return `"${s.replace(/"/g, '""')}"` }
    const lines = [['Date', 'Type', 'Status', 'Amount', 'Category', 'Service', 'Name', 'Booking', 'Method', 'Reference', 'Notes'],
      ...listed.map(r => [r.txn_date, r.direction === 'in' ? 'Money In' : 'Money Out', r.status, Number(r.amount), r.category, SERVICES.find(s => s.slug === r.service)?.label ?? '', r.party, bookingName(r.booking_id), r.method, r.reference, r.notes])]
    const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.map(l => l.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `manavi-accounts-${isoDate(new Date())}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (state !== 'ready') {
    return (
      <div style={{ padding: 'clamp(16px, 4vw, 32px)' }}>
        <h1 style={{ fontSize: 28, fontWeight: 500, color: 'var(--a-text)', marginBottom: 20 }}>Accounts</h1>
        {state === 'loading' && <p style={{ color: MUTED }}>Loading...</p>}
        {state === 'error' && <button style={smallButton} onClick={() => { setState('loading'); load() }}>Could not load accounts. Try again</button>}
        {state === 'setup' && (
          <div style={{ ...panel, padding: 24, maxWidth: 620, lineHeight: 1.8, fontSize: 16, color: 'var(--a-text-2)' }}>
            <p style={{ color: GOLD, marginBottom: 10 }}>One setup step left</p>
            <p>Accounts needs one table in your existing Supabase project. Open Supabase → SQL Editor, paste everything from <code>supabase/setup.sql</code> in the project folder, and press Run.</p>
            <button style={{ ...smallButton, marginTop: 16 }} onClick={() => { setState('loading'); load() }}>I&apos;ve done it, check again</button>
          </div>
        )}
      </div>
    )
  }

  const cards = [
    { label: 'Money In',        value: sum.received,  color: GREEN },
    { label: 'Money Out',       value: sum.spent,     color: RED },
    { label: 'Balance',         value: sum.net,       color: sum.net < 0 ? RED : GOLD },
    { label: 'Yet to Receive',  value: due.toReceive, color: 'var(--a-info)', note: 'all dates' },
    { label: 'Yet to Pay',      value: due.toPay,     color: 'var(--a-info)', note: 'all dates' },
  ]

  return (
    <div style={{ padding: 'clamp(16px, 4vw, 32px)' }}>
      <div className="admin-hero">
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 500, color: 'var(--a-text)', marginBottom: 4 }}>Accounts</h1>
          <p style={{ fontSize: 15, color: MUTED }}>Payments coming in and going out</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => openNew('in')} style={{ background: 'var(--a-primary)', border: 'none', borderRadius: 6, padding: '10px 18px', color: 'var(--a-on-primary)', fontWeight: 600, fontSize: 15 }}>+ Money In</button>
          <button onClick={() => openNew('out')} style={{ background: 'var(--a-red-soft)', border: '1px solid var(--a-red)', borderRadius: 6, padding: '10px 18px', color: 'var(--a-red)', fontWeight: 600, fontSize: 15 }}>− Money Out</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {PERIODS.map(p => <button key={p.key} aria-pressed={period === p.key} onClick={() => setPeriod(p.key)} style={filterButton(period === p.key)}>{p.label}</button>)}
      </div>

      <div className="admin-stats">
        {cards.map(c => (
          <div key={c.label} className="admin-stat" style={{ '--c': c.color, padding: '18px 20px' } as React.CSSProperties}>
            <div style={{ fontSize: 'clamp(20px, 5.5vw, 28px)', fontWeight: 700, color: c.color, lineHeight: 1.2, overflowWrap: 'anywhere' }}>{rupees(c.value)}</div>
            <div style={{ fontSize: 14, color: 'var(--a-text-2)', marginTop: 6, letterSpacing: 0.5, textTransform: 'uppercase' }}>{c.label}</div>
            {c.note && <div style={{ fontSize: 14, color: 'var(--a-muted)', marginTop: 2 }}>{c.note}</div>}
          </div>
        ))}
      </div>

      <div className="admin-toolbar" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {([['all', 'All'], ['in', 'In'], ['out', 'Out'], ['pending', 'Pending']] as const).map(([k, l]) => (
            <button key={k} aria-pressed={show === k} onClick={() => setShow(k)} style={filterButton(show === k)}>{l}</button>
          ))}
        </div>
        <input aria-label="Search entries" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, category, reference..." style={{ ...inputStyle, width: 260 }} />
        <button onClick={exportCsv} disabled={!listed.length} style={{ ...smallButton, padding: '10px 14px', opacity: listed.length ? 1 : 0.4 }}>Download for Excel</button>
      </div>

      {listed.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', border: '1px dashed var(--a-border)', borderRadius: 8, color: MUTED, fontSize: 15, marginBottom: 32 }}>
          {rows.length ? 'No entries match this view.' : 'No entries yet. Add your first payment with "+ Money In" or "− Money Out".'}
        </div>
      ) : (
        <div style={{ marginBottom: 32 }}>
          {shownGroups.map(g => {
            const t = totals(g.rows), open = openKey === g.key
            const booking = bookings.find(b => b.id === g.booking_id)
            const deal = t.received + t.toReceive
            const clientSide = deal > 0
            const status = t.toReceive > 0 ? { text: `${rupees(t.toReceive)} to receive`, c: 'var(--a-info)' }
              : t.toPay > 0 ? { text: `${rupees(t.toPay)} to pay`, c: RED }
              : g.rows.some(r => r.category === 'Final Payment') ? { text: 'Fully paid', c: GREEN }
              : clientSide ? { text: 'In progress', c: GOLD } : { text: 'Expense', c: MUTED }
            const service = SERVICES.find(s => s.slug === g.rows[g.rows.length - 1].service)?.label
            const sub = [booking ? `${booking.event_type} · ${dateText(booking.event_date)}` : service, `${g.rows.length} ${g.rows.length === 1 ? 'entry' : 'entries'}`].filter(Boolean).join(' · ')
            // The event day sits between the payments made before and after it
            const steps: ({ day: string } | { r: Transaction })[] = g.rows.map(r => ({ r }))
            if (booking) {
              const at = g.rows.findIndex(r => r.txn_date > booking.event_date)
              steps.splice(at < 0 ? steps.length : at, 0, { day: booking.event_date })
            }
            return (
              <div key={g.key} style={{ ...panel, borderRadius: 12, marginBottom: 10, overflow: 'hidden', borderLeft: `5px solid ${status.c}`, boxShadow: 'var(--a-shadow)' }}>
                <button type="button" aria-expanded={open} onClick={() => setOpenKey(open ? '' : g.key)} className="admin-track-head">
                  <span style={{ flex: '1 1 200px', minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 18, fontWeight: 600, color: 'var(--a-text)', overflowWrap: 'anywhere' }}>{g.name}</span>
                    <span style={{ display: 'block', fontSize: 14, color: MUTED, marginTop: 3 }}>{sub}</span>
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: status.c, background: `color-mix(in srgb, ${status.c} 11%, white)`, borderRadius: 20, padding: '5px 12px' }}>{status.text}</span>
                  <span style={{ fontSize: 20, fontWeight: 700, color: clientSide ? GREEN : RED, whiteSpace: 'nowrap', marginLeft: 'auto' }}>{clientSide ? rupees(t.received) : `− ${rupees(t.spent)}`}</span>
                  <span aria-hidden="true" style={{ fontSize: 22, lineHeight: 1, color: MUTED, transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s' }}>▾</span>
                </button>

                {open && (
                  <div style={{ borderTop: '1px solid var(--a-border)', padding: 'clamp(16px, 3vw, 24px)' }}>
                    <div className="admin-track-sums">
                      {[
                        ...(clientSide ? [{ l: 'Received', v: t.received, c: GREEN }, { l: 'To receive', v: t.toReceive, c: 'var(--a-info)' }] : []),
                        { l: 'Spent', v: t.spent, c: RED },
                        clientSide ? { l: 'Profit so far', v: t.net, c: t.net < 0 ? RED : GOLD } : { l: 'Yet to pay', v: t.toPay, c: 'var(--a-info)' },
                      ].map(x => <div key={x.l}><div style={{ fontSize: 14, color: MUTED }}>{x.l}</div><div style={{ fontSize: 20, fontWeight: 700, color: x.c }}>{rupees(x.v)}</div></div>)}
                    </div>
                    {t.toReceive > 0 && (
                      <div style={{ marginTop: 16 }}>
                        <div style={{ height: 8, borderRadius: 8, background: 'var(--a-soft)', overflow: 'hidden' }}><div style={{ width: `${t.received / deal * 100}%`, height: '100%', background: GREEN }} /></div>
                        <div style={{ fontSize: 14, color: MUTED, marginTop: 6 }}>{rupees(t.received)} received of {rupees(deal)}</div>
                      </div>
                    )}

                    <ol className="admin-track">
                      {steps.map(s => {
                        if ('day' in s) return (
                          <li key="day" style={{ '--c': 'var(--a-gold)' } as React.CSSProperties}>
                            <div style={{ fontSize: 16, fontWeight: 600, color: GOLD }}>Event day</div>
                            <div style={{ fontSize: 14, color: MUTED }}>{dateText(s.day)}</div>
                          </li>
                        )
                        const r = s.r, isIn = r.direction === 'in', color = isIn ? GREEN : RED, pending = r.status === 'pending'
                        return (
                          <li key={r.id} data-pending={pending || undefined} style={{ '--c': pending ? 'var(--a-info)' : color } as React.CSSProperties}>
                            <div className="admin-track-row">
                              <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                                <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--a-text)' }}>{r.category}{pending && <span style={{ color: 'var(--a-info)', fontWeight: 400 }}> — {isIn ? 'to receive' : 'to pay'}</span>}</div>
                                <div style={{ fontSize: 14, color: MUTED, marginTop: 2, overflowWrap: 'anywhere' }}>{[pending ? `Due ${dateText(r.txn_date)}` : dateText(r.txn_date), r.method, r.reference, r.party !== g.name ? r.party : ''].filter(Boolean).join(' · ')}</div>
                                {r.notes && <div style={{ fontSize: 14, color: 'var(--a-text-2)', marginTop: 2, overflowWrap: 'anywhere', whiteSpace: 'pre-line' }}>{r.notes.replace(/^Item: /, '')}</div>}
                              </div>
                              <div style={{ fontSize: 18, fontWeight: 600, color, whiteSpace: 'nowrap' }}>{isIn ? '+' : '−'} {rupees(Number(r.amount))}</div>
                              <div style={{ display: 'flex', gap: 6 }}>
                                {pending && <button disabled={busy} onClick={() => markPaid(r)} style={{ ...smallButton, color: GREEN }}>{isIn ? 'Received' : 'Paid'}</button>}
                                <button onClick={() => openEdit(r)} style={smallButton}>Edit</button>
                                <button disabled={busy} onClick={() => remove(r)} style={{ ...smallButton, background: 'var(--a-red-soft)', color: RED }}>Del</button>
                              </div>
                            </div>
                          </li>
                        )
                      })}
                    </ol>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {g.key !== 'equipment' && <button onClick={() => openNew('in', g)} style={{ ...smallButton, padding: '10px 16px', background: 'var(--a-green-soft)', color: GREEN, fontWeight: 600 }}>+ Add payment</button>}
                      <button onClick={() => openNew('out', g)} style={{ ...smallButton, padding: '10px 16px', background: 'var(--a-red-soft)', color: RED, fontWeight: 600 }}>{g.key === 'equipment' ? '+ Add equipment' : '− Add expense'}</button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {spending.length > 0 && (
        <section style={{ marginBottom: 32 }}>
          <h2 style={heading}>Where money went</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))', gap: 12 }}>
            {spending.map(x => (
              <div key={x.type} style={{ ...panel, borderRadius: 12, padding: '16px 18px', boxShadow: 'var(--a-shadow)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 16, fontWeight: 600, color: 'var(--a-text)' }}><span>{x.type}</span><span style={{ color: RED, whiteSpace: 'nowrap' }}>{rupees(x.value)}</span></div>
                {x.items.map(i => <div key={i.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 14, color: MUTED, marginTop: 8 }}><span>{i.name}</span><span style={{ whiteSpace: 'nowrap' }}>{rupees(i.value)}</span></div>)}
              </div>
            ))}
          </div>
        </section>
      )}

      {[{ title: 'Month by month', first: 'Month', list: months }].map(t => t.list.length > 0 && (
        <section key={t.title} style={{ marginBottom: 32 }}>
          <h2 style={heading}>{t.title}</h2>
          <div style={{ ...panel, overflowX: 'auto' }}>
            <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
              <thead>
                <tr style={{ color: MUTED, fontSize: 14, letterSpacing: 1 }}>
                  <th scope="col" style={{ ...cell, textAlign: 'left', fontWeight: 400 }}>{t.first}</th>
                  {['In', 'Out', 'Balance', 'Yet to receive'].map(h => <th key={h} scope="col" style={{ ...cell, fontWeight: 400 }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {t.list.map(p => (
                  <tr key={p.key} style={{ borderTop: '1px solid var(--a-border)' }}>
                    <td style={{ ...cell, textAlign: 'left', color: 'var(--a-text)', whiteSpace: 'normal' }}>{p.name}{p.sub && <div style={{ fontSize: 14, color: MUTED }}>{p.sub}</div>}</td>
                    <td style={{ ...cell, color: GREEN }} data-label="In">{rupees(p.received)}</td>
                    <td style={{ ...cell, color: RED }} data-label="Out">{rupees(p.spent)}</td>
                    <td style={{ ...cell, color: p.net < 0 ? RED : GOLD, fontWeight: 600 }} data-label="Balance">{rupees(p.net)}</td>
                    <td style={{ ...cell, color: 'var(--a-info)' }} data-label="Yet to receive">{rupees(p.toReceive)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {formOpen && (
        <div onClick={e => { if (e.target === e.currentTarget && !busy) setFormOpen(false) }} style={{ position: 'fixed', inset: 0, background: 'var(--a-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
          <div role="dialog" aria-modal="true" aria-labelledby="txn-title" style={{ background: 'var(--a-surface)', border: '1px solid var(--a-border)', borderRadius: 12, padding: 'clamp(20px, 5vw, 32px)', width: '100%', maxWidth: 560, maxHeight: '88vh', overflowY: 'auto' }}>
            <h2 id="txn-title" style={{ fontSize: 20, fontWeight: 500, color: 'var(--a-text)', marginBottom: 20 }}>{editing ? 'Edit entry' : form.direction === 'in' ? 'Money In' : 'Money Out'}</h2>
            <form onSubmit={save}>
              <div className="admin-cols-2">
                <div>
                  <label htmlFor="t-direction" style={labelStyle}>Type</label>
                  <select id="t-direction" style={inputStyle} value={form.direction} onChange={e => { const d = e.target.value as Direction; set({ direction: d, category: CATEGORIES[d][0], brand: '', model: '' }) }}>
                    <option value="in">Money In</option><option value="out">Money Out</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="t-status" style={labelStyle}>Status</label>
                  <select id="t-status" style={inputStyle} value={form.status} onChange={e => set({ status: e.target.value as TxnStatus })}>
                    <option value="paid">{form.direction === 'in' ? 'Received' : 'Paid'}</option>
                    <option value="pending">{form.direction === 'in' ? 'Yet to receive' : 'Yet to pay'}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="t-amount" style={labelStyle}>Amount (₹) *</label>
                  <input id="t-amount" autoFocus required type="number" inputMode="decimal" min="0.01" step="0.01" style={inputStyle} value={form.amount} onChange={e => set({ amount: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="t-date" style={labelStyle}>{form.status === 'pending' ? 'Due date *' : 'Date *'}</label>
                  <input id="t-date" required type="date" style={inputStyle} value={form.txn_date} onChange={e => set({ txn_date: e.target.value })} />
                </div>
                {form.direction === 'out' && (
                  <div>
                    <label htmlFor="t-type" style={labelStyle}>Expense type</label>
                    <select id="t-type" style={inputStyle} value={type} onChange={e => pickCategory(EXPENSES[e.target.value][0])}>
                      {Object.keys(EXPENSES).map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                )}
                <div>
                  <label htmlFor="t-category" style={labelStyle}>{form.direction === 'in' ? 'Category' : buying ? 'What did you buy?' : 'Expense for'}</label>
                  <select id="t-category" style={inputStyle} value={form.category} onChange={e => pickCategory(e.target.value)}>
                    {form.direction === 'out' && !EXPENSES[type].includes(form.category) && <option>{form.category}</option>}
                    {(form.direction === 'out' ? EXPENSES[type] : CATEGORIES.in).map(c => <option key={c} value={c}>{buying ? c.replace(/ Purchase$/, '') : c}</option>)}
                  </select>
                </div>
                {buying && (
                  <>
                    {brands.length > 0 && (
                      <div>
                        <label htmlFor="t-brand" style={labelStyle}>Brand</label>
                        <select id="t-brand" style={inputStyle} value={form.brand} onChange={e => set({ brand: e.target.value })}>
                          <option value="">Other / not set</option>{brands.map(b => <option key={b}>{b}</option>)}
                        </select>
                      </div>
                    )}
                    <div style={brands.length ? undefined : { gridColumn: '1 / -1' }}>
                      <label htmlFor="t-model" style={labelStyle}>{brands.length && form.brand ? 'Model' : 'Brand and model'}</label>
                      <input id="t-model" maxLength={120} style={inputStyle} value={form.model} onChange={e => set({ model: e.target.value })} />
                    </div>
                  </>
                )}
                <div>
                  <label htmlFor="t-method" style={labelStyle}>Payment method</label>
                  <select id="t-method" style={inputStyle} value={form.method} onChange={e => set({ method: e.target.value })}>
                    <option value="">Not set</option>{METHODS.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="t-party" style={labelStyle}>{form.direction === 'in' ? 'Received from' : buying ? 'Shop / seller' : 'Paid to'}</label>
                  <input id="t-party" maxLength={120} style={inputStyle} value={form.party} onChange={e => set({ party: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="t-ref" style={labelStyle}>UPI / bill reference</label>
                  <input id="t-ref" maxLength={120} style={inputStyle} value={form.reference} onChange={e => set({ reference: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="t-booking" style={labelStyle}>For booking</label>
                  <select id="t-booking" style={inputStyle} value={form.booking_id} onChange={e => set({ booking_id: e.target.value })}>
                    <option value="">Not linked</option>
                    {bookings.map(b => <option key={b.id} value={b.id}>{b.couple_name} — {dateText(b.event_date)}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="t-service" style={labelStyle}>Service</label>
                  <select id="t-service" style={inputStyle} value={form.service} onChange={e => set({ service: e.target.value })}>
                    <option value="">General / studio</option>{SERVICES.map(s => <option key={s.slug} value={s.slug}>{s.label}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="t-notes" style={labelStyle}>Notes</label>
                  <textarea id="t-notes" maxLength={850} placeholder={buying ? 'Serial number, warranty, new or used...' : undefined} style={{ ...inputStyle, resize: 'vertical', minHeight: 64 }} value={form.notes} onChange={e => set({ notes: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
                <button type="button" onClick={() => setFormOpen(false)} disabled={busy} style={{ ...smallButton, flex: 1, padding: 12 }}>Cancel</button>
                <button type="submit" disabled={busy} style={{ flex: 2, padding: 12, background: 'var(--a-primary)', border: 'none', borderRadius: 6, color: 'var(--a-on-primary)', fontWeight: 600, fontSize: 15, opacity: busy ? 0.6 : 1 }}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Add entry'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

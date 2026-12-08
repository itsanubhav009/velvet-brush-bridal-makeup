"use client"

import { useMemo, useState } from "react"
import { bookingEdits, extraBlackouts, localBookings, seedBookings, type Booking, type BookingStatus, type DepositStatus } from "@/lib/bookings"
import { dayState, longDate, monthGrid, monthLabel, seededBlackouts, shortDate } from "@/lib/calendar"
import { money } from "@/lib/money"
import { packageBySlug } from "@/lib/packages"
import { useHydrated, useToday } from "@/lib/store"
import { zoneById } from "@/lib/travel"

const DEPOSIT: Record<DepositStatus, { label: string; cls: string }> = {
  unpaid: { label: "Deposit due", cls: "bg-warning/12 text-warning" },
  paid: { label: "Deposit paid", cls: "bg-success/12 text-success" },
  refunded: { label: "Refunded", cls: "bg-blush-soft text-plum-soft" },
  forfeited: { label: "Forfeited", cls: "bg-error/12 text-error" },
}
const STATUS: Record<BookingStatus, string> = { enquiry: "Enquiry", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" }
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function Tabs({ value, onChange, items }: { value: string; onChange: (v: string) => void; items: [string, string, number?][] }) {
  return (
    <div role="tablist" aria-label="Admin sections" className="flex gap-1 overflow-x-auto border-b border-line">
      {items.map(([v, label, n]) => (
        <button key={v} role="tab" aria-selected={v === value} onClick={() => onChange(v)} data-testid={`tab-${v}`}
          className={`-mb-px min-h-12 shrink-0 rounded-t-xl px-4 sm:px-5 text-[15px] font-medium transition-colors ${v === value ? "border-b-2 border-rose text-plum" : "text-plum-soft hover:text-plum"}`}>
          {label}{typeof n === "number" && <span className="vb-num ml-2 text-sm text-plum-soft">{n}</span>}
        </button>
      ))}
    </div>
  )
}

function BookingRow({ b, onOpen }: { b: Booking; onOpen: () => void }) {
  const pkg = packageBySlug(b.packageSlug)
  const zone = zoneById(b.zoneId)
  return (
    <li className="min-w-0 border-b border-line">
      <button type="button" onClick={onOpen} data-testid="booking-row" data-ref={b.ref}
        className="grid w-full min-w-0 gap-2 py-4 text-left transition-colors hover:bg-blush-soft md:grid-cols-[112px_1.2fr_120px_90px_130px_120px] md:items-center md:gap-4 md:px-3">
        <span className="vb-num text-sm text-plum-soft">{b.ref}</span>
        <span className="min-w-0">
          <span className="font-display text-lg">{b.name}</span>
          <span className="block truncate text-sm text-plum-soft">{pkg?.name} · {b.people} {b.people === 1 ? "person" : "people"}{b.venue ? ` · ${b.venue}` : ` · ${zone?.name}`}</span>
        </span>
        <span className="text-[15px]">{shortDate(b.date)}<span className="vb-num block text-sm text-plum-soft">{b.time}</span></span>
        <span className="vb-num text-[15px] font-medium">{money(b.total)}</span>
        <span><span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${DEPOSIT[b.depositStatus].cls}`} data-testid="deposit-pill">{DEPOSIT[b.depositStatus].label}</span></span>
        <span className="text-sm text-plum-soft">{STATUS[b.status]}</span>
      </button>
    </li>
  )
}

function Detail({ b, onClose }: { b: Booking; onClose: () => void }) {
  const [deposit, setDeposit] = useState<DepositStatus>(b.depositStatus)
  const [status, setStatus] = useState<BookingStatus>(b.status)
  const pkg = packageBySlug(b.packageSlug)
  const zone = zoneById(b.zoneId)
  const save = () => { bookingEdits.set((p) => ({ ...p, [b.ref]: { depositStatus: deposit, status } })); onClose() }
  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-plum/40" role="dialog" aria-modal="true" aria-label={`Booking ${b.ref}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }} data-testid="booking-detail">
      <div className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-cream">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-cream px-6 py-4">
          <div>
            <p className="vb-num text-sm text-plum-soft">{b.ref}</p>
            <h2 className="font-display text-2xl">{b.name}</h2>
          </div>
          <button type="button" onClick={onClose} className="btn btn-circle btn-ghost" aria-label="Close booking">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="space-y-7 px-6 py-6">
          <dl className="grid gap-x-5 gap-y-3 text-[15px] sm:grid-cols-[140px_1fr]">
            <dt className="text-plum-soft">Package</dt><dd>{pkg?.name} · {b.people} {b.people === 1 ? "person" : "people"}</dd>
            <dt className="text-plum-soft">When</dt><dd>{longDate(b.date)}, ready by {b.time}</dd>
            <dt className="text-plum-soft">Where</dt><dd>{b.venue ?? zone?.name}{zone && zone.fee > 0 ? ` · travel ${money(zone.fee)}` : ""}</dd>
            <dt className="text-plum-soft">Contact</dt><dd>{b.email}<span className="vb-num block">{b.phone}</span></dd>
            <dt className="text-plum-soft">Total</dt><dd className="vb-num">{money(b.total)} · deposit {money(b.deposit)} · balance {money(b.total - b.deposit)}</dd>
            <dt className="text-plum-soft">Payment</dt><dd>{b.paymentMode === "demo" ? "Simulated (no Stripe keys)" : "Stripe Checkout"}</dd>
            {b.notes && <><dt className="text-plum-soft">Notes</dt><dd className="whitespace-pre-line">{b.notes}</dd></>}
          </dl>
          <section aria-labelledby="dep-h" className="border-t border-line pt-6">
            <h3 id="dep-h" className="font-display text-xl">Deposit</h3>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Deposit status">
              {(Object.keys(DEPOSIT) as DepositStatus[]).map((d) => (
                <button key={d} type="button" role="radio" aria-checked={d === deposit} onClick={() => setDeposit(d)} data-testid="deposit-option" data-value={d}
                  className={`min-h-11 rounded-full px-4 text-sm font-medium ${d === deposit ? "bg-plum text-blush" : "bg-blush-soft text-plum hover:bg-blush"}`}>{DEPOSIT[d].label}</button>
              ))}
            </div>
            <h3 className="mt-6 font-display text-xl">Booking status</h3>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Booking status">
              {(Object.keys(STATUS) as BookingStatus[]).map((s) => (
                <button key={s} type="button" role="radio" aria-checked={s === status} onClick={() => setStatus(s)}
                  className={`min-h-11 rounded-full px-4 text-sm font-medium ${s === status ? "bg-plum text-blush" : "bg-blush-soft text-plum hover:bg-blush"}`}>{STATUS[s]}</button>
              ))}
            </div>
            <div className="mt-7 flex gap-3">
              <button type="button" className="btn btn-primary rounded-full px-7 font-semibold" onClick={save} data-testid="save-booking">Save</button>
              <button type="button" className="btn rounded-full border-plum/20 bg-cream px-7 text-plum" onClick={onClose}>Cancel</button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function BlackoutCalendar({ today }: { today: string }) {
  const extra = extraBlackouts.useValue()
  const seeded = useMemo(() => new Set(seededBlackouts(today)), [today])
  const [offset, setOffset] = useState(0)
  const [y0, m0] = useMemo(() => { const [y, m] = today.split("-").map(Number); return [y, m - 1] }, [today])
  const base = new Date(Date.UTC(y0, m0 + offset, 1))
  const year = base.getUTCFullYear(), month = base.getUTCMonth()
  const grid = monthGrid(year, month)
  const all = new Set([...seeded, ...extra])

  const toggle = (iso: string) => {
    if (seeded.has(iso)) return // seeded bookings aren't editable in the demo
    extraBlackouts.set((prev) => (prev.includes(iso) ? prev.filter((d) => d !== iso) : [...prev, iso]))
  }

  return (
    <div data-testid="blackout-calendar">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl">Block out dates</h2>
          <p className="mt-1 text-plum-soft">Tap a date to close it. Blocked dates disappear from the public booking calendar straight away.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-circle btn-ghost" aria-label="Previous month" disabled={offset <= 0} onClick={() => setOffset((o) => o - 1)}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <span className="w-44 text-center font-display text-xl" aria-live="polite">{monthLabel(year, month)}</span>
          <button type="button" className="btn btn-circle btn-ghost" aria-label="Next month" disabled={offset >= 11} onClick={() => setOffset((o) => o + 1)}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
      </div>
      <table className="mt-6 w-full max-w-xl table-fixed border-separate border-spacing-1">
        <caption className="sr-only">Blackout dates for {monthLabel(year, month)}</caption>
        <thead><tr>{WD.map((d) => <th key={d} scope="col" className="pb-2 text-xs font-semibold uppercase tracking-[0.1em] text-plum-soft">{d.slice(0, 1)}<span className="sr-only">{d}</span></th>)}</tr></thead>
        <tbody>
          {grid.map((week, wi) => (
            <tr key={wi}>
              {week.map((iso, di) => {
                if (!iso) return <td key={di} />
                const state = dayState(iso, today, all)
                const manual = extra.includes(iso)
                const locked = seeded.has(iso) || state === "past" || state === "closed"
                return (
                  <td key={di}>
                    <button type="button" disabled={locked} onClick={() => toggle(iso)} data-testid={manual ? "blocked-day" : locked ? "locked-day" : "free-day"} data-date={iso}
                      aria-pressed={manual}
                      aria-label={`${longDate(iso)}${seeded.has(iso) ? ", booked" : manual ? ", blocked" : state === "closed" ? ", studio closed" : state === "past" ? ", past" : ", available"}`}
                      className={`vb-num flex aspect-square w-full items-center justify-center rounded-full border text-[15px] transition-colors
                        ${manual ? "border-plum bg-plum font-semibold text-blush" : ""}
                        ${!manual && seeded.has(iso) ? "border-transparent bg-blush-soft text-plum-soft/70 line-through" : ""}
                        ${!manual && !seeded.has(iso) && state === "available" ? "border-rose/35 bg-cream hover:border-rose" : ""}
                        ${state === "closed" || state === "past" ? "border-transparent text-plum-soft/40" : ""}`}>
                      {Number(iso.slice(8))}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-plum-soft">
        <li className="flex items-center gap-2"><span className="inline-block size-4 rounded-full border border-plum bg-plum" aria-hidden="true" />Blocked by you</li>
        <li className="flex items-center gap-2"><span className="inline-block size-4 rounded-full bg-blush-soft" aria-hidden="true" />Booked</li>
        <li className="flex items-center gap-2"><span className="inline-block size-4 rounded-full border border-rose/35 bg-cream" aria-hidden="true" />Open</li>
      </ul>
      {extra.length > 0 && (
        <button type="button" className="btn btn-sm mt-6 rounded-full border-plum/20 bg-cream text-plum" onClick={() => extraBlackouts.set([])}>Clear {extra.length} blocked {extra.length === 1 ? "date" : "dates"}</button>
      )}
    </div>
  )
}

export function AdminPanel() {
  const hydrated = useHydrated()
  const today = useToday()
  const local = localBookings.useValue()
  const edits = bookingEdits.useValue()
  const [tab, setTab] = useState("upcoming")
  const [open, setOpen] = useState<string | null>(null)

  const all = useMemo(() => [...local, ...seedBookings].map((b) => ({ ...b, ...(edits[b.ref] ?? {}) })).sort((a, b) => a.date.localeCompare(b.date)), [local, edits])
  const cutoff = today ?? "2026-12-08"
  const upcoming = all.filter((b) => b.date >= cutoff && b.status !== "cancelled")
  const past = all.filter((b) => b.date < cutoff || b.status === "cancelled")
  const owed = upcoming.filter((b) => b.depositStatus === "unpaid")
  const current = all.find((b) => b.ref === open)
  const rows = tab === "upcoming" ? upcoming : tab === "past" ? past : []

  const stats: [string, string][] = [
    ["Upcoming", String(upcoming.length)],
    ["Deposits due", String(owed.length)],
    ["Booked value", money(upcoming.reduce((s, b) => s + b.total, 0))],
    ["Next booking", upcoming[0] ? shortDate(upcoming[0].date) : "—"],
  ]

  return (
    <div>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([k, v]) => (
          <div key={k} className="vb-card p-5">
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">{k}</dt>
            <dd className="vb-num mt-1.5 font-display text-3xl">{hydrated ? v : "—"}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8">
        <Tabs value={tab} onChange={setTab} items={[["upcoming", "Upcoming", upcoming.length], ["past", "Past & cancelled", past.length], ["calendar", "Blackout dates"]]} />
      </div>
      <div className="pt-6">
        {tab === "calendar" ? (
          today ? <BlackoutCalendar today={today} /> : <div className="h-80 animate-pulse rounded-2xl bg-blush-soft" />
        ) : (
          <ul className="border-t border-line" data-testid="booking-list">
            {rows.map((b) => <BookingRow key={b.ref} b={b} onOpen={() => setOpen(b.ref)} />)}
            {rows.length === 0 && <li className="py-10 text-center text-plum-soft">Nothing here yet.</li>}
          </ul>
        )}
      </div>
      {current && <Detail key={current.ref} b={current} onClose={() => setOpen(null)} />}
    </div>
  )
}

"use client"

import { useMemo, useState } from "react"
import { dayState, longDate, monthGrid, monthLabel, type DayState } from "@/lib/calendar"

const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const LEGEND: [DayState, string, string][] = [
  ["available", "Available", "bg-cream border-rose/35"],
  ["booked", "Already booked", "bg-blush-soft border-transparent text-plum-soft line-through"],
  ["closed", "Studio closed", "bg-transparent border-transparent text-plum-soft/50"],
]

/** Month calendar with blackout dates. Sun/Mon are closed; booked dates are disabled. */
export function DatePicker({ today, blackouts, value, onChange }: { today: string; blackouts: Set<string>; value: string | null; onChange: (iso: string) => void }) {
  const [y0, m0] = useMemo(() => { const [y, m] = today.split("-").map(Number); return [y, m - 1] }, [today])
  const [offset, setOffset] = useState(0)
  const base = new Date(Date.UTC(y0, m0 + offset, 1))
  const year = base.getUTCFullYear()
  const month = base.getUTCMonth()
  const grid = monthGrid(year, month)
  const atStart = offset <= 0
  const atEnd = offset >= 11

  return (
    <div data-testid="date-picker">
      <div className="flex items-center justify-between gap-4">
        <button type="button" className="btn btn-circle btn-ghost" aria-label="Previous month" disabled={atStart} onClick={() => setOffset((o) => o - 1)} data-testid="prev-month">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <p className="font-display text-2xl" aria-live="polite" data-testid="month-label">{monthLabel(year, month)}</p>
        <button type="button" className="btn btn-circle btn-ghost" aria-label="Next month" disabled={atEnd} onClick={() => setOffset((o) => o + 1)} data-testid="next-month">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>

      <table className="mt-5 w-full table-fixed border-separate border-spacing-1">
        <caption className="sr-only">Available dates in {monthLabel(year, month)}</caption>
        <thead>
          <tr>{WD.map((d) => <th key={d} scope="col" className="pb-2 text-xs font-semibold uppercase tracking-[0.1em] text-plum-soft">{d.slice(0, 1)}<span className="sr-only">{d}</span></th>)}</tr>
        </thead>
        <tbody>
          {grid.map((week, wi) => (
            <tr key={wi}>
              {week.map((iso, di) => {
                if (!iso) return <td key={di} />
                const state = dayState(iso, today, blackouts)
                const day = Number(iso.slice(8))
                const selected = iso === value
                const disabled = state !== "available"
                return (
                  <td key={di}>
                    <button type="button" disabled={disabled} onClick={() => onChange(iso)} data-testid={`day-${state}`} data-date={iso}
                      aria-pressed={selected}
                      aria-label={`${longDate(iso)}${state === "booked" ? ", already booked" : state === "closed" ? ", studio closed" : state === "past" ? ", in the past" : ", available"}`}
                      className={`vb-num flex aspect-square w-full items-center justify-center rounded-full border text-[15px] transition-colors
                        ${selected ? "border-plum bg-plum font-semibold text-blush" : ""}
                        ${!selected && state === "available" ? "border-rose/35 bg-cream hover:border-rose hover:bg-blush-soft" : ""}
                        ${state === "booked" ? "border-transparent bg-blush-soft text-plum-soft/70 line-through" : ""}
                        ${state === "closed" || state === "past" ? "border-transparent text-plum-soft/40" : ""}`}>
                      {day}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-plum-soft">
        {LEGEND.map(([, label, cls]) => (
          <li key={label} className="flex items-center gap-2">
            <span className={`inline-block size-4 rounded-full border ${cls}`} aria-hidden="true" />{label}
          </li>
        ))}
      </ul>
    </div>
  )
}

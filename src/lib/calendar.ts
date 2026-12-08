/**
 * Booking calendar. The studio works Tue–Sat. Weddings are Fri/Sat mornings;
 * trials and party bookings run through the week.
 * Blackout dates come from the browser store (set in /admin), merged over a seeded set.
 */
export type SlotKind = "bridal" | "trial" | "party" | "group"

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

export const iso = (d: Date) => d.toISOString().slice(0, 10)
export function addDays(isoDate: string, n: number) {
  const [y, m, d] = isoDate.split("-").map(Number)
  return iso(new Date(Date.UTC(y, m - 1, d + n)))
}
export const weekday = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`).getUTCDay()
export function longDate(isoDate: string) {
  const dt = new Date(`${isoDate}T00:00:00Z`)
  return `${DAYS[dt.getUTCDay()]} ${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`
}
export function shortDate(isoDate: string) {
  const dt = new Date(`${isoDate}T00:00:00Z`)
  return `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()].slice(0, 3)} ${dt.getUTCFullYear()}`
}
export const monthLabel = (y: number, m: number) => `${MONTHS[m]} ${y}`

/** Dates already taken in the sample diary: peak Saturdays and a block of leave. */
export function seededBlackouts(todayIso: string): string[] {
  const out: string[] = []
  let d = addDays(todayIso, 3)
  // Deterministic: every third Saturday and some Fridays in the next six months are booked out.
  for (let i = 0; i < 190; i++) {
    const wd = weekday(d)
    let h = 2166136261
    for (const c of d) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
    const n = (h >>> 0) % 100
    if ((wd === 6 && n < 55) || (wd === 5 && n < 30)) out.push(d)
    d = addDays(d, 1)
  }
  // A week of leave, starting about ten weeks out.
  const leaveStart = addDays(todayIso, 70)
  for (let i = 0; i < 7; i++) out.push(addDays(leaveStart, i))
  return [...new Set(out)]
}

/** The studio is closed Sunday and Monday. */
export const isClosed = (isoDate: string) => weekday(isoDate) === 0 || weekday(isoDate) === 1

export type DayState = "past" | "closed" | "booked" | "available"
export function dayState(isoDate: string, todayIso: string, blackouts: Set<string>): DayState {
  if (isoDate <= todayIso) return "past"
  if (isClosed(isoDate)) return "closed"
  if (blackouts.has(isoDate)) return "booked"
  return "available"
}

/** Grid of weeks (Monday-first) for a month, padded with nulls. */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const first = new Date(Date.UTC(year, month, 1))
  const startPad = (first.getUTCDay() + 6) % 7
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const cells: (string | null)[] = Array.from({ length: startPad }, () => null)
  for (let d = 1; d <= days; d++) cells.push(iso(new Date(Date.UTC(year, month, d))))
  while (cells.length % 7) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7))
}

/**
 * Start times. Wedding mornings start early and are offered as "ready by" times;
 * trials and party bookings use regular studio slots.
 */
export function timesFor(kind: SlotKind, isoDate: string) {
  if (kind === "bridal" || kind === "group") return ["05:30", "06:00", "06:30", "07:00", "07:30", "08:00", "09:00", "10:00"]
  const wd = weekday(isoDate)
  const base = ["09:00", "10:00", "11:00", "12:00", "13:30", "14:30", "15:30"]
  return wd === 6 ? base.slice(0, 5) : [...base, "16:30"]
}

/** Deterministic "already taken" times so the picker looks lived-in without random flicker. */
export function timeTaken(isoDate: string, time: string) {
  let h = 2166136261
  for (const c of `${isoDate}|${time}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0) % 10 < 3
}

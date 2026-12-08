const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 })
export const money = (n: number) => aud.format(Math.round(n))

/** Deposit: 30% of the total, rounded to the nearest $10, minimum $100. */
export const DEPOSIT_RATE = 0.3
export function depositFor(total: number) {
  return Math.max(100, Math.round((total * DEPOSIT_RATE) / 10) * 10)
}

export type QuoteInput = { packageSlug: string; people: number; zoneId: string; addons: string[] }
export type QuoteLine = { label: string; amount: number; detail?: string }

import { addonById, packageBySlug } from "./packages"
import { zoneById } from "./travel"

export function quote(input: QuoteInput): { lines: QuoteLine[]; total: number; deposit: number; balance: number } | null {
  const pkg = packageBySlug(input.packageSlug)
  const zone = zoneById(input.zoneId)
  if (!pkg || !zone) return null
  const people = Math.max(pkg.minPeople ?? 1, Math.min(12, input.people))
  const lines: QuoteLine[] = []
  if (pkg.kind === "group") {
    lines.push({ label: `${pkg.name} × ${people}`, amount: pkg.price * people, detail: `${money(pkg.price)} per person` })
  } else {
    lines.push({ label: pkg.name, amount: pkg.price })
    if (people > 1) lines.push({ label: `Additional people × ${people - 1}`, amount: 140 * (people - 1), detail: "$140 per person" })
  }
  for (const id of input.addons) {
    const a = addonById(id)
    if (!a) continue
    const qty = a.per === "person" ? people : 1
    lines.push({ label: qty > 1 ? `${a.name} × ${qty}` : a.name, amount: a.price * qty })
  }
  if (zone.fee > 0) lines.push({ label: `Travel: ${zone.name}`, amount: zone.fee, detail: zone.km })
  const total = lines.reduce((s, l) => s + l.amount, 0)
  const deposit = depositFor(total)
  return { lines, total, deposit, balance: total - deposit }
}

/** Total minutes in the chair, used to show the morning timeline. */
export function chairMinutes(packageSlug: string, people: number) {
  const pkg = packageBySlug(packageSlug)
  if (!pkg) return 0
  return pkg.kind === "group" ? pkg.duration * people : pkg.duration + Math.max(0, people - 1) * 45
}

"use client"

import Image from "next/image"
import { chairMinutes, money, type QuoteLine } from "@/lib/money"
import { longDate } from "@/lib/calendar"
import { packageBySlug } from "@/lib/packages"
import { photo } from "@/lib/photos"
import { zoneById } from "@/lib/travel"

export function Summary({ state, quote, sticky = true }: {
  state: { packageSlug: string; date: string | null; time: string | null; people: number; zoneId: string; venue: string }
  quote: { lines: QuoteLine[]; total: number; deposit: number; balance: number } | null
  sticky?: boolean
}) {
  const pkg = packageBySlug(state.packageSlug)
  const zone = zoneById(state.zoneId)
  if (!pkg || !quote) return null
  const minutes = chairMinutes(state.packageSlug, state.people)
  return (
    <aside className={`vb-card overflow-hidden ${sticky ? "lg:sticky lg:top-28" : ""}`} aria-label="Your booking" data-testid="booking-summary">
      <div className="relative aspect-video bg-blush">
        <Image src={photo(pkg.photo).src} alt="" fill sizes="380px" quality={70} className="object-cover" />
      </div>
      <div className="p-6">
        <h2 className="font-display text-2xl">{pkg.name}</h2>
        <dl className="mt-4 space-y-2 text-[15px]">
          <div className="flex justify-between gap-4"><dt className="text-plum-soft">Date</dt><dd className="text-right font-medium">{state.date ? longDate(state.date) : "Not chosen"}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-plum-soft">{pkg.kind === "bridal" || pkg.kind === "group" ? "Ready by" : "Start"}</dt><dd className="vb-num text-right font-medium">{state.time ?? "—"}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-plum-soft">People</dt><dd className="vb-num text-right font-medium">{state.people}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-plum-soft">Where</dt><dd className="text-right font-medium">{zone?.id === "studio" ? "Studio" : state.venue || zone?.name}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-plum-soft">In the chair</dt><dd className="vb-num text-right font-medium">{Math.floor(minutes / 60)}h {minutes % 60 ? `${minutes % 60}m` : ""}</dd></div>
        </dl>
        <hr className="my-5 border-line" />
        <dl className="space-y-2 text-[15px]">
          {quote.lines.map((l) => (
            <div key={l.label} className="flex justify-between gap-4">
              <dt className="text-plum-soft">{l.label}{l.detail && <span className="block text-xs">{l.detail}</span>}</dt>
              <dd className="vb-num text-right">{money(l.amount)}</dd>
            </div>
          ))}
        </dl>
        <hr className="my-5 border-line" />
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-display text-xl">Total</span>
          <span className="vb-num font-display text-2xl" data-testid="quote-total">{money(quote.total)}</span>
        </div>
        <div className="mt-4 rounded-2xl bg-blush-soft p-4">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-medium">Deposit today</span>
            <span className="vb-num font-display text-xl text-rose-deep" data-testid="quote-deposit">{money(quote.deposit)}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-4 text-sm text-plum-soft">
            <span>Balance, due 7 days before</span>
            <span className="vb-num">{money(quote.balance)}</span>
          </div>
        </div>
        <p className="mt-4 text-xs text-plum-soft">All prices in AUD and include GST. Sample pricing for a demonstration studio.</p>
      </div>
    </aside>
  )
}

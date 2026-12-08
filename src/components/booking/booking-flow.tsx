"use client"

import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useMemo, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { z } from "zod"
import { longDate, seededBlackouts, timeTaken, timesFor } from "@/lib/calendar"
import { localBookings, newRef, extraBlackouts, type Booking } from "@/lib/bookings"
import { money, quote } from "@/lib/money"
import { addons, packages, packageBySlug } from "@/lib/packages"
import { photo } from "@/lib/photos"
import { studio } from "@/lib/site"
import { useToday } from "@/lib/store"
import { zones } from "@/lib/travel"
import { whatsappLink } from "@/lib/whatsapp"
import { DatePicker } from "./date-picker"
import { Summary } from "./summary"

const STEPS = ["Package", "Date", "Time", "Where", "Details", "Deposit"] as const

const details = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.email("Enter a valid email address"),
  phone: z.string().trim().regex(/^[+\d][\d\s()-]{5,}$/, "Enter a mobile number"),
})

function StepHeader({ step }: { step: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" aria-label="Booking progress">
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-2" aria-current={i === step ? "step" : undefined}>
          <span className={`vb-num flex size-6 items-center justify-center rounded-full text-xs font-semibold ${i < step ? "bg-plum text-blush" : i === step ? "bg-rose text-cream" : "bg-blush-soft text-plum-soft"}`}>
            {i < step ? "✓" : i + 1}
          </span>
          <span className={i === step ? "font-semibold text-plum" : "text-plum-soft"}>{s}</span>
          {i < STEPS.length - 1 && <span className="text-plum-soft/40" aria-hidden="true">·</span>}
        </li>
      ))}
    </ol>
  )
}

export function BookingFlow() {
  const params = useSearchParams()
  const today = useToday()
  const reduced = useReducedMotion()
  const extra = extraBlackouts.useValue()
  const blackouts = useMemo(() => new Set(today ? [...seededBlackouts(today), ...extra] : []), [today, extra])

  const initialPkg = packages.find((p) => p.slug === params.get("package"))?.slug ?? "bridal-day"
  const [step, setStep] = useState(0)
  const [packageSlug, setPackageSlug] = useState(initialPkg)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [zoneId, setZoneId] = useState("studio")
  const [venue, setVenue] = useState("")
  const [people, setPeople] = useState(1)
  const [picked, setPicked] = useState<string[]>([])
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "", website: "" })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState<Booking | null>(null)

  const pkg = packageBySlug(packageSlug)!
  const q = quote({ packageSlug, people, zoneId, addons: picked })
  const state = { packageSlug, date, time, people, zoneId, venue }
  const minPeople = pkg.minPeople ?? 1

  function choosePackage(slug: string) {
    setPackageSlug(slug)
    const p = packageBySlug(slug)!
    setPeople(Math.max(p.minPeople ?? 1, people))
    setTime(null)
    setStep(1)
  }

  async function pay() {
    const parsed = details.safeParse(form)
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      for (const i of parsed.error.issues) errs[String(i.path[0])] ??= i.message
      setErrors(errs)
      setStep(4)
      setTimeout(() => document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus(), 60)
      return
    }
    setErrors({})
    setBusy(true)
    setServerError(null)
    const ref = newRef()
    const payload = { ref, packageSlug, date: date!, time: time!, people, zoneId, addons: picked, venue: venue || undefined, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), notes: form.notes.trim() || undefined, website: form.website }
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      const json = (await res.json().catch(() => ({}))) as { url?: string; mode?: string; error?: string; deposit?: number; total?: number }
      if (!res.ok) throw new Error(json.error ?? "Could not start the payment. Please call the studio.")
      const booking: Booking = {
        ref, createdAt: new Date().toISOString(), packageSlug, date: date!, time: time!, people, zoneId, addons: picked,
        venue: venue || undefined, name: payload.name, email: payload.email, phone: payload.phone, notes: payload.notes,
        total: json.total ?? q!.total, deposit: json.deposit ?? q!.deposit,
        depositStatus: json.mode === "live" ? "unpaid" : "paid", status: "confirmed", paymentMode: json.mode === "live" ? "live" : "demo",
      }
      localBookings.set((prev) => [booking, ...prev])
      // With Stripe keys set, hand off to Checkout; in demo mode we simulate a paid deposit.
      if (json.url) { window.location.href = json.url; return }
      setDone(booking)
      setStep(6)
      window.scrollTo({ top: 0 })
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Something went wrong")
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    const link = whatsappLink({ ref: done.ref, packageSlug: done.packageSlug, date: done.date, time: done.time, people: done.people, zoneId: done.zoneId, total: done.total, name: done.name })
    return (
      <div className="vb-container pb-20 pt-10 md:pt-16" data-testid="booking-confirmed">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blush">
            <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" className="text-rose-deep"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
          </div>
          <p className="vb-eyebrow mt-6">Deposit {done.paymentMode === "demo" ? "simulated" : "pending"}</p>
          <h1 className="mt-4 text-[38px] leading-tight md:text-[56px]">Your date is held.</h1>
          <p className="mt-4 text-lg leading-relaxed text-plum-soft">
            {longDate(done.date)}, ready by {done.time}. We&rsquo;ve emailed the details to {done.email}, and your reference is <strong className="vb-num text-plum">{done.ref}</strong>.
          </p>
          <div className="mt-8 rounded-[1.5rem] bg-blush-soft p-6 text-left">
            <div className="flex items-baseline justify-between gap-4"><span className="font-medium">Deposit {done.depositStatus === "paid" ? "paid" : "due"}</span><span className="vb-num font-display text-xl">{money(done.deposit)}</span></div>
            <div className="mt-1 flex items-baseline justify-between gap-4 text-plum-soft"><span>Balance, due 7 days before</span><span className="vb-num">{money(done.total - done.deposit)}</span></div>
            {done.paymentMode === "demo" && <p className="mt-4 text-sm text-plum-soft">Demo mode: no card was charged. With Stripe keys set, this step sends you to Stripe Checkout in test mode.</p>}
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg rounded-full px-8 font-semibold" data-testid="whatsapp-link">
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.2 14.8l-.4-.2-2.5.7.7-2.4-.3-.4A8 8 0 0 1 12 4zm-3.3 4c-.2 0-.5 0-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.2.2 1.8 2.8 4.4 3.8 2.2.9 2.6.7 3.1.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.6-.3-1.6-.8c-.2-.1-.4-.1-.5.1l-.7.9c-.2.2-.3.2-.5.1-.3-.1-1.2-.4-2.2-1.4-.8-.7-1.3-1.6-1.5-1.9-.1-.2 0-.4.1-.5l.4-.5.3-.5v-.5l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5z" /></svg>
              Send us a WhatsApp
            </a>
            <Link href="/looks" className="btn btn-lg rounded-full border-plum/20 bg-cream px-8 font-semibold text-plum">Back to the looks</Link>
          </div>
          <p className="mt-6 text-sm text-plum-soft">The WhatsApp button opens a chat with the message already written. Nothing is sent until you press send.</p>
        </div>
      </div>
    )
  }

  const canNext = [true, !!date, !!time, zoneId === "studio" || venue.trim().length > 2, true, true][step]
  const times = date ? timesFor(pkg.kind, date) : []

  return (
    <div className="vb-container pb-20 pt-8 md:pt-12">
      <StepHeader step={step} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
        <div className="min-w-0">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}>
              {step === 0 && (
                <section aria-labelledby="s0">
                  <h1 id="s0" className="text-[34px] leading-tight md:text-5xl">What are you booking?</h1>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    {packages.map((p) => (
                      <button key={p.slug} type="button" onClick={() => choosePackage(p.slug)} data-testid="package-option" data-slug={p.slug}
                        className={`vb-card flex gap-4 p-4 text-left transition-colors hover:border-rose ${p.slug === packageSlug ? "border-rose ring-1 ring-rose" : ""}`}>
                        <span className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-blush">
                          <Image src={photo(p.photo).src} alt="" fill sizes="80px" quality={70} className="object-cover" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-xl">{p.name}</span>
                          <span className="vb-num block text-rose-deep">{money(p.price)}{p.kind === "group" ? " pp" : ""}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-plum-soft">{p.blurb.split(".")[0]}.</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {step === 1 && (
                <section aria-labelledby="s1">
                  <h1 id="s1" className="text-[34px] leading-tight md:text-5xl">Is your date free?</h1>
                  <p className="mt-3 text-plum-soft">Dates already booked are crossed out. The studio is closed Sundays and Mondays.</p>
                  <div className="vb-card mt-8 p-5 md:p-7">
                    {today ? <DatePicker today={today} blackouts={blackouts} value={date} onChange={(d) => { setDate(d); setTime(null) }} /> : <div className="h-80 animate-pulse rounded-2xl bg-blush-soft" />}
                  </div>
                </section>
              )}

              {step === 2 && date && (
                <section aria-labelledby="s2">
                  <h1 id="s2" className="text-[34px] leading-tight md:text-5xl">{pkg.kind === "bridal" || pkg.kind === "group" ? "What time do you need to be ready?" : "Pick a start time"}</h1>
                  <p className="mt-3 text-plum-soft">{longDate(date)}. Greyed-out times are already taken.</p>
                  <div className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Available times">
                    {times.map((t) => {
                      const taken = timeTaken(date, t)
                      return (
                        <button key={t} type="button" role="radio" aria-checked={t === time} disabled={taken} onClick={() => setTime(t)} data-testid={taken ? "time-taken" : "time"}
                          className={`vb-num min-h-14 rounded-full border text-[15px] transition-colors
                            ${t === time ? "border-plum bg-plum font-semibold text-blush" : taken ? "border-transparent bg-blush-soft text-plum-soft/60 line-through" : "border-rose/35 bg-cream hover:border-rose hover:bg-blush-soft"}`}>
                          {t}
                        </button>
                      )
                    })}
                  </div>
                  <div className="mt-8">
                    <label htmlFor="people" className="block font-medium">How many people need makeup?</label>
                    <p className="mt-1 text-sm text-plum-soft">{pkg.kind === "group" ? `${money(pkg.price)} each.` : `You, plus ${money(140)} per extra person.`}{minPeople > 1 ? ` Minimum ${minPeople}.` : ""}</p>
                    <div className="mt-3 inline-flex items-center gap-3">
                      <button type="button" className="btn btn-circle border-plum/20 bg-cream text-plum" aria-label="Fewer people" disabled={people <= minPeople} onClick={() => setPeople((n) => Math.max(minPeople, n - 1))}>−</button>
                      <input id="people" inputMode="numeric" className="input input-bordered vb-num h-12 w-20 rounded-full text-center text-lg" value={people}
                        onChange={(e) => setPeople(Math.max(minPeople, Math.min(12, Number(e.target.value.replace(/\D/g, "")) || minPeople)))} />
                      <button type="button" className="btn btn-circle border-plum/20 bg-cream text-plum" aria-label="More people" disabled={people >= 12} onClick={() => setPeople((n) => Math.min(12, n + 1))}>+</button>
                    </div>
                  </div>
                </section>
              )}

              {step === 3 && (
                <section aria-labelledby="s3">
                  <h1 id="s3" className="text-[34px] leading-tight md:text-5xl">Studio or on location?</h1>
                  <p className="mt-3 text-plum-soft">Travel is a flat fee by distance from Surry Hills.</p>
                  <div className="mt-8 space-y-3" role="radiogroup" aria-label="Where should we come">
                    {zones.map((z) => (
                      <button key={z.id} type="button" role="radio" aria-checked={z.id === zoneId} onClick={() => setZoneId(z.id)} data-testid="zone-option" data-zone={z.id}
                        className={`vb-card flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:border-rose ${z.id === zoneId ? "border-rose ring-1 ring-rose" : ""}`}>
                        <span className="min-w-0">
                          <span className="block font-display text-xl">{z.id === "studio" ? "At the studio" : z.name}</span>
                          <span className="mt-0.5 block text-sm text-plum-soft">{z.id === "studio" ? `${studio.area} · no travel fee` : `${z.km} · ${z.suburbs.slice(0, 4).join(", ")}`}</span>
                        </span>
                        <span className="vb-num shrink-0 font-display text-xl">{z.fee === 0 ? "Free" : `+${money(z.fee)}`}</span>
                      </button>
                    ))}
                  </div>
                  {zoneId !== "studio" && (
                    <div className="mt-6">
                      <label htmlFor="venue" className="block font-medium">Where are we coming to?</label>
                      <input id="venue" className="input input-bordered mt-2 h-12 w-full rounded-full" placeholder="Suburb and venue, e.g. Bondi, private residence" value={venue} onChange={(e) => setVenue(e.target.value)} data-testid="venue" />
                      <p className="mt-2 text-sm text-plum-soft">The exact address is confirmed closer to the day.</p>
                    </div>
                  )}
                </section>
              )}

              {step === 4 && (
                <section aria-labelledby="s4">
                  <h1 id="s4" className="text-[34px] leading-tight md:text-5xl">Your details</h1>
                  <div className="mt-8 space-y-5">
                    {([["name", "Full name", "name", "text"], ["email", "Email", "email", "email"], ["phone", "Mobile", "tel", "tel"]] as const).map(([k, label, ac, type]) => (
                      <div key={k}>
                        <label htmlFor={`f-${k}`} className="block font-medium">{label}</label>
                        <input id={`f-${k}`} type={type} autoComplete={ac} className={`input input-bordered mt-2 h-12 w-full rounded-full ${errors[k] ? "input-error" : ""}`}
                          aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `f-${k}-error` : undefined}
                          value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
                        {errors[k] && <p id={`f-${k}-error`} className="mt-2 text-sm font-medium text-error" role="alert">{errors[k]}</p>}
                      </div>
                    ))}
                    <div>
                      <label htmlFor="f-notes" className="block font-medium">Anything we should know? <span className="font-normal text-plum-soft">(optional)</span></label>
                      <textarea id="f-notes" rows={3} className="textarea textarea-bordered mt-2 w-full rounded-2xl" placeholder="Ceremony time, allergies, inspiration photos" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                    </div>
                    <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] size-px" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
                    <fieldset className="rounded-[1.5rem] bg-blush-soft p-5">
                      <legend className="px-2 font-medium">Add anything else?</legend>
                      <div className="mt-2 space-y-2">
                        {addons.map((a) => (
                          <label key={a.id} className="flex cursor-pointer items-start gap-3 py-2">
                            <input type="checkbox" className="checkbox checkbox-sm mt-0.5 border-rose/50 [--chkbg:var(--color-rose)]" checked={picked.includes(a.id)} data-testid="addon"
                              onChange={(e) => setPicked((prev) => (e.target.checked ? [...prev, a.id] : prev.filter((x) => x !== a.id)))} />
                            <span className="min-w-0">
                              <span className="font-medium">{a.name}</span> <span className="vb-num text-rose-deep">+{money(a.price)}</span>
                              <span className="block text-sm text-plum-soft">{a.detail}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                </section>
              )}

              {step === 5 && q && (
                <section aria-labelledby="s5">
                  <h1 id="s5" className="text-[34px] leading-tight md:text-5xl">Hold the date with a deposit</h1>
                  <p className="mt-3 max-w-xl text-plum-soft">A {Math.round((q.deposit / q.total) * 100)}% deposit secures {longDate(date!)}. The balance of {money(q.balance)} is due seven days before.</p>
                  <div className="vb-card mt-8 p-6 md:p-8">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-display text-2xl">Deposit today</span>
                      <span className="vb-num font-display text-4xl text-rose-deep">{money(q.deposit)}</span>
                    </div>
                    <ul className="mt-6 space-y-2.5 text-plum-soft">
                      {["Card payment through Stripe; we never see your card details.", "Refundable in full if you cancel more than 30 days out.", "Counted towards your total, not on top of it."].map((t) => (
                        <li key={t} className="flex gap-3">
                          <svg className="mt-1 shrink-0 text-rose" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>{t}
                        </li>
                      ))}
                    </ul>
                    {serverError && <p className="mt-6 rounded-2xl bg-error/10 px-4 py-3 font-medium text-error" role="alert">{serverError}</p>}
                    <button type="button" className="btn btn-primary btn-lg mt-7 w-full rounded-full font-semibold" disabled={busy} onClick={pay} data-testid="pay-deposit">
                      {busy ? "Starting payment…" : `Pay ${money(q.deposit)} deposit`}
                    </button>
                    <p className="mt-4 text-center text-sm text-plum-soft">
                      Sample studio: with no Stripe keys set, this simulates a paid deposit instead of charging a card. <Link href="/policies" className="link">Read the deposit policy</Link>.
                    </p>
                  </div>
                </section>
              )}
            </motion.div>
          </AnimatePresence>

          {step < 6 && (
            <div className="mt-10 flex gap-3">
              {step > 0 && <button type="button" className="btn btn-lg rounded-full border-plum/20 bg-cream px-7 font-semibold text-plum" onClick={() => setStep((s) => s - 1)} data-testid="back">Back</button>}
              {step < 5 && (
                <button type="button" className="btn btn-primary btn-lg flex-1 rounded-full font-semibold sm:flex-none sm:px-10" disabled={!canNext} onClick={() => setStep((s) => s + 1)} data-testid="next">
                  {step === 0 ? "Choose a date" : step === 1 ? "Pick a time" : step === 2 ? "Where are we going?" : step === 3 ? "Your details" : "Review and pay"}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="lg:min-w-0">
          <Summary state={state} quote={q} />
          {step < 5 && <button type="button" className="btn btn-primary btn-lg mt-4 w-full rounded-full font-semibold lg:hidden" disabled={!canNext} onClick={() => setStep((s) => Math.min(5, s + 1))}>Continue</button>}
        </div>
      </div>
      <p className="mt-10 text-center text-sm text-plum-soft">Prefer to talk it through? Call <a href={studio.phoneHref} className="link vb-num">{studio.phoneDisplay}</a>, {studio.hours}.</p>
    </div>
  )
}

import { z } from "zod"
import { longDate } from "@/lib/calendar"
import { money, quote } from "@/lib/money"
import { addons, packages } from "@/lib/packages"
import { notifyStudio } from "@/lib/server/notify"
import { clientIp, limited } from "@/lib/server/rate-limit"
import { createDepositSession, stripeEnabled } from "@/lib/server/stripe"
import { zones } from "@/lib/travel"

const schema = z.object({
  ref: z.string().regex(/^VB-[A-Z0-9]{6}$/),
  packageSlug: z.enum(packages.map((p) => p.slug) as [string, ...string[]]),
  date: z.iso.date(),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  people: z.number().int().min(1).max(12),
  zoneId: z.enum(zones.map((z) => z.id) as [string, ...string[]]),
  addons: z.array(z.enum(addons.map((a) => a.id) as [string, ...string[]])).max(4),
  venue: z.string().max(140).optional(),
  name: z.string().trim().min(2).max(80),
  email: z.email().max(120),
  phone: z.string().trim().min(6).max(40),
  notes: z.string().max(1000).optional(),
  website: z.string().max(0).optional(), // honeypot
})

/**
 * Starts a deposit payment. The price is recalculated on the server from the chosen
 * options, so a tampered client total can't lower the deposit.
 * With STRIPE_SECRET_KEY set it returns a Stripe Checkout URL; otherwise it answers
 * { mode: "demo" } and the booking is held without a charge.
 */
export async function POST(req: Request) {
  if (limited(`book:${clientIp(req)}`, 10, 60 * 60_000)) return Response.json({ error: "Too many booking attempts. Please call the studio." }, { status: 429 })
  let body: unknown
  try { body = await req.json() } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }) }
  const parsed = schema.safeParse(body)
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid booking" }, { status: 422 })
  const b = parsed.data
  if (b.website) return Response.json({ mode: "demo", deposit: 0, total: 0 }) // bot: pretend success

  const q = quote({ packageSlug: b.packageSlug, people: b.people, zoneId: b.zoneId, addons: b.addons })
  if (!q) return Response.json({ error: "Could not price that booking" }, { status: 422 })

  const summary = { ...b, website: undefined, total: q.total, deposit: q.deposit }
  await notifyStudio("booking.created", summary, {
    subject: `Booking ${b.ref}: ${longDate(b.date)}, ${money(q.total)}`,
    text: [`New booking ${b.ref}`, `${b.packageSlug} · ${b.people} ${b.people === 1 ? "person" : "people"}`, `${longDate(b.date)}, ready by ${b.time}`, b.venue ? `Venue: ${b.venue}` : "At the studio", ``, `Total ${money(q.total)} · deposit ${money(q.deposit)}`, ``, `Name: ${b.name}`, `Email: ${b.email}`, `Phone: ${b.phone}`, ``, b.notes ?? "(no notes)"].join("\n"),
    replyTo: b.email,
  })

  if (stripeEnabled()) {
    const origin = new URL(req.url).origin
    const session = await createDepositSession({ ...b, deposit: q.deposit, total: q.total, origin })
    if ("error" in session) return Response.json({ error: session.error }, { status: 502 })
    return Response.json({ mode: "live", url: session.url, deposit: q.deposit, total: q.total })
  }
  return Response.json({ mode: "demo", deposit: q.deposit, total: q.total })
}

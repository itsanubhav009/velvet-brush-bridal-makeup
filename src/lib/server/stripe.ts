import "server-only"
import { money } from "@/lib/money"
import { packageBySlug } from "@/lib/packages"
import { longDate } from "@/lib/calendar"

/**
 * Stripe Checkout adapter. On only when STRIPE_SECRET_KEY is set (use a test key: sk_test_…).
 * Called over the REST API with form encoding, so the SDK isn't a dependency.
 * Without a key the booking flow simulates a paid deposit and the site stays usable.
 */
export const stripeEnabled = () => Boolean(process.env.STRIPE_SECRET_KEY)

export async function createDepositSession(input: {
  ref: string
  packageSlug: string
  date: string
  time: string
  people: number
  deposit: number
  total: number
  email: string
  origin: string
}): Promise<{ url: string } | { error: string }> {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return { error: "Stripe is not configured" }
  const pkg = packageBySlug(input.packageSlug)
  const body = new URLSearchParams({
    mode: "payment",
    "payment_method_types[0]": "card",
    customer_email: input.email,
    client_reference_id: input.ref,
    success_url: `${input.origin}/book/confirmed?ref=${input.ref}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.origin}/book?cancelled=${input.ref}`,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "aud",
    "line_items[0][price_data][unit_amount]": String(Math.round(input.deposit * 100)),
    "line_items[0][price_data][product_data][name]": `Deposit: ${pkg?.name ?? "Booking"}`,
    "line_items[0][price_data][product_data][description]": `${longDate(input.date)}, ready by ${input.time} · ${input.people} ${input.people === 1 ? "person" : "people"} · balance ${money(input.total - input.deposit)} due 7 days before`,
    "metadata[ref]": input.ref,
    "metadata[package]": input.packageSlug,
    "metadata[date]": input.date,
    "metadata[total_aud]": String(input.total),
  })
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body,
  })
  if (!res.ok) {
    const detail = (await res.json().catch(() => ({}))) as { error?: { message?: string } }
    return { error: detail.error?.message ?? `Stripe returned ${res.status}` }
  }
  const session = (await res.json()) as { url?: string }
  return session.url ? { url: session.url } : { error: "Stripe did not return a checkout URL" }
}

import "server-only"

/**
 * Notification adapters, each off until its env vars are set.
 *  - RESEND_API_KEY + RESEND_FROM + STUDIO_EMAIL: email the studio each booking
 *  - BOOKING_WEBHOOK_URL (+ BOOKING_WEBHOOK_SECRET): POST each booking to a calendar or CRM automation
 */
export async function sendEmail(to: string[], subject: string, text: string, replyTo?: string): Promise<boolean | null> {
  const { RESEND_API_KEY, RESEND_FROM } = process.env
  if (!RESEND_API_KEY || !RESEND_FROM) return null
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: RESEND_FROM, to, subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
  })
  return res.ok
}

export async function postWebhook(event: string, data: unknown): Promise<boolean | null> {
  const { BOOKING_WEBHOOK_URL, BOOKING_WEBHOOK_SECRET } = process.env
  if (!BOOKING_WEBHOOK_URL) return null
  const res = await fetch(BOOKING_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(BOOKING_WEBHOOK_SECRET ? { Authorization: `Bearer ${BOOKING_WEBHOOK_SECRET}` } : {}) },
    body: JSON.stringify({ event, data, source: "velvet-brush-site" }),
  })
  return res.ok
}

export async function notifyStudio(event: string, data: unknown, email: { subject: string; text: string; replyTo: string }) {
  const results: (boolean | null)[] = [await postWebhook(event, data)]
  const to = process.env.STUDIO_EMAIL
  if (to) results.push(await sendEmail([to], email.subject, email.text, email.replyTo))
  const attempted = results.filter((r) => r !== null)
  return attempted.length === 0 ? null : attempted.every(Boolean)
}

import { money } from "./money"
import { packageBySlug } from "./packages"
import { longDate } from "./calendar"
import { studio } from "./site"
import { zoneById } from "./travel"

/**
 * Pre-filled click-to-chat link. wa.me takes the number in international form with no plus sign
 * and the message percent-encoded, so the customer sends it rather than us messaging them first.
 */
export function whatsappLink(b: { ref: string; packageSlug: string; date: string; time: string; people: number; zoneId: string; total: number; name: string }) {
  const pkg = packageBySlug(b.packageSlug)
  const zone = zoneById(b.zoneId)
  const text = [
    `Hi ${studio.name}, I've just booked online.`,
    ``,
    `Reference: ${b.ref}`,
    `${pkg?.name ?? "Booking"} for ${b.people} ${b.people === 1 ? "person" : "people"}`,
    `${longDate(b.date)}, ready by ${b.time}`,
    zone && zone.fee > 0 ? `On location: ${zone.name}` : `At the studio`,
    `Total ${money(b.total)}`,
    ``,
    `— ${b.name}`,
  ].join("\n")
  return `https://wa.me/${studio.whatsapp}?text=${encodeURIComponent(text)}`
}

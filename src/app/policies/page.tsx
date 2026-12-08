import type { Metadata } from "next"
import Link from "next/link"
import { Reveal } from "@/components/reveal"
import { money } from "@/lib/money"
import { studio } from "@/lib/site"

export const metadata: Metadata = { title: "Deposits & cancellations", description: "The deposit, balance, cancellation and rescheduling terms for Velvet Brush bookings.", alternates: { canonical: "/policies" } }

const tiers = [
  { when: "More than 30 days before", deposit: "Refunded in full", balance: "Not yet due", tone: "good" },
  { when: "15–30 days before", deposit: "Half refunded", balance: "Not yet due", tone: "mid" },
  { when: "8–14 days before", deposit: "Kept by the studio", balance: "Not yet due", tone: "mid" },
  { when: "7 days or less", deposit: "Kept by the studio", balance: "Payable in full", tone: "bad" },
] as const

const sections = [
  {
    h: "Deposits",
    items: [
      ["How much", `30% of your total, with a minimum of ${money(100)}. The exact figure is shown before you pay.`],
      ["What it does", "Holds your date and time. Until it clears, the date stays open to other enquiries."],
      ["Where it goes", "Towards your total, not on top of it. The balance is what's left."],
      ["How it's taken", "By card through Stripe. The studio never sees or stores your card details."],
    ],
  },
  {
    h: "The balance",
    items: [
      ["When", "Seven days before your booking. We send a reminder with a payment link."],
      ["How", "Card, or bank transfer if you'd rather."],
      ["Changes on the day", "Extra people added on the day are charged at the standard per-person rate."],
    ],
  },
  {
    h: "Rescheduling",
    items: [
      ["Moving your date", "One free move if you tell us more than 30 days ahead and we have the new date free."],
      ["Later than that", "We'll always try, but the deposit may be treated as a cancellation if the original date can't be filled."],
      ["If we have to move", "If the artist is ill or can't attend, you get a full refund of everything paid, and we help you find a replacement."],
    ],
  },
  {
    h: "On the day",
    items: [
      ["Running late", "We hold your slot for 20 minutes. After that the look may need to be shortened so the rest of the morning stays on time."],
      ["Where we work", "We need a table, a power point and daylight if possible. A kitchen bench usually beats a dim bedroom."],
      ["Skin and allergies", "Tell us about allergies, recent treatments or sensitive skin at booking. We patch-test on request."],
      ["Hygiene", "Brushes are washed between every face. Mascara and lip products are decanted, never double-dipped."],
    ],
  },
]

export default function PoliciesPage() {
  return (
    <>
      <header className="vb-wash">
        <div className="vb-container pt-12 pb-10 md:pt-20 md:pb-14">
          <p className="vb-eyebrow">The fine print</p>
          <h1 className="mt-5 max-w-3xl text-[42px] leading-[1.05] md:text-[68px]">Deposits &amp; cancellations.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-plum-soft">Written plainly, because nobody wants to find this out later. Sample terms for a demonstration studio.</p>
        </div>
      </header>

      <section aria-labelledby="cancel-h" className="vb-container py-14 md:py-20">
        <Reveal>
          <h2 id="cancel-h" className="text-[32px] leading-tight md:text-[44px]">If you cancel</h2>
          <p className="mt-3 max-w-2xl text-plum-soft">Weddings get booked far ahead, so a cancelled date is often one we can&rsquo;t refill. The closer to the day, the more of the fee stands.</p>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] border-separate border-spacing-0" data-testid="cancellation-table">
              <caption className="sr-only">Cancellation terms by notice period</caption>
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-[0.14em] text-plum-soft">
                  <th scope="col" className="border-b border-line pb-3 pr-4">Notice</th>
                  <th scope="col" className="border-b border-line pb-3 pr-4">Deposit</th>
                  <th scope="col" className="border-b border-line pb-3">Balance</th>
                </tr>
              </thead>
              <tbody>
                {tiers.map((t) => (
                  <tr key={t.when}>
                    <th scope="row" className="border-b border-line py-4 pr-4 text-left font-display text-lg font-normal">{t.when}</th>
                    <td className="border-b border-line py-4 pr-4">
                      <span className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${t.tone === "good" ? "bg-success/12 text-success" : t.tone === "mid" ? "bg-warning/12 text-warning" : "bg-error/12 text-error"}`}>{t.deposit}</span>
                    </td>
                    <td className="border-b border-line py-4 text-plum-soft">{t.balance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>

      <section className="bg-blush-soft">
        <div className="vb-container grid gap-12 py-14 md:grid-cols-2 md:py-20">
          {sections.map((s, i) => (
            <Reveal key={s.h} delay={i * 0.05}>
              <section aria-labelledby={`p-${i}`}>
                <h2 id={`p-${i}`} className="text-[28px] leading-tight md:text-[36px]">{s.h}</h2>
                <dl className="mt-5 divide-y divide-line border-y border-line">
                  {s.items.map(([k, v]) => (
                    <div key={k} className="grid gap-1 py-4 sm:grid-cols-[150px_1fr] sm:gap-5">
                      <dt className="font-medium">{k}</dt>
                      <dd className="leading-relaxed text-plum-soft">{v}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="vb-container py-14 md:py-20">
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-[1.5rem] bg-plum p-8 text-blush md:p-10">
          <div>
            <h2 className="font-display text-[28px] md:text-[34px]">Still have a question?</h2>
            <p className="mt-2 text-blush/80">Call the studio, {studio.hours}.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={studio.phoneHref} className="btn btn-lg rounded-full border-blush/30 bg-transparent px-7 font-semibold text-blush hover:bg-blush/10">{studio.phoneDisplay}</a>
            <Link href="/book" className="btn btn-lg rounded-full border-none bg-blush px-7 font-semibold text-plum hover:bg-cream">Book a date</Link>
          </div>
        </div>
      </section>
    </>
  )
}

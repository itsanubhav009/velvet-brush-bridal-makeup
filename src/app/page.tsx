import Image from "next/image"
import Link from "next/link"
import { InstagramNote } from "@/components/instagram-note"
import { LooksCarousel } from "@/components/looks-carousel"
import { Reveal } from "@/components/reveal"
import { ReviewsWidget } from "@/components/reviews-widget"
import { money } from "@/lib/money"
import { packages } from "@/lib/packages"
import { photo } from "@/lib/photos"
import { studio } from "@/lib/site"
import { zones } from "@/lib/travel"

const hero = photo("bride-getting-ready")
const detail = photo("brushes-dried-flowers")

const steps = [
  { t: "Pick your date", d: "The calendar shows what's actually free. Dates already booked are greyed out, so there's no back and forth." },
  { t: "Build the booking", d: "Package, how many people, studio or on-location. The price updates as you go, travel included." },
  { t: "Hold it with a deposit", d: "A 30% deposit secures the date. The balance is due a week before, and the full policy is on the site." },
]

export default function Home() {
  return (
    <>
      <section className="vb-wash">
        <div className="vb-container grid items-center gap-12 pt-12 pb-16 md:pt-20 md:pb-24 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <p className="vb-eyebrow">{studio.tagline}</p>
            <h1 className="mt-5 text-[46px] leading-[1.02] md:text-[76px]">
              Makeup that still looks like <em className="font-normal italic text-rose">you</em>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-plum-soft md:text-xl">
              Bridal and event makeup from a Surry Hills studio, travelling across Sydney and beyond. Long-wear skin, lashes that suit your eyes, and a morning that runs on time.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/book" className="btn btn-primary btn-lg rounded-full px-8 font-semibold">Check your date</Link>
              <Link href="/looks" className="btn btn-lg rounded-full border-plum/20 bg-cream px-8 font-semibold text-plum hover:bg-blush-soft">See the looks</Link>
            </div>
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-6">
              {[["From", money(160)], ["Deposit", "30%"], ["Travel", "Sydney-wide"]].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-deep">{k}</dt>
                  <dd className="vb-num mt-1 font-display text-2xl">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <div className="relative aspect-4/5 overflow-hidden rounded-[2rem] vb-ring">
              <Image src={hero.src} alt={hero.alt} fill priority={false} loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 540px, 100vw" quality={74} className="object-cover" />
            </div>
            <div className="absolute -bottom-6 -left-6 hidden size-40 overflow-hidden rounded-[1.5rem] border-4 border-cream md:block">
              <Image src={detail.src} alt="" fill sizes="160px" quality={65} className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="looks-h" className="vb-container py-16 md:py-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="vb-eyebrow">Recent work</p>
            <h2 id="looks-h" className="mt-4 text-[34px] leading-tight md:text-5xl">Looks from the chair</h2>
          </div>
          <Link href="/looks" className="link link-hover inline-flex min-h-11 items-center font-medium">See the full gallery →</Link>
        </Reveal>
        <Reveal delay={0.05} className="mt-10"><LooksCarousel /></Reveal>
      </section>

      <section aria-labelledby="svc-h" className="bg-blush-soft">
        <div className="vb-container py-16 md:py-24">
          <Reveal>
            <p className="vb-eyebrow">Services</p>
            <h2 id="svc-h" className="mt-4 text-[34px] leading-tight md:text-5xl">What you can book</h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {packages.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.06}>
                <article className="vb-card flex h-full flex-col overflow-hidden">
                  <div className="relative aspect-4/3 bg-blush">
                    <Image src={photo(p.photo).src} alt="" fill sizes="(min-width: 1024px) 290px, (min-width: 768px) 46vw, 100vw" quality={66} className="object-cover" />
                    {p.popular && <span className="absolute left-4 top-4 rounded-full bg-plum px-3 py-1 text-xs font-semibold text-blush">Most booked</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-2xl">{p.name}</h3>
                    <p className="vb-num mt-1 font-display text-xl text-rose-deep">{money(p.price)}{p.kind === "group" ? " per person" : ""}</p>
                    <p className="mt-3 flex-1 leading-relaxed text-plum-soft">{p.blurb}</p>
                    <Link href={`/services#${p.slug}`} className="mt-5 inline-flex min-h-11 items-center font-medium text-plum hover:text-rose-deep">What&rsquo;s included →</Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="how-h" className="vb-container py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <Reveal>
            <p className="vb-eyebrow">Booking</p>
            <h2 id="how-h" className="mt-4 text-[34px] leading-tight md:text-5xl">Three steps, no phone tag.</h2>
            <Link href="/book" className="btn btn-primary btn-lg mt-8 rounded-full px-8 font-semibold">Start a booking</Link>
          </Reveal>
          <div className="grid gap-8 sm:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.t} delay={i * 0.07}>
                <div className="border-t border-line pt-5">
                  <span className="vb-num font-display text-3xl text-rose">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 text-xl">{s.t}</h3>
                  <p className="mt-2 leading-relaxed text-plum-soft">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="travel-h" className="bg-plum text-blush">
        <div className="vb-container grid gap-10 py-16 md:grid-cols-[1fr_1.4fr] md:py-20">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-on-dark">On location</p>
            <h2 id="travel-h" className="mt-4 text-[34px] leading-tight md:text-5xl">We come to you.</h2>
            <p className="mt-5 max-w-md leading-relaxed text-blush/80">Travel is a flat fee by distance from the studio, shown before you pay. No hourly charges, no surprises on the invoice.</p>
          </Reveal>
          <Reveal delay={0.06}>
            <dl className="divide-y divide-blush/15 border-y border-blush/15">
              {zones.filter((z) => z.fee > 0).map((z) => (
                <div key={z.id} className="grid grid-cols-[1fr_auto] items-baseline gap-4 py-4">
                  <dt>
                    <span className="font-display text-xl">{z.name}</span>
                    <span className="mt-1 block text-sm text-blush/65">{z.suburbs.slice(0, 4).join(" · ")}</span>
                  </dt>
                  <dd className="vb-num text-right"><span className="font-display text-xl">{money(z.fee)}</span><span className="block text-sm text-blush/65">{z.km}</span></dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="vb-container space-y-6 py-16 md:py-24">
        <Reveal><ReviewsWidget /></Reveal>
        <Reveal delay={0.05}><InstagramNote /></Reveal>
      </section>
    </>
  )
}

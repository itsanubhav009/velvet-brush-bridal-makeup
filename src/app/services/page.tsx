import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Reveal } from "@/components/reveal"
import { money } from "@/lib/money"
import { addons, packages } from "@/lib/packages"
import { photo } from "@/lib/photos"
import { zones } from "@/lib/travel"

export const metadata: Metadata = { title: "Services & prices", description: "Bridal day, trials, party makeup and bridal party pricing, with travel fees and add-ons.", alternates: { canonical: "/services" } }

export default function ServicesPage() {
  return (
    <>
      <header className="vb-wash">
        <div className="vb-container pt-12 pb-10 md:pt-20 md:pb-14">
          <p className="vb-eyebrow">Services &amp; prices</p>
          <h1 className="mt-5 max-w-3xl text-[42px] leading-[1.05] md:text-[68px]">Everything, priced up front.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-plum-soft">All prices in Australian dollars and include GST. Travel is a flat fee by distance, shown before you pay.</p>
        </div>
      </header>

      <div className="vb-container space-y-16 pb-8 md:space-y-24">
        {packages.map((p, i) => (
          <Reveal key={p.slug}>
            <section id={p.slug} aria-labelledby={`${p.slug}-h`} className="scroll-mt-28">
              <div className={`grid items-center gap-8 md:gap-14 lg:grid-cols-2 ${i % 2 ? "lg:[&>figure]:order-2" : ""}`}>
                <figure className="relative aspect-4/3 overflow-hidden rounded-[2rem] bg-blush vb-ring">
                  <Image src={photo(p.photo).src} alt={photo(p.photo).alt} fill sizes="(min-width: 1024px) 560px, 100vw" quality={72} className="object-cover" />
                </figure>
                <div>
                  <p className="vb-eyebrow capitalize">{p.kind === "group" ? "Bridal party" : p.kind}</p>
                  <h2 id={`${p.slug}-h`} className="mt-3 text-[34px] leading-tight md:text-5xl">{p.name}</h2>
                  <p className="vb-num mt-3 font-display text-3xl text-rose-deep">
                    {money(p.price)}<span className="ml-2 text-base font-sans text-plum-soft">{p.kind === "group" ? "per person" : `· about ${p.duration} min`}</span>
                  </p>
                  <p className="mt-4 text-lg leading-relaxed text-plum-soft">{p.blurb}</p>
                  <ul className="mt-6 space-y-2.5">
                    {p.includes.map((x) => (
                      <li key={x} className="flex gap-3">
                        <svg className="mt-1 shrink-0 text-rose" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
                        <span>{x}</span>
                      </li>
                    ))}
                  </ul>
                  {p.notes && <p className="mt-5 rounded-2xl bg-blush-soft px-5 py-4 text-plum-soft">{p.notes}</p>}
                  <Link href={`/book?package=${p.slug}`} className="btn btn-primary btn-lg mt-7 rounded-full px-8 font-semibold">Book {p.name.toLowerCase()}</Link>
                </div>
              </div>
            </section>
          </Reveal>
        ))}
      </div>

      <section aria-labelledby="addons-h" className="vb-container py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <Reveal>
            <p className="vb-eyebrow">Add-ons</p>
            <h2 id="addons-h" className="mt-4 text-[34px] leading-tight md:text-5xl">Optional extras</h2>
          </Reveal>
          <Reveal delay={0.06}>
            <dl className="divide-y divide-line border-y border-line">
              {addons.map((a) => (
                <div key={a.id} className="grid grid-cols-[1fr_auto] items-baseline gap-5 py-5">
                  <dt><span className="font-display text-xl">{a.name}</span><span className="mt-1 block text-plum-soft">{a.detail}</span></dt>
                  <dd className="vb-num text-right"><span className="font-display text-xl">{money(a.price)}</span><span className="block text-sm text-plum-soft">per {a.per === "person" ? "person" : "booking"}</span></dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="zones-h" className="bg-blush-soft">
        <div className="vb-container py-16 md:py-24">
          <Reveal>
            <p className="vb-eyebrow">Travel</p>
            <h2 id="zones-h" className="mt-4 text-[34px] leading-tight md:text-5xl">On-location fees</h2>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {zones.filter((z) => z.id !== "studio").map((z, i) => (
              <Reveal key={z.id} delay={i * 0.05}>
                <div className="vb-card h-full p-6">
                  <p className="vb-num font-display text-2xl text-rose-deep">{money(z.fee)}</p>
                  <h3 className="mt-2 text-xl">{z.name}</h3>
                  <p className="mt-1 text-sm text-plum-soft">{z.km}</p>
                  <p className="mt-3 text-plum-soft">{z.suburbs.join(" · ")}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-sm text-plum-soft">Studio bookings in Surry Hills have no travel fee. Sample prices for a demonstration studio.</p>
        </div>
      </section>
    </>
  )
}

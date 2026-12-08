import Link from "next/link"
import { nav, studio } from "@/lib/site"
import { packages } from "@/lib/packages"
import { Wordmark } from "./logo"

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-plum text-blush">
      <div className="vb-container grid gap-10 py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Wordmark light />
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-blush/75">Bridal and event makeup in {studio.area}, travelling across Sydney, the Hunter Valley and the South Coast.</p>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-on-dark">Services</h2>
          <ul className="mt-3">
            {packages.map((p) => <li key={p.slug}><Link href={`/services#${p.slug}`} className="inline-flex min-h-11 items-center hover:underline">{p.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-on-dark">Studio</h2>
          <ul className="mt-3">
            {[...nav, { href: "/book", label: "Book a date" }, { href: "/admin", label: "Studio admin" }].map((n) => (
              <li key={n.href}><Link href={n.href} className="inline-flex min-h-11 items-center hover:underline">{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-on-dark">Contact</h2>
          <ul className="mt-3">
            <li><a href={studio.phoneHref} className="vb-num inline-flex min-h-11 items-center hover:underline">{studio.phoneDisplay}</a></li>
            <li><a href={`mailto:${studio.email}`} className="inline-flex min-h-11 items-center hover:underline">{studio.email}</a></li>
            <li className="flex min-h-11 items-center text-blush/75">{studio.hours}</li>
            <li className="flex min-h-11 items-center text-blush/75">{studio.area}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-blush/15">
        <div className="vb-container flex flex-col gap-2 py-6 text-sm text-blush/70 md:flex-row md:items-center md:justify-between">
          <p>Velvet Brush is a Boolean Works product · <a href="https://booleanworks.com" className="underline underline-offset-4">booleanworks.com</a></p>
          <p>Business details shown are sample content.</p>
        </div>
      </div>
    </footer>
  )
}

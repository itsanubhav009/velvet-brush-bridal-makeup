"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { nav, studio } from "@/lib/site"
import { Wordmark } from "./logo"

export function SiteHeader() {
  const pathname = usePathname()
  const [openFor, setOpenFor] = useState<string | null>(null)
  // The menu closes on navigation by keying it to the path it was opened on, rather than
  // resetting state from an effect.
  const open = openFor === pathname
  const setOpen = (v: boolean) => setOpenFor(v ? pathname : null)
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [open])

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/90 backdrop-blur supports-[backdrop-filter]:bg-cream/75">
      <div className="vb-container flex h-[76px] items-center justify-between gap-6">
        <Link href="/" aria-label="Velvet Brush home"><Wordmark /></Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={pathname.startsWith(n.href) ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-[15px] transition-colors hover:bg-blush-soft ${pathname.startsWith(n.href) ? "text-rose-deep" : "text-plum-soft"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <a href={studio.phoneHref} className="vb-num text-[15px] text-plum-soft hover:text-rose-deep">{studio.phoneDisplay}</a>
          <Link href="/book" className="btn btn-primary rounded-full px-6 font-semibold">Book a date</Link>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="inline-flex size-11 items-center justify-center lg:hidden" aria-label="Open menu" aria-expanded={open}>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-plum/40" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[min(86vw,340px)] flex-col bg-cream px-6 py-5" role="dialog" aria-label="Menu" aria-modal="true">
            <div className="flex items-center justify-between">
              <span className="font-display text-xl">Menu</span>
              <button type="button" onClick={() => setOpen(false)} className="inline-flex size-11 items-center justify-center" aria-label="Close menu">
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
              </button>
            </div>
            <nav aria-label="Mobile" className="mt-6 flex flex-col">
              {[{ href: "/", label: "Home" }, ...nav, { href: "/admin", label: "Studio admin" }].map((n) => (
                <Link key={n.href} href={n.href} className="flex min-h-14 items-center border-b border-line font-display text-xl">{n.label}</Link>
              ))}
            </nav>
            <Link href="/book" className="btn btn-primary btn-lg mt-8 rounded-full font-semibold">Book a date</Link>
            <div className="mt-auto space-y-1 pt-6 text-sm text-plum-soft">
              <a href={studio.phoneHref} className="vb-num block py-2 text-base text-plum">{studio.phoneDisplay}</a>
              <p>{studio.hours}</p>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

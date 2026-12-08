"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { looks } from "@/lib/looks"
import { photo } from "@/lib/photos"

function Arrow({ dir }: { dir: "prev" | "next" }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d={dir === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

/**
 * Recent looks as a native scroll-snap strip: swipe works with no JavaScript,
 * and the arrow buttons are a progressive enhancement that just scroll it.
 */
export function LooksCarousel() {
  const ref = useRef<HTMLUListElement>(null)
  const [can, setCan] = useState({ prev: false, next: true })

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    setCan({ prev: el.scrollLeft > 8, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 })
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    update()
    el.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update) }
  }, [update])

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: "smooth" })
  }

  return (
    <div className="relative">
      <div className="mb-5 hidden justify-end gap-2 md:flex">
        <button type="button" className="btn btn-circle btn-outline border-rose/40 text-plum" aria-label="Previous looks" disabled={!can.prev} onClick={() => scrollBy(-1)}><Arrow dir="prev" /></button>
        <button type="button" className="btn btn-circle btn-outline border-rose/40 text-plum" aria-label="Next looks" disabled={!can.next} onClick={() => scrollBy(1)}><Arrow dir="next" /></button>
      </div>
      <ul ref={ref} className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-2 [scrollbar-width:none] md:-mx-2 md:px-2 [&::-webkit-scrollbar]:hidden" aria-label="Recent looks">
        {looks.slice(0, 8).map((l, i) => {
          const p = photo(l.photoKey)
          return (
            <li key={l.id} className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]">
              <Link href={`/looks#${l.id}`} className="group block">
                <div className="relative aspect-4/5 overflow-hidden rounded-[1.5rem] bg-blush">
                  <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 78vw" quality={72} loading={i < 3 ? "eager" : "lazy"}
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(.22,.61,.36,1)] group-hover:scale-105" />
                </div>
                <p className="mt-4 line-clamp-2 leading-relaxed text-plum-soft">{l.caption}</p>
                <p className="mt-2 flex flex-wrap gap-2">
                  {l.tags.map((t) => <span key={t} className="rounded-full bg-blush-soft px-3 py-1 text-xs font-medium text-rose-deep">{t}</span>)}
                </p>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

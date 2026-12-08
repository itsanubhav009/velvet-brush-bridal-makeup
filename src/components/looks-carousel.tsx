"use client"

import useEmblaCarousel from "embla-carousel-react"
import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { looks } from "@/lib/looks"
import { photo } from "@/lib/photos"

function Arrow({ dir }: { dir: "prev" | "next" }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d={dir === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

/** Recent looks, swipeable on mobile with arrow buttons on desktop. */
export function LooksCarousel() {
  const [ref, api] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps" })
  const [can, setCan] = useState({ prev: false, next: true })
  const update = useCallback(() => { if (api) setCan({ prev: api.canScrollPrev(), next: api.canScrollNext() }) }, [api])
  useEffect(() => {
    if (!api) return
    api.on("select", update).on("reInit", update)
    return () => { api.off("select", update).off("reInit", update) }
  }, [api, update])

  const items = looks.slice(0, 8)
  return (
    <div className="relative">
      <div className="mb-5 hidden justify-end gap-2 md:flex">
        <button type="button" className="btn btn-circle btn-outline border-rose/40 text-plum" aria-label="Previous looks" disabled={!can.prev} onClick={() => api?.scrollPrev()}><Arrow dir="prev" /></button>
        <button type="button" className="btn btn-circle btn-outline border-rose/40 text-plum" aria-label="Next looks" disabled={!can.next} onClick={() => api?.scrollNext()}><Arrow dir="next" /></button>
      </div>
      <div ref={ref} className="-mx-2 overflow-hidden" aria-roledescription="carousel" aria-label="Recent looks">
        <div className="flex touch-pan-y">
          {items.map((l, i) => {
            const p = photo(l.photoKey)
            return (
              <div key={l.id} className="min-w-0 shrink-0 grow-0 basis-[78%] px-2 sm:basis-[46%] lg:basis-[31%]" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
                <Link href={`/looks#${l.id}`} className="group block">
                  <div className="relative aspect-4/5 overflow-hidden rounded-[1.5rem] bg-blush">
                    <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 78vw" quality={72}
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(.22,.61,.36,1)] group-hover:scale-105" />
                  </div>
                  <p className="mt-4 line-clamp-2 leading-relaxed text-plum-soft">{l.caption}</p>
                  <p className="mt-2 flex flex-wrap gap-2">
                    {l.tags.map((t) => <span key={t} className="rounded-full bg-blush-soft px-3 py-1 text-xs font-medium text-rose-deep">{t}</span>)}
                  </p>
                </Link>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

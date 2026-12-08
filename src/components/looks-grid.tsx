"use client"

import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { allTags, looks, type Look } from "@/lib/looks"
import { photo } from "@/lib/photos"
import { useToday } from "@/lib/store"
import { addDays, shortDate } from "@/lib/calendar"

function Stat({ icon, n }: { icon: "heart" | "comment"; n: number }) {
  const d = icon === "heart"
    ? "M12 20s-7-4.6-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.4 12 20 12 20z"
    : "M20 12a7 7 0 0 1-9.9 6.4L5 20l1.6-4.5A7 7 0 1 1 20 12z"
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      <span className="vb-num">{n}</span>
    </span>
  )
}

export function LooksGrid() {
  const [tag, setTag] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const today = useToday()
  const reduced = useReducedMotion()
  const shown = useMemo(() => (tag ? looks.filter((l) => l.tags.includes(tag)) : looks), [tag])
  const current = shown.find((l) => l.id === open)
  const index = current ? shown.indexOf(current) : -1

  useEffect(() => {
    if (!current) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null)
      if (e.key === "ArrowLeft" && index > 0) setOpen(shown[index - 1].id)
      if (e.key === "ArrowRight" && index < shown.length - 1) setOpen(shown[index + 1].id)
    }
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = "" }
  }, [current, index, shown])

  const posted = (l: Look) => (today ? shortDate(addDays(today, -l.daysAgo)) : null)

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter looks by tag">
        <button type="button" onClick={() => setTag(null)} aria-pressed={tag === null}
          className={`min-h-11 rounded-full px-5 text-[15px] font-medium transition-colors ${tag === null ? "bg-plum text-blush" : "bg-blush-soft text-plum hover:bg-blush"}`}>
          All looks
        </button>
        {allTags.map((t) => (
          <button key={t} type="button" onClick={() => setTag(t === tag ? null : t)} aria-pressed={t === tag} data-testid="tag-filter"
            className={`min-h-11 rounded-full px-5 text-[15px] font-medium capitalize transition-colors ${t === tag ? "bg-plum text-blush" : "bg-blush-soft text-plum hover:bg-blush"}`}>
            {t}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-plum-soft" aria-live="polite" data-testid="look-count">
        {shown.length} {shown.length === 1 ? "post" : "posts"}{tag ? ` tagged “${tag}”` : ""}
      </p>

      <ul className="mt-5 grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3" data-testid="looks-grid">
        {shown.map((l, i) => {
          const p = photo(l.photoKey)
          return (
            <li key={l.id} id={l.id} className="scroll-mt-28">
              <button type="button" onClick={() => setOpen(l.id)} data-testid="look-tile"
                className="group relative block aspect-square w-full overflow-hidden rounded-xl bg-blush focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
                aria-label={`Open post: ${l.caption.slice(0, 60)}…`}>
                <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 33vw, 50vw" quality={62} loading={i < 4 ? "eager" : "lazy"}
                  className="object-cover transition-transform duration-500 ease-[cubic-bezier(.22,.61,.36,1)] group-hover:scale-[1.04]" />
                <span className="pointer-events-none absolute inset-0 hidden items-center justify-center gap-5 bg-plum/55 text-sm font-semibold text-cream opacity-0 transition-opacity group-hover:opacity-100 md:flex">
                  <Stat icon="heart" n={l.likes} /><Stat icon="comment" n={l.comments} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <AnimatePresence>
        {current && (
          <motion.div className="fixed inset-0 z-[60] flex items-center justify-center bg-plum/80 p-0 md:p-6" role="dialog" aria-modal="true" aria-label="Post"
            initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduced ? undefined : { opacity: 0 }} transition={{ duration: 0.2 }}
            onClick={(e) => { if (e.target === e.currentTarget) setOpen(null) }} data-testid="look-dialog">
            <motion.div className="flex h-full w-full max-w-5xl flex-col overflow-y-auto bg-cream md:h-auto md:max-h-[88vh] md:flex-row md:overflow-hidden md:rounded-[1.5rem]"
              initial={reduced ? false : { scale: 0.97, y: 12 }} animate={{ scale: 1, y: 0 }} exit={reduced ? undefined : { scale: 0.98, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 0.61, 0.36, 1] }}>
              <div className="relative aspect-square shrink-0 bg-blush md:aspect-auto md:w-[58%]">
                <Image src={photo(current.photoKey).src} alt={photo(current.photoKey).alt} fill sizes="(min-width: 768px) 640px, 100vw" quality={80} className="object-cover" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col p-6 md:p-8">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm text-plum-soft">{posted(current) ?? "Recently"}</p>
                  <button type="button" onClick={() => setOpen(null)} className="btn btn-circle btn-ghost -mr-2 -mt-2" aria-label="Close post">
                    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                  </button>
                </div>
                <p className="mt-4 text-lg leading-relaxed">{current.caption}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {current.tags.map((t) => <span key={t} className="rounded-full bg-blush-soft px-3 py-1 text-sm capitalize text-rose-deep">{t}</span>)}
                </div>
                <div className="mt-6 flex items-center gap-6 border-t border-line pt-5 text-plum-soft">
                  <Stat icon="heart" n={current.likes} /><Stat icon="comment" n={current.comments} />
                </div>
                <p className="mt-4 text-xs text-plum-soft">Photograph: {photo(current.photoKey).credit} via Pexels. Sample content.</p>
                <div className="mt-auto flex gap-3 pt-6">
                  <button type="button" className="btn flex-1 rounded-full border-plum/20 bg-cream text-plum" disabled={index <= 0} onClick={() => setOpen(shown[index - 1].id)} data-testid="look-prev">Previous</button>
                  <button type="button" className="btn flex-1 rounded-full border-plum/20 bg-cream text-plum" disabled={index >= shown.length - 1} onClick={() => setOpen(shown[index + 1].id)} data-testid="look-next">Next</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

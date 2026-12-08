import type { Metadata } from "next"
import Link from "next/link"
import { InstagramNote } from "@/components/instagram-note"
import { LooksGrid } from "@/components/looks-grid"
import { studio } from "@/lib/site"

export const metadata: Metadata = { title: "Looks", description: "Bridal, party and editorial makeup looks from the Velvet Brush studio in Sydney.", alternates: { canonical: "/looks" } }

export default function LooksPage() {
  return (
    <>
      <header className="vb-wash">
        <div className="vb-container pt-12 pb-10 md:pt-20 md:pb-14">
          <p className="vb-eyebrow">Gallery</p>
          <h1 className="mt-5 max-w-3xl text-[42px] leading-[1.05] md:text-[68px]">Looks from the chair.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-plum-soft">
            Soft glam, natural skin and the occasional glitter lid. Filter by what you&rsquo;re after, or follow along at <span className="font-medium text-plum">@{studio.instagram}</span>.
          </p>
        </div>
      </header>
      <div className="vb-container pb-16 md:pb-24">
        <LooksGrid />
        <div className="mt-12"><InstagramNote /></div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] bg-blush-soft p-8">
          <p className="max-w-md font-display text-2xl">Seen something you like? Check if your date is free.</p>
          <Link href="/book" className="btn btn-primary btn-lg rounded-full px-8 font-semibold">Check your date</Link>
        </div>
      </div>
    </>
  )
}

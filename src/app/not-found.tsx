import Link from "next/link"

export default function NotFound() {
  return (
    <div className="vb-container py-24 text-center md:py-36">
      <p className="vb-eyebrow">404</p>
      <h1 className="mt-5 text-[44px] leading-tight md:text-[68px]">That page has moved on.</h1>
      <p className="mt-4 text-lg text-plum-soft">Try the looks gallery, or check whether your date is free.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/looks" className="btn btn-primary btn-lg rounded-full px-8 font-semibold">See the looks</Link>
        <Link href="/book" className="btn btn-lg rounded-full border-plum/20 bg-cream px-8 font-semibold text-plum">Check your date</Link>
      </div>
    </div>
  )
}

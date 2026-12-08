/** Google reviews in its honest not-connected state: no quotes or stars until a real profile is linked. */
export function ReviewsWidget() {
  return (
    <div className="rounded-[1.5rem] border border-dashed border-rose/40 bg-blush-soft p-6 md:p-9" data-testid="reviews-widget">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-xl">Google reviews</p>
        <span className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-plum-soft">
          <span className="size-1.5 rounded-full bg-plum-soft" aria-hidden="true" /> Not connected
        </span>
      </div>
      <p className="mt-3 max-w-prose leading-relaxed text-plum-soft">Reviews appear here once the studio connects its Google Business Profile, each one linking to the original. We don&rsquo;t show quotes or star ratings we can&rsquo;t link to.</p>
    </div>
  )
}

import { studio } from "@/lib/site"

/** The gallery is seed data until an Instagram Graph API token is set; this says so plainly. */
export function InstagramNote() {
  return (
    <div className="rounded-[1.5rem] border border-dashed border-rose/40 bg-blush-soft p-6 md:p-8" data-testid="instagram-note">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-xl">Instagram feed</p>
        <span className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-plum-soft">
          <span className="size-1.5 rounded-full bg-plum-soft" aria-hidden="true" /> Not connected
        </span>
      </div>
      <p className="mt-3 max-w-prose leading-relaxed text-plum-soft">
        With <code className="rounded bg-cream px-1.5 py-0.5 text-[13px]">INSTAGRAM_TOKEN</code> set, the grid above pulls the studio&rsquo;s latest posts from the Instagram Graph API and falls back to these looks if the call fails. Until then it shows sample posts for <span className="font-medium text-plum">@{studio.instagram}</span>, and the photographs are stock images rather than the studio&rsquo;s own work.
      </p>
    </div>
  )
}

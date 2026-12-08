/** Velvet Brush mark: a soft brush stroke arc inside a rounded square. */
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="12" fill="#3B1F2B" />
      <path d="M11 27c0-7.5 4-14 9-14 3.2 0 5 2.4 5 5.6 0 5.2-4.4 9.4-9.6 9.4H11z" fill="#F6E3E1" opacity=".9" />
      <path d="M22.5 13.5c3.4.6 6.5 3.9 6.5 8.2 0 4-2.6 6.3-5.6 6.3" fill="none" stroke="#B76E79" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="28.5" cy="12.5" r="2" fill="#B76E79" />
    </svg>
  )
}

export function Wordmark({ light = false, size = 36 }: { light?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-3">
      <Mark size={size} />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[21px] tracking-[-0.01em] ${light ? "text-blush" : "text-plum"}`}>Velvet Brush</span>
        <span className={`mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.3em] ${light ? "text-rose-on-dark" : "text-rose-deep"}`}>Bridal makeup</span>
      </span>
    </span>
  )
}

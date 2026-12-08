/**
 * Scroll reveal with no JavaScript: a scroll-driven animation on a view() timeline.
 * Browsers without support (and anyone with reduced motion) simply see the content,
 * so nothing is ever hidden behind a script that failed to run.
 */
export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <div className={`vb-reveal ${className ?? ""}`} style={delay ? ({ "--vb-reveal-delay": `${delay}s` } as React.CSSProperties) : undefined}>
      {children}
    </div>
  )
}

import type { Metadata } from "next"
import { Suspense } from "react"
import { BookingFlow } from "@/components/booking/booking-flow"

export const metadata: Metadata = { title: "Book a date", description: "Check your date, build your booking and hold it with a deposit.", alternates: { canonical: "/book" } }

export default function BookPage() {
  return (
    <Suspense fallback={<div className="vb-container py-24"><div className="h-96 animate-pulse rounded-[1.5rem] bg-blush-soft" /></div>}>
      <BookingFlow />
    </Suspense>
  )
}

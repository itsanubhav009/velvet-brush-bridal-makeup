import type { Metadata } from "next"
import { AdminPanel } from "@/components/admin/admin-panel"

export const metadata: Metadata = { title: "Studio admin", alternates: { canonical: "/admin" } }

export default function AdminPage() {
  return (
    <div className="vb-container pt-10 md:pt-16">
      <p className="vb-eyebrow">Studio admin</p>
      <h1 className="mt-4 text-[34px] leading-tight md:text-5xl">Bookings &amp; diary</h1>
      <p className="mt-4 max-w-2xl text-plum-soft">Deposits, upcoming bookings and the dates you&rsquo;re not available. Demo admin: changes save in this browser only and show on the public booking calendar straight away. A live studio adds sign-in and a database.</p>
      <div className="mt-10"><AdminPanel /></div>
    </div>
  )
}

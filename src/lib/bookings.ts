"use client"

import { createStore } from "./store"

export type DepositStatus = "unpaid" | "paid" | "refunded" | "forfeited"
export type BookingStatus = "enquiry" | "confirmed" | "completed" | "cancelled"
export type Booking = {
  ref: string
  createdAt: string
  packageSlug: string
  date: string
  time: string
  people: number
  zoneId: string
  addons: string[]
  venue?: string
  name: string
  email: string
  phone: string
  notes?: string
  total: number
  deposit: number
  depositStatus: DepositStatus
  status: BookingStatus
  /** "live" when a real Stripe Checkout session was created, "demo" otherwise. */
  paymentMode: "demo" | "live"
  seed?: boolean
}

/** Sample bookings so the admin diary is never empty. Names are fictional. */
export const seedBookings: Booking[] = [
  { ref: "VB-4K7M2P", createdAt: "2026-12-02T03:12:00Z", packageSlug: "bridal-day", date: "2027-03-20", time: "06:30", people: 4, zoneId: "east", addons: ["lashes-premium", "hair"], venue: "Bondi, private residence", name: "Elena Marchetti", email: "elena@example.com", phone: "0491 570 201", notes: "Ceremony at 11am, photographer arrives 9:30.", total: 1620, deposit: 490, depositStatus: "paid", status: "confirmed", paymentMode: "demo", seed: true },
  { ref: "VB-9XQ4LD", createdAt: "2026-12-04T22:40:00Z", packageSlug: "bridal-trial", date: "2027-01-16", time: "10:00", people: 1, zoneId: "studio", addons: [], name: "Priya Raghavan", email: "priya@example.com", phone: "0491 570 338", total: 190, deposit: 100, depositStatus: "paid", status: "confirmed", paymentMode: "demo", seed: true },
  { ref: "VB-2WR8NB", createdAt: "2026-12-05T08:05:00Z", packageSlug: "party-makeup", date: "2026-12-31", time: "15:30", people: 2, zoneId: "inner", addons: ["lashes-premium"], venue: "Darlinghurst apartment", name: "Sophie Nguyen", email: "sophie@example.com", phone: "0491 570 442", total: 430, deposit: 130, depositStatus: "unpaid", status: "enquiry", paymentMode: "demo", seed: true },
  { ref: "VB-6HT3VC", createdAt: "2026-11-28T01:20:00Z", packageSlug: "bridal-day", date: "2027-02-13", time: "07:00", people: 6, zoneId: "north", addons: ["second-artist", "hair"], venue: "Manly, beach house", name: "Charlotte Deakin", email: "charlotte@example.com", phone: "0491 570 519", notes: "Six in the bridal party, two cars.", total: 2440, deposit: 730, depositStatus: "paid", status: "confirmed", paymentMode: "demo", seed: true },
  { ref: "VB-1ZB5KF", createdAt: "2026-11-20T04:55:00Z", packageSlug: "bridal-day", date: "2026-11-29", time: "06:00", people: 3, zoneId: "regional", addons: ["early-start"], venue: "Pokolbin, Hunter Valley", name: "Mia Alcott", email: "mia@example.com", phone: "0491 570 663", total: 1430, deposit: 430, depositStatus: "paid", status: "completed", paymentMode: "demo", seed: true },
  { ref: "VB-8NC2QJ", createdAt: "2026-11-12T11:30:00Z", packageSlug: "party-makeup", date: "2026-11-21", time: "14:30", people: 1, zoneId: "studio", addons: [], name: "Dana Fitzgerald", email: "dana@example.com", phone: "0491 570 714", notes: "Cancelled 9 days out: deposit forfeited under the policy.", total: 160, deposit: 100, depositStatus: "forfeited", status: "cancelled", paymentMode: "demo", seed: true },
]

export const localBookings = createStore<Booking[]>("vb-bookings-v1", [])
export const bookingEdits = createStore<Record<string, Partial<Booking>>>("vb-booking-edits-v1", {})
/** Dates the artist has manually blocked out in /admin, on top of the seeded diary. */
export const extraBlackouts = createStore<string[]>("vb-blackouts-v1", [])

export const newRef = () => `VB-${Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("")}`

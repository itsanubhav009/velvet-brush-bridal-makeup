export type Addon = { id: string; name: string; price: number; detail: string; per?: "person" | "booking" }
export type Pkg = {
  slug: string
  name: string
  kind: "bridal" | "trial" | "party" | "group"
  price: number
  /** Minutes in the chair for the lead person. */
  duration: number
  blurb: string
  includes: string[]
  notes?: string
  /** Smallest party we will book this package for. */
  minPeople?: number
  popular?: boolean
  photo: string
}

/** Prices in AUD, sample content for a demonstration studio. */
export const packages: Pkg[] = [
  {
    slug: "bridal-day", name: "Bridal day", kind: "bridal", price: 480, duration: 90, popular: true,
    blurb: "Your wedding-day makeup, from skin prep to the last set of lashes, with touch-ups before you leave.",
    includes: ["Skin prep and priming", "Long-wear base matched in daylight", "Individual or strip lashes", "Lip touch-up kit to take with you", "30 minutes of on-site touch-ups", "Timeline planning with your photographer"],
    photo: "bride-lipstick",
  },
  {
    slug: "bridal-trial", name: "Bridal trial", kind: "trial", price: 190, duration: 120,
    blurb: "A full run-through at the studio, 6–10 weeks before the day. We photograph the look and write down every product.",
    includes: ["Two full looks if you'd like to compare", "Photos in daylight and flash", "Written product list", "Notes carried through to the day", "Credited against your bridal day booking"],
    notes: "Deducted from your bridal day balance when you book both.",
    photo: "eyeshadow-application",
  },
  {
    slug: "party-makeup", name: "Party & events", kind: "party", price: 160, duration: 60,
    blurb: "Birthdays, formals, engagement parties and black-tie. Soft glam through to a full cut crease.",
    includes: ["Skin prep and priming", "Full face with lashes", "Studio or on-location", "Finished in 60 minutes"],
    photo: "glitter-eyes",
  },
  {
    slug: "bridal-party", name: "Bridal party", kind: "group", price: 140, duration: 45, minPeople: 2,
    blurb: "Per person for bridesmaids, mothers and anyone else getting ready with you. Booked alongside a bridal day.",
    includes: ["Per-person price", "Scheduled to your morning timeline", "Lashes included", "A second artist above five people"],
    notes: "Minimum two people. Add to a bridal day booking.",
    photo: "artist-eyeshadow-kit",
  },
]
export const packageBySlug = (s: string) => packages.find((p) => p.slug === s)

export const addons: Addon[] = [
  { id: "lashes-premium", name: "Premium individual lashes", price: 35, detail: "Russian-volume individuals, applied cluster by cluster.", per: "person" },
  { id: "hair", name: "Hair styling", price: 150, detail: "By our hair stylist, booked alongside makeup.", per: "person" },
  { id: "early-start", name: "Early start before 6am", price: 90, detail: "For sunrise ceremonies and long drives.", per: "booking" },
  { id: "second-artist", name: "Second artist", price: 320, detail: "Halves the time for parties of six or more.", per: "booking" },
]
export const addonById = (id: string) => addons.find((a) => a.id === id)

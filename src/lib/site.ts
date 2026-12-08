/** Sample studio. Fictional: Ofcom/ACMA drama numbers, example.com email, suburb only. */
export const studio = {
  name: "Velvet Brush",
  tagline: "Bridal makeup, Sydney",
  area: "Surry Hills, Sydney",
  phoneDisplay: "0491 570 156",
  phoneHref: "tel:+61491570156",
  /** Click-to-chat uses the international form with no +, per WhatsApp's documented wa.me format. */
  whatsapp: "61491570156",
  email: "hello@example.com",
  hours: "Tue–Sat, 7am–6pm",
  instagram: "velvetbrush.sample",
} as const
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://velvet-brush-bridal-makeup.vercel.app"
export const nav = [
  { href: "/looks", label: "Looks" },
  { href: "/services", label: "Services" },
  { href: "/policies", label: "Policies" },
] as const

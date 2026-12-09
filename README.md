# Velvet Brush

**A booking site for bridal makeup artists: an Instagram-style looks gallery, a calendar that shows which dates are actually free, travel fees priced by distance, and a deposit taken online through Stripe.**

**Live:** https://velvet-brush-bridal-makeup.vercel.app · **Book:** [/book](https://velvet-brush-bridal-makeup.vercel.app/book) · **Admin:** [/admin](https://velvet-brush-bridal-makeup.vercel.app/admin)

![Velvet Brush: bridal makeup booking site](screenshots/cover.png)

## What it does

- **Looks gallery:** an Instagram-style square grid with tag filters, a lightbox you can page through with the arrow keys, and like/comment counts. An Instagram Graph API adapter swaps the seed posts for the studio's real feed when a token is set, and falls back to the seed posts if the call fails.
- **Six-step booking (signature):**
  1. **Package** — bridal day, trial, party or bridal party;
  2. **Date** — a month calendar where booked dates are struck out and the studio's closed days are disabled;
  3. **Time** — morning "ready by" slots for weddings, studio hours otherwise, plus how many people need makeup;
  4. **Where** — the studio, or on location with a flat travel fee by distance band;
  5. **Details** — name, email, mobile, notes and optional add-ons;
  6. **Deposit** — 30% (minimum $100) through Stripe Checkout.

  A running quote sits beside every step, with the line items, total, deposit and remaining balance.
- **Confirmation with a pre-filled WhatsApp message:** the button opens a `wa.me` chat with the reference, package, date, time and total already written, so the client sends it rather than the studio chasing them.
- **Prices are recalculated on the server.** The checkout route re-prices the booking from the chosen options, so a tampered client total can't lower the deposit.
- **Policies page:** deposit, balance, rescheduling and a cancellation table by notice period.
- **Studio admin:** upcoming and past bookings, deposit status per booking (due, paid, refunded, forfeited), booking status, and a blackout calendar. Blocking a date removes it from the public booking calendar straight away.
- **Honest sample studio:** fictional contact details, no invented reviews, a Google reviews widget in its not-connected state, and a note on the gallery saying the photographs are stock images rather than the studio's own work. Every page is noindex.

## Screens

| | |
|---|---|
| ![Home](screenshots/desktop-home.png) | ![Looks gallery](screenshots/desktop-looks.png) |
| ![Date picker](screenshots/desktop-booking-date.png) | ![Deposit step](screenshots/desktop-booking-deposit.png) |
| ![Admin bookings](screenshots/desktop-admin.png) | ![Blackout calendar](screenshots/desktop-admin-calendar.png) |

| Mobile: date | Mobile: where | Mobile: deposit | Mobile: confirmed |
|---|---|---|---|
| ![Date](screenshots/mobile-booking-date.png) | ![Where](screenshots/mobile-booking-where.png) | ![Deposit](screenshots/mobile-booking-deposit.png) | ![Confirmed](screenshots/mobile-booking-confirmed.png) |

Walkthrough video (mobile): [`screenshots/walkthrough.webm`](screenshots/walkthrough.webm) · [MP4](screenshots/walkthrough.mp4)

## Stack

- **Framework:** Next.js 16 (App Router, Cache Components), React 19, TypeScript (strict)
- **UI kit:** daisyUI 5 on Tailwind CSS v4, with a custom "velvet" theme (blush, rose and plum; pill radii)
- **Type:** Playfair Display and DM Sans via `next/font`
- **Motion:** CSS scroll-driven reveals (`animation-timeline: view()`), which degrade to visible content where unsupported; Motion for the gallery lightbox and step transitions

- **Validation:** zod, shared by the booking form and the API route
- **Adapters:** Stripe Checkout (REST, no SDK), Resend, a booking webhook, and the Instagram Graph API
- **Testing and hosting:** Playwright, ESLint, Vercel

## Architecture

Packages, travel zones, add-ons and the sample diary are typed data. `quote()` is a pure function over the chosen options, so the same code prices the summary in the browser and the deposit on the server. The calendar seeds a deterministic set of booked dates from the current date, then merges in whatever the artist has blocked in `/admin`, which is held in a small browser store — so the admin changes the public calendar with no backend.

`POST /api/checkout` validates with the shared zod schema, rate-limits by IP, drops honeypot submissions, re-prices the booking, notifies whichever adapters have keys, and then either returns a Stripe Checkout URL or answers `{ mode: "demo" }`.

```mermaid
flowchart LR
  V[Visitor] --> G[Looks gallery] -->|INSTAGRAM_TOKEN| IG[Instagram Graph API]
  G -->|no token| Seed[(Seed posts)]
  V --> B[Booking: package to date to time to where to details]
  Cal[(Seeded diary + admin blackouts)] --> B
  B --> Q[quote: package + people + travel + add-ons]
  Q --> API[/api/checkout · zod · rate limit · re-price/]
  API -->|STRIPE_SECRET_KEY| SC[Stripe Checkout]
  API -->|no key| Demo[Demo deposit]
  API -->|RESEND_* or BOOKING_WEBHOOK_URL| N[Studio inbox · CRM]
  SC --> C[Confirmation + pre-filled WhatsApp]
  Demo --> C
  B --> S[(Browser store)] --> A[/admin: deposits + blackout calendar/] --> Cal
```

## Run it

```bash
pnpm install
pnpm dev                       # http://localhost:3000
pnpm lint && pnpm typecheck && pnpm build
pnpm start --port 3700 &
pnpm test:e2e                  # Playwright, against :3700
BASE_URL=https://velvet-brush-bridal-makeup.vercel.app pnpm test:e2e
BASE_URL=https://velvet-brush-bridal-makeup.vercel.app pnpm shots
```

## Environment variables

Nothing is required. See `.env.example`.

| Variable | Turns on |
|---|---|
| `STRIPE_SECRET_KEY` | Takes the deposit through Stripe Checkout instead of simulating it |
| `RESEND_API_KEY`, `RESEND_FROM`, `STUDIO_EMAIL` | Emails the studio each booking |
| `BOOKING_WEBHOOK_URL`, `BOOKING_WEBHOOK_SECRET` | POSTs each booking to a calendar or CRM automation |
| `INSTAGRAM_TOKEN`, `INSTAGRAM_USER_ID` | Pulls the looks gallery from the studio's real Instagram feed |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata |

## Lighthouse

Mobile, measured on the live site with Lighthouse 13.7.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| `/` home | 91 | 100 | 100 | 100 | 3.5 s | 0 |
| `/looks` | 100 | 100 | 100 | 100 | 1.2 s | 0 |
| `/services` | 100 | 100 | 100 | 100 | 1.8 s | 0 |
| `/book` | 97 | 100 | 100 | 100 | 2.6 s | 0 |
| `/policies` | 100 | 100 | 100 | 100 | 1.2 s | 0 |
| `/admin` | 100 | 100 | 100 | 100 | 1.0 s | 0 |

Measured 9 December 2026.

The home page scores 91 rather than the 95+ of the rest of the site, entirely on Lighthouse's
simulated LCP. Measured in a real browser the home LCP is **0.4 s**, the filmstrip is complete by
1.5 s, and every other metric is clean (TBT 0 ms, CLS 0). The simulated figure barely moves when
the hero image, the webfonts or the background gradients are removed one at a time, so it reflects
Lighthouse's model of this page rather than work a visitor actually waits for.

SEO note: Velvet Brush is a sample business, so every page is `noindex` for all search engines and
can never rank as a real studio. Only the Internet Archive's crawler is allowed, which is why
Lighthouse's crawlability check passes.

## Image credits

All photographs are from Pexels contributors under the Pexels licence, resized to 1600px. They are stock images used as placeholders, not the work of any real studio, and the gallery page says so.

| Image | Photographer |
|---|---|
| artist-eyeshadow-kit | [Kamaji Ogino](https://www.pexels.com/photo/5065854/) |
| bouquet-babys-breath | [Anna Khomutova](https://www.pexels.com/photo/31046060/) |
| bouquet-rings-table | [Andrea Prochilo](https://www.pexels.com/photo/34241952/) |
| bouquet-roses | [R Quiros](https://www.pexels.com/photo/1808178/) |
| bouquet-stairs | [Bruno Mattos](https://www.pexels.com/photo/30190595/) |
| bride-getting-ready | [rebornfilmes](https://www.pexels.com/photo/37710473/) |
| bride-lipstick | [rebornfilmes](https://www.pexels.com/photo/35538643/) |
| bride-robe-veil | [Ivonne Adame](https://www.pexels.com/photo/8869449/) |
| brushes-dried-flowers | [Laark Studio](https://www.pexels.com/photo/7446413/) |
| brushes-flatlay | [Mart Production](https://www.pexels.com/photo/7290181/) |
| brushes-jar | [Suzy Hazelwood](https://www.pexels.com/photo/1472098/) |
| brushes-marble | [Karola G](https://www.pexels.com/photo/4938499/) |
| brushes-pink | [By Natallia](https://www.pexels.com/photo/15898028/) |
| eyeliner-close | [Karola G](https://www.pexels.com/photo/7588617/) |
| eyeshadow-application | [Kampus Production](https://www.pexels.com/photo/7514850/) |
| flatlay-palette-brushes | [Freestockpro](https://www.pexels.com/photo/12955613/) |
| flatlay-shoes-rings | [Halyna Bolekhan](https://www.pexels.com/photo/39183510/) |
| glitter-eyes | [Yan Krukau](https://www.pexels.com/photo/7314265/) |
| glitter-palette | [Kampus Production](https://www.pexels.com/photo/7514865/) |
| lipglosses-marble | [Karola G](https://www.pexels.com/photo/4938271/) |
| lipstick-pattern | [DS Stories](https://www.pexels.com/photo/7256147/) |
| lipsticks-marble | [Karola G](https://www.pexels.com/photo/4889718/) |
| lipsticks-three | [DS Stories](https://www.pexels.com/photo/7256096/) |
| mascara-close | [Brian Kimotho](https://www.pexels.com/photo/9734102/) |
| palette-mirror | [Freestocks](https://www.pexels.com/photo/457704/) |
| palette-shades | [Suzy Hazelwood](https://www.pexels.com/photo/3689976/) |
| palette-wooden | [Greta Hoffman](https://www.pexels.com/photo/7675878/) |
| rings-on-bouquet | [Iwashere](https://www.pexels.com/photo/15110344/) |
| swatches-on-arm | [George Milton](https://www.pexels.com/photo/6954002/) |

Velvet Brush, its prices, bookings and contact details are sample content.

---

Built by Boolean Works — [booleanworks.com](https://booleanworks.com) — available for projects like this.

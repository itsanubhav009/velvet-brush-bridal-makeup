import type { Metadata, Viewport } from "next"
import { DM_Sans, Playfair_Display } from "next/font/google"
import { SiteFooter } from "@/components/site/footer"
import { SiteHeader } from "@/components/site/header"
import { siteUrl } from "@/lib/site"
import "./globals.css"

const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" })
// The italic face is only used for a few accent words, so it is kept off the critical path:
// the roman face paints first and the italic swaps in when it arrives.
const playfairItalic = Playfair_Display({ variable: "--font-playfair-italic", subsets: ["latin"], style: ["italic"], display: "swap", preload: false })
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], display: "swap" })

const title = "Velvet Brush · Bridal makeup in Sydney"
const description = "Bridal and event makeup in Surry Hills, travelling across Sydney. See the looks, check your date and book with a deposit online."

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s · Velvet Brush" },
  description,
  applicationName: "Velvet Brush",
  // Sample business: noindex for every search engine so it never ranks as a real studio.
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  other: { "archive.org_bot": "index, follow" },
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Velvet Brush", title, description, locale: "en_AU", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Velvet Brush bridal makeup website" }] },
  icons: { icon: "/icon.svg" },
}

export const viewport: Viewport = { themeColor: "#F6E3E1" }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" data-theme="velvet" className={`${playfair.variable} ${playfairItalic.variable} ${dmSans.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-plum focus:px-5 focus:py-3 focus:text-blush">Skip to content</a>
        <SiteHeader />
        <main id="main" className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}

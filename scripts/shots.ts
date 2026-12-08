/**
 * Screenshots, walkthrough video and cover images.
 *   BASE_URL=https://velvet-brush-bridal-makeup.vercel.app pnpm shots
 *   pnpm shots compose   (re-compose covers from existing screenshots)
 */
import { chromium, type Browser, type Page } from "@playwright/test"
import { copyFile, mkdir, readdir, rename, rm } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { execFileSync } from "node:child_process"

const BASE = process.env.BASE_URL ?? "http://localhost:3700"
const ROOT = process.cwd()
const OUT = path.join(ROOT, "screenshots")
const UPWORK = path.join(ROOT, "upwork")

async function go(page: Page, url: string) {
  for (let i = 1; ; i++) {
    try { await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 }); return } catch (e) { if (i >= 3) throw e; await page.waitForTimeout(1500) }
  }
}
async function prep(page: Page, scroll = true) {
  await page.waitForLoadState("networkidle", { timeout: 60_000 }).catch(() => {})
  await page.addStyleTag({ content: "nextjs-portal{display:none!important} *{caret-color:transparent!important} .vb-reveal{animation:none!important}" })
  await page.evaluate(() => document.fonts.ready)
  if (scroll) {
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) }
      window.scrollTo(0, 0)
    })
    await page.waitForLoadState("networkidle").catch(() => {})
  }
  await page.waitForTimeout(600)
}
const shot = async (page: Page, name: string, full = false) => { await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: full }); console.log("  ✓", name) }
const scrollTo = async (page: Page, selector: string, offset = 100) => {
  await page.locator(selector).first().evaluate((el, o) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o), offset)
  await page.waitForTimeout(600)
}

/** Walks the booking flow to a named step so each screenshot shows the step it is named after. */
type Step = "package" | "date" | "time" | "where" | "details" | "deposit"
const ORDER: Step[] = ["package", "date", "time", "where", "details", "deposit"]

async function booking(page: Page, stop: Step, opts: { pkg?: string; zone?: string; extraPeople?: number } = {}) {
  const want = ORDER.indexOf(stop)
  await go(page, `${BASE}/book${opts.pkg ? `?package=${opts.pkg}` : ""}`)
  await prep(page, false)
  if (want === 0) return
  await page.getByTestId("next").click() // → date
  if (want === 1) return
  await page.getByTestId("day-available").first().click()
  await page.getByTestId("next").click() // → time
  if (want === 2) return
  await page.getByTestId("time").nth(1).click()
  for (let i = 0; i < (opts.extraPeople ?? 0); i++) await page.getByRole("button", { name: "More people" }).click()
  await page.getByTestId("next").click() // → where
  if (want === 3) return
  if (opts.zone && opts.zone !== "studio") {
    await page.locator(`[data-testid="zone-option"][data-zone="${opts.zone}"]`).click()
    await page.getByTestId("venue").fill("Bondi, private residence")
  }
  await page.getByTestId("next").click() // → details
  await page.getByLabel("Full name").fill("Ava Lindgren")
  await page.getByLabel("Email").fill("ava@example.com")
  await page.getByLabel("Mobile").fill("0491 570 222")
  await page.getByTestId("addon").first().check()
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  if (want === 4) return
  await page.getByTestId("next").click() // → deposit
}

async function desktop(browser: Browser) {
  console.log("desktop")
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" })
  const page = await ctx.newPage()
  for (const [name, url] of [["desktop-home", "/"], ["desktop-looks", "/looks"], ["desktop-services", "/services"], ["desktop-policies", "/policies"]] as const) {
    await go(page, BASE + url)
    await prep(page)
    await shot(page, name)
    if (name === "desktop-home") await shot(page, "desktop-home-full", true)
  }
  await go(page, BASE + "/looks")
  await prep(page)
  await page.getByTestId("look-tile").nth(2).click()
  await page.getByTestId("look-dialog").waitFor()
  await page.waitForTimeout(600)
  await shot(page, "desktop-look-dialog")

  await booking(page, "date")
  await shot(page, "desktop-booking-date")
  await booking(page, "where", { extraPeople: 3 })
  await shot(page, "desktop-booking-where")
  await booking(page, "deposit", { zone: "east", extraPeople: 3 })
  await shot(page, "desktop-booking-deposit")

  await go(page, BASE + "/admin")
  await prep(page, false)
  await shot(page, "desktop-admin")
  await page.getByTestId("tab-calendar").click()
  await page.getByTestId("free-day").nth(2).click()
  await page.getByTestId("free-day").nth(6).click()
  await page.waitForTimeout(400)
  await shot(page, "desktop-admin-calendar")
  await page.getByTestId("tab-upcoming").click()
  await page.getByTestId("booking-row").first().click()
  await page.getByTestId("booking-detail").waitFor()
  await page.waitForTimeout(500)
  await shot(page, "desktop-admin-booking")
  await ctx.close()
}

async function mobile(browser: Browser) {
  console.log("mobile")
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: "reduce",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  })
  const page = await ctx.newPage()
  for (const [name, url] of [["mobile-home", "/"], ["mobile-looks", "/looks"], ["mobile-services", "/services"]] as const) {
    await go(page, BASE + url)
    await prep(page, false)
    await shot(page, name)
  }
  await booking(page, "date")
  await shot(page, "mobile-booking-date")
  await booking(page, "where", { extraPeople: 2 })
  await shot(page, "mobile-booking-where")
  await booking(page, "deposit", { zone: "east", extraPeople: 2 })
  await shot(page, "mobile-booking-deposit")
  await page.getByTestId("pay-deposit").click()
  await page.getByTestId("booking-confirmed").waitFor()
  await page.waitForTimeout(500)
  await shot(page, "mobile-booking-confirmed")
  await ctx.close()
}

async function video(browser: Browser) {
  console.log("video")
  for (const u of ["/", "/looks", "/book", "/services"]) await fetch(BASE + u).catch(() => {})
  const dir = path.join(OUT, "_video")
  await rm(dir, { recursive: true, force: true })
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, recordVideo: { dir, size: { width: 780, height: 1688 } } })
  const page = await ctx.newPage()
  const pause = (ms: number) => page.waitForTimeout(ms)
  const smooth = (y: number) => page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y)
  await page.goto(BASE + "/", { waitUntil: "load" })
  await pause(2000)
  await smooth(700)
  await pause(1600)
  await page.goto(BASE + "/looks", { waitUntil: "load" })
  await pause(1200)
  await page.getByTestId("tag-filter").filter({ hasText: "Bridal" }).first().tap()
  await pause(1100)
  await page.getByTestId("look-tile").first().tap()
  await page.getByTestId("look-dialog").waitFor()
  await pause(1700)
  await page.getByTestId("look-next").tap()
  await pause(1500)
  await page.keyboard.press("Escape")
  await pause(600)
  await page.goto(BASE + "/book?package=bridal-day", { waitUntil: "load" })
  await pause(1200)
  await page.getByTestId("next").tap()
  await pause(900)
  await page.getByTestId("day-available").first().tap()
  await pause(900)
  await page.getByTestId("next").tap()
  await pause(800)
  await page.getByTestId("time").nth(1).tap()
  for (let i = 0; i < 3; i++) { await page.getByRole("button", { name: "More people" }).tap(); await pause(350) }
  await page.getByTestId("next").tap()
  await pause(800)
  await page.locator('[data-testid="zone-option"][data-zone="east"]').tap()
  await pause(900)
  await page.getByTestId("venue").fill("Bondi, private residence")
  await page.getByTestId("next").tap()
  await pause(700)
  await page.getByLabel("Full name").pressSequentially("Ava Lindgren", { delay: 35 })
  await page.getByLabel("Email").fill("ava@example.com")
  await page.getByLabel("Mobile").fill("0491 570 222")
  await page.getByTestId("addon").first().check()
  await pause(900)
  await page.getByTestId("next").tap()
  await pause(1500)
  await page.getByTestId("pay-deposit").tap()
  await page.getByTestId("booking-confirmed").waitFor()
  await pause(2600)
  await ctx.close()
  const file = (await readdir(dir)).find((f) => f.endsWith(".webm"))
  if (file) await rename(path.join(dir, file), path.join(OUT, "walkthrough.webm"))
  await rm(dir, { recursive: true, force: true })
  console.log("  ✓ walkthrough.webm")
  fitVideo(path.join(OUT, "walkthrough.webm"), 29)
  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(OUT, "walkthrough.webm"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", path.join(OUT, "walkthrough.mp4")])
    console.log("  ✓ walkthrough.mp4")
  } catch { console.log("  - ffmpeg not found, skipped mp4") }
}

function fitVideo(file: string, maxSeconds: number) {
  try {
    const d = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim())
    console.log(`  · raw length ${d.toFixed(1)}s`)
    if (!(d > maxSeconds)) return
    const tmp = file.replace(/\.webm$/, ".fit.webm")
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-filter:v", `setpts=PTS*${(maxSeconds / d).toFixed(4)}`, "-an", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "34", "-row-mt", "1", tmp])
    execFileSync("mv", [tmp, file])
    console.log(`  ✓ walkthrough sped up ${d.toFixed(1)}s → ${maxSeconds}s`)
  } catch { console.log("  - ffmpeg/ffprobe not found, video length not adjusted") }
}

async function compose(browser: Browser) {
  console.log("compose")
  const html = pathToFileURL(path.join(ROOT, "scripts", "cover.html")).href
  const jobs: { mode: string; out: string; w: number; h: number; q?: Record<string, string> }[] = [
    { mode: "cover", out: path.join(OUT, "cover.png"), w: 1600, h: 1200 },
    { mode: "fiverr", out: path.join(OUT, "fiverr.png"), w: 1280, h: 769 },
    { mode: "og", out: path.join(ROOT, "public", "og.png"), w: 1200, h: 630 },
    { mode: "dribbble", out: path.join(OUT, "dribbble.png"), w: 1600, h: 1200 },
    { mode: "frame", out: path.join(UPWORK, "02-looks-gallery.png"), w: 1600, h: 1200, q: { shot: "desktop-look-dialog", code: "02", title: "An Instagram-style gallery with a lightbox", sub: "Filter by tag, open any post, page through with the keyboard. An Instagram Graph API adapter swaps the seed posts for the real feed." } },
    { mode: "frame", out: path.join(UPWORK, "03-date-picker.png"), w: 1600, h: 1200, q: { shot: "desktop-booking-date", code: "03", title: "A calendar that shows what's actually free", sub: "Booked dates and closed days are struck out, so brides pick a date the studio can actually take." } },
    { mode: "frame", out: path.join(UPWORK, "04-deposit-step.png"), w: 1600, h: 1200, q: { shot: "desktop-booking-deposit", code: "04", title: "Travel priced in, deposit taken online", sub: "Flat travel fees by distance, add-ons, a live total, and a 30% deposit through Stripe Checkout." } },
    { mode: "phones", out: path.join(UPWORK, "05-mobile-booking.png"), w: 1600, h: 1200, q: { shots: "mobile-booking-date,mobile-booking-where,mobile-booking-confirmed", code: "05", title: "The whole booking, on a phone", sub: "Six steps with a running quote, finishing with a pre-filled WhatsApp message to the studio." } },
    { mode: "frame", out: path.join(UPWORK, "06-admin-diary.png"), w: 1600, h: 1200, q: { shot: "desktop-admin-calendar", code: "06", title: "A diary the artist can actually run", sub: "Deposit status per booking and a blackout calendar that updates the public booking page immediately." } },
  ]
  for (const j of jobs) {
    const ctx = await browser.newContext({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    await page.goto(`${html}?${new URLSearchParams({ mode: j.mode, ...(j.q ?? {}) })}`)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => [...document.images].every((i) => i.complete))
    await page.waitForTimeout(400)
    await page.screenshot({ path: j.out })
    await ctx.close()
    console.log("  ✓", path.relative(ROOT, j.out))
  }
  await copyFile(path.join(OUT, "cover.png"), path.join(UPWORK, "01-cover.png"))
}

async function main() {
  const only = process.argv[2]
  const browser = await chromium.launch()
  await mkdir(OUT, { recursive: true })
  await mkdir(UPWORK, { recursive: true })
  if (!only || only === "screens") { await desktop(browser); await mobile(browser) }
  if (!only || only === "video") await video(browser)
  if (!only || only === "compose") await compose(browser)
  await browser.close()
}
main().catch((e) => { console.error(e); process.exit(1) })

import { expect, test } from "@playwright/test"
import { fillBooking } from "./helpers"

const pages = ["/", "/looks", "/services", "/policies", "/book", "/admin"]

for (const width of [360, 390]) {
  test(`no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    for (const p of pages) {
      await page.goto(p)
      await page.waitForLoadState("networkidle")
      const sw = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(sw, `${p} at ${width}px`).toBeLessThanOrEqual(width)
    }
  })
}

test("tap targets are at least 44px", async ({ page }) => {
  for (const p of ["/", "/looks", "/book", "/services"]) {
    await page.goto(p)
    await page.waitForLoadState("networkidle")
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("main a, main button, main input, header a, header button")]
        .filter((el) => {
          const r = el.getBoundingClientRect()
          if (r.width === 0 || el.closest("[aria-hidden='true']") || el.classList.contains("sr-only")) return false
          const block = el.closest("p, li, dd")
          if (el.tagName === "A" && block && block.textContent !== el.textContent) return false
          return r.height < 43.5 && r.width < 43.5
        })
        .map((el) => `${el.tagName} ${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)} ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`),
    )
    expect(small, p).toEqual([])
  }
})

test("mobile: menu opens and the booking flow completes", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Open menu" }).click()
  await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Services" }).click()
  await expect(page).toHaveURL(/\/services$/)
  await fillBooking(page, { pkg: "bridal-trial" })
  await page.getByTestId("pay-deposit").click()
  await expect(page.getByTestId("booking-confirmed")).toBeVisible()
  await expect(page.getByTestId("whatsapp-link")).toBeVisible()
})

import type { Page } from "@playwright/test"

/** Walks the booking flow to the deposit step, returning the chosen date and time. */
export async function fillBooking(page: Page, opts: { pkg?: string; zone?: string; people?: number } = {}) {
  await page.goto(`/book${opts.pkg ? `?package=${opts.pkg}` : ""}`)
  if (!opts.pkg) await page.getByTestId("package-option").first().click()
  else await page.getByTestId("next").click()
  const day = page.getByTestId("day-available").first()
  const date = await day.getAttribute("data-date")
  await day.click()
  await page.getByTestId("next").click()
  const time = page.getByTestId("time").first()
  const timeText = (await time.textContent())!.trim()
  await time.click()
  if (opts.people && opts.people > 1) {
    for (let i = 1; i < opts.people; i++) await page.getByRole("button", { name: "More people" }).click()
  }
  await page.getByTestId("next").click()
  if (opts.zone && opts.zone !== "studio") {
    await page.locator(`[data-testid="zone-option"][data-zone="${opts.zone}"]`).click()
    await page.getByTestId("venue").fill("Bondi, private residence")
  }
  await page.getByTestId("next").click()
  await page.getByLabel("Full name").fill("Ava Lindgren")
  await page.getByLabel("Email").fill("ava@example.com")
  await page.getByLabel("Mobile").fill("0491 570 222")
  await page.getByTestId("next").click()
  return { date: date!, time: timeText }
}

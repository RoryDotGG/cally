import {
  bestDates,
  choose,
  dayName,
  expect,
  expectSlot,
  save,
  slot,
  test,
  NEXT_SAT,
  SAT,
  SUN,
} from "./app.ts";

const pick = (page: Parameters<typeof slot>[0], date: string) =>
  page.getByRole("grid").getByRole("button", { name: dayName(date) });

test("a host and two friends settle on the date that suits everyone", async ({ person }) => {
  const host = await person();
  await host.goto("/");
  await host
    .getByRole("link", { name: /plan|event|start|find/i })
    .first()
    .click();
  await expect(host).toHaveURL(/\/new$/);
  await host.getByLabel("Your name").fill("Hana");
  await host.getByLabel("Event name").fill("Board games at mine");
  await host.getByLabel(/^Details/).fill("Bring a game you can explain.");
  await host.getByLabel(/^Place/).fill("Flat 3");
  for (const date of [SAT, SUN, NEXT_SAT]) await pick(host, date).click();
  await host.getByRole("button", { name: "Create event" }).click();
  await expect(host).toHaveURL(/\/e\/[A-Za-z0-9]+$/);
  await expect(host.getByRole("heading", { level: 1 })).toHaveText("Board games at mine");
  await expect(host.getByText("Bring a game you can explain.")).toBeVisible();
  await expect(host.getByText("Flat 3")).toBeVisible();
  await expectSlot(host, "unanswered", SAT);

  await choose(host, "Free");
  for (const date of [SAT, SUN, NEXT_SAT]) await slot(host, date).click();
  await expect(host.getByText("Unsaved changes")).toBeVisible();
  await save(host);

  const link = await host.getByLabel("Group link").inputValue();
  expect(link).toMatch(/\/e\/[A-Za-z0-9]+$/);

  const ana = await person();
  await ana.goto(link);
  await ana.getByLabel("Your name").fill("Ana");
  await choose(ana, "Free");
  await slot(ana, SAT).click();
  await choose(ana, "Maybe");
  await slot(ana, SUN).click();
  await choose(ana, "Busy");
  await slot(ana, NEXT_SAT).click();
  await save(ana);

  const ben = await person();
  await ben.goto(link);
  await ben.getByLabel("Your name").fill("Ben");
  await choose(ben, "Busy");
  await slot(ben, SAT).click();
  await choose(ben, "Free");
  await slot(ben, SUN).click();
  await slot(ben, NEXT_SAT).click();
  await save(ben);

  // Sunday suits all three. The Saturdays tie on two, so the earlier one is listed first.
  const order = [SUN, SAT, NEXT_SAT].map((date) => new RegExp(dayName(date)));
  await expect(bestDates(ben)).toHaveText(order);
  await host.reload();
  await expect(bestDates(host)).toHaveText(order);

  await bestDates(host)
    .first()
    .getByRole("button", { name: /make final/i })
    .click();
  const dialog = host.getByRole("dialog");
  if (await dialog.isVisible()) await dialog.getByRole("button", { name: /final/i }).click();
  for (const page of [host, ana, ben]) {
    if (page !== host) await page.reload();
    await expect(page.getByRole("region", { name: "Final date" })).toContainText(dayName(SUN));
    await expect(page.getByRole("button", { name: "Save" })).toBeHidden();
  }
  // The answers stay on show while the date is final.
  await expect(ana.getByText("Ben").first()).toBeVisible();

  await host.getByRole("button", { name: "Reopen" }).click();
  await expect(host.getByRole("region", { name: "Final date" })).toBeHidden();
  await ana.reload();
  await expect(ana.getByRole("region", { name: "Final date" })).toBeHidden();
  await expectSlot(ana, "maybe", SUN);
  await choose(ana, "Free");
  await slot(ana, SUN).click();
  await save(ana);
});

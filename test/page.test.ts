import { expect, it } from "vitest";
import { call, create, view } from "./client.ts";

it("puts the event's title and host in the link preview", async () => {
  const { eventId } = await create({ title: "Summer picnic", hostName: "Ada" });
  const response = await call("GET", `/e/${eventId}`);
  const page = await response.text();
  expect(response.status).toBe(200);
  expect(page).toContain("<title>Summer picnic · Cally</title>");
  expect(page).toMatch(/<meta property="og:title" content="Summer picnic · Cally"/);
  expect(page).toMatch(/<meta property="og:description" content="Ada is finding a date/);
  expect(page).toContain('<meta name="robots" content="noindex">');
  expect(page.match(/name="description"/g)).toHaveLength(1);
});

it("sends private, uncached pages with the headers of the static app", async () => {
  const { eventId } = await create();
  const { headers } = await call("GET", `/e/${eventId}`);
  expect(headers.get("Cache-Control")).toBe("no-store");
  expect(headers.get("Referrer-Policy")).toBe("no-referrer");
  expect(headers.get("X-From-Headers-File")).toBe("yes");
  expect(headers.get("ETag")).toBeNull();
});

it("escapes HTML in the title and the host's name", async () => {
  const title = `</title><script>alert("1")</script>&amp;`;
  const hostName = `"><img src=x onerror='a'>`;
  const { eventId } = await create({ title, hostName });
  const page = await (await call("GET", `/e/${eventId}`)).text();
  expect(page).not.toContain("<script>");
  expect(page).not.toContain("<img");
  expect(page).toContain("<title>&lt;/title&gt;&lt;script&gt;");
  expect(page).toContain("&amp;amp;");
  expect(page).toContain('content="&quot;&gt;&lt;img src=x onerror=&#39;a&#39;&gt; is finding');
  // The API returns the text as it was typed.
  expect((await view(eventId)).event.title).toBe(title);
});

it.each(["/e/nope", "/e/", "/e/a/b"])("serves the app at %s as not found", async (path) => {
  const response = await call("GET", path);
  const page = await response.text();
  expect(response.status).toBe(404);
  expect(page).toContain("<title>Cally</title>");
  expect(page).toContain("noindex");
});

import { Hono } from "hono";
import { routePath } from "hono/route";
import { api } from "./api.ts";
import { ApiError, errorResponse } from "./http.ts";
import type { App } from "./http.ts";
import { eventPage } from "./page.ts";

const app = new Hono<App>({ strict: false });

app.use(async (c, next) => {
  await next();
  c.res.headers.set("Referrer-Policy", "no-referrer");
  c.res.headers.set("X-Content-Type-Options", "nosniff");
});

app.route("/api", api);
app.on("GET", ["/e/:id", "/e/*"], eventPage);

app.notFound((c) => errorResponse(c, new ApiError("not_found", "Not found.")));

app.onError((error, c) => {
  if (error instanceof ApiError) return errorResponse(c, error);
  // The route pattern, not the path: links are private. Never log bodies, names or tokens.
  console.error({ operation: `${c.req.method} ${routePath(c)}`, error: error.stack });
  return errorResponse(c, new ApiError("internal", "Something went wrong. Try again."));
});

export default app;

import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

app.notFound((c) => c.json({ error: { code: "not_found", message: "Not found" } }, 404));

export default app;

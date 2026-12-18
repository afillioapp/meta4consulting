import assert from "node:assert/strict";
import app from "./dist/server/index.js";
import { local, DB } from "./local.js";
const html = await (
  await app.fetch(new Request("https://example.org/"), { DB })
).text();
assert(
  html.includes("Better tech") && html.includes("Build the Roadmap"),
);
const send = (...values) =>
  app.fetch(
    new Request("https://example.org/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
    { DB },
  );
const fields = ["Tester", "test@example.org", "Example"];
assert.equal((await send(...fields, "Hello", "")).status, 200);
assert.equal((await send(...fields, "", "2099-01-01T10:00:00Z")).status, 200);
assert.equal((await send(...fields, "", "2000-01-01")).status, 400);
assert.equal((await send(...fields, "", "")).status, 400);
assert.equal(local.prepare("SELECT count(*) n FROM enquiries").get().n, 2);
const { readFileSync } = await import("node:fs");
const logo = readFileSync("logo.svg", "utf8");
const path = logo.match(/<path d="([^"]+)"/)[1];
for (const section of ["footer"]) {
  const content = html.split("<" + section)[1].split("</" + section + ">")[0];
  assert(content.includes(path) && content.includes('stroke="currentColor"'));
}
assert(html.includes("mailto:info@metafourconsulting.ca"));
assert(
  html.includes(
    encodeURIComponent("60 Grandton Ave, Richmond Hill, Ontario, Canada"),
  ),
);

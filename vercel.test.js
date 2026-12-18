import assert from "node:assert/strict";
import { toPg } from "./neon.js";
import api from "./api/index.js";
assert.equal(toPg("VALUES(?,?,?)"), "VALUES($1,$2,$3)");
for (const [route, name] of Object.entries(
  JSON.parse((await import("node:fs")).readFileSync("pages.json", "utf8")),
)) {
  const res = await api.fetch(new Request("https://example.org" + route));
  assert.equal(res.status, 200);
  assert(
    (await res.text()).includes(
      route === "/"
        ? "<title>Metafour |"
        : "<title>" + name + " | Metafour</title>",
    ),
  );
}
for (const path of ["/tower", "/studies/afflatus.pdf", "/studies/protown.png"])
  assert.equal(
    (await api.fetch(new Request("https://example.org" + path))).status,
    200,
  );
assert.equal(
  (await api.fetch(new Request("https://example.org/nope"))).status,
  404,
);
console.log("Verified the Vercel entry point serves all routes and assets.");

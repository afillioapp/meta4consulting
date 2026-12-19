import { JSDOM } from "jsdom";
import assert from "node:assert/strict";
import worker from "./dist/server/index.js";
const page = await (
  await worker.fetch(new Request("https://example.org/"), {})
).text();
const { window: w } = new JSDOM(page, {
  url: "https://example.org",
  pretendToBeVisual: true,
  runScripts: "outside-only",
});
w.IntersectionObserver = w.ResizeObserver = class {
  observe() {}
  disconnect() {}
};
w.matchMedia = () => ({ matches: true });
w.HTMLCanvasElement.prototype.getContext = () => null;
const doc = w.document;
assert.equal(doc.querySelectorAll("#top .heroDust g").length, 3);
assert.equal(doc.querySelectorAll("#approach .heroDust").length, 0);
const hero = doc.querySelector("#top .world");
const host = doc.querySelector("#approach .world");
for (const host of [hero, doc.querySelector("#approach .world")])
  Object.defineProperties(host, {
    clientWidth: { value: 480 },
    clientHeight: { value: 260 },
  });
const stages = [...doc.querySelectorAll(".stage")];
stages.forEach(
  (el, i) =>
    (el.getBoundingClientRect = () => ({ top: i * 200 + 350 - w.scrollY })),
);
w.eval(doc.querySelector("script").textContent);
const wait = () => new Promise((ok) => setTimeout(ok, 80));
await wait();
const previews = new Set();
for (const index of [0, 1, 2, 0]) {
  await wait();
  assert.equal(
    doc
      .querySelectorAll("#top .picker button")
      [index].getAttribute("aria-pressed"),
    "true",
  );
  assert(hero.querySelector("path"));
  previews.add(hero.innerHTML);
  hero.click();
}
assert.equal(previews.size, 3);
const graphics = new Set();
for (const i of [3, 0, 5, 2, 1, 4]) {
  stages[i].click();
  await wait();
  w.dispatchEvent(new w.Event("scroll"));
  await wait();
  assert.equal(stages[i].getAttribute("aria-pressed"), "true");
  assert(host.querySelectorAll("path").length > 0);
  graphics.add(host.innerHTML);
}
assert.equal(graphics.size, 6);
host.click();
await wait();
assert.equal(stages[5].getAttribute("aria-pressed"), "true");
w.scrollY = 420;
w.dispatchEvent(new w.Event("scroll"));
await wait();
assert.equal(stages[2].getAttribute("aria-pressed"), "true");
for (const img of doc.images) {
  const res = await worker.fetch(new Request(img.src), {});
  assert.equal(res.status, 200);
}
const diagrams = new Set();
for (const row of doc.querySelectorAll("#challenges button.row")) {
  row.click();
  await wait();
  const svg = doc.querySelector("#challenges .plot");
  assert(svg.querySelector(".floatTile"));
  diagrams.add(svg.querySelector(".signal").getAttribute("d"));
}
assert.equal(diagrams.size, 4);
assert(
  !page.includes("transparent 0.9px") && !page.includes("transparent 1px"),
);
const dialog = doc.querySelector("#pages");
dialog.showModal ??= () => dialog.setAttribute("open", "");
dialog.close ??= () => {
  dialog.removeAttribute("open");
  dialog.dispatchEvent(new w.Event("close"));
};
doc.querySelector("header > button").click();
await wait();
assert(dialog.open);
dialog.querySelector("button").click();
await wait();
assert(!dialog.open);
assert.equal(doc.querySelectorAll(".railLogos > div").length, 6);
assert.equal(doc.querySelector(".exploreNotch a").hash, "#challenges");
assert(doc.getElementById("challenges"));
assert(!doc.querySelector(".localIntro"));
const toggle = doc.querySelector("header > button");
for (const top of [620, -50, 620]) {
  doc.querySelector(".exploreNotch").getBoundingClientRect = () => ({ top });
  w.dispatchEvent(new w.Event("scroll"));
  await wait();
  assert.equal(toggle.dataset.hero, String(top > 0));
}
const buttons = [...doc.querySelectorAll(".studyList button")];
assert.equal(buttons.length, 5);
assert.equal(buttons[0].getAttribute("aria-expanded"), "true");
buttons[0].click(); // an open case study closes again
await wait();
assert.equal(doc.querySelectorAll(".study:not([hidden])").length, 0);
for (const button of buttons) {
  button.click();
  await wait();
  const active = doc.querySelectorAll(".study:not([hidden])");
  assert.equal(active.length, 1);
  assert.equal(active[0].id, button.getAttribute("aria-controls"));
  assert.equal(button.getAttribute("aria-expanded"), "true");
  const logo = active[0].querySelector(".studyLogo img");
  const slug = active[0].id.slice("case-".length);
  assert.equal(new URL(logo.src).pathname, "/studies/" + slug + ".png");
  assert.equal(logo.alt, button.querySelector("strong").textContent + " logo");
  const image = await worker.fetch(new Request(logo.src), {});
  assert.equal(image.headers.get("content-type"), "image/png");
  assert.deepEqual(
    Buffer.from(await image.arrayBuffer()),
    (await import("node:fs")).readFileSync("studies/" + slug + ".png"),
  );
  const url = logo.closest("a").href;
  assert.equal(url, active[0].querySelector(".studyLinks a").href);
  if (!url.endsWith(".pdf")) continue; // case without a PDF links to the client site
  const pdf = await worker.fetch(new Request(url), {});
  assert.equal(pdf.headers.get("content-type"), "application/pdf");
  assert.deepEqual(
    Buffer.from(await pdf.arrayBuffer()),
    (await import("node:fs")).readFileSync(new URL(url).pathname.slice(1)),
  );
}
w.close();
console.log(
  "Verified six distinct illustrations, click selection, scrolling and image routes.",
);
const routes = JSON.parse(
  (await import("node:fs")).readFileSync("pages.json", "utf8"),
);
const menuPaths = ["/", "/services", "/how-we-work", "/about", "/contact"];
for (const [route, title] of Object.entries(routes)) {
  const url = "https://example.org" + route;
  const res = await worker.fetch(new Request(url), {});
  assert.equal(res.status, 200);
  const { window } = new JSDOM(await res.text(), { url });
  const pageDoc = window.document;
  assert.equal(
    pageDoc.querySelector("header > button").dataset.hero,
    String(route === "/"),
  );
  if (route === "/" || route === "/about")
    assert.equal(
      pageDoc.querySelectorAll("#about .principleTitle > svg").length,
      3,
    );
  assert.equal(pageDoc.querySelectorAll("main h1").length, 1);
  assert.equal(
    pageDoc.querySelectorAll("main section").length,
    route === "/" ? 9 : route === "/in-practice" ? 3 : 1,
  );
  assert.equal(
    pageDoc.querySelector('nav [aria-current="page"]')?.textContent,
    menuPaths.includes(route) ? title : undefined,
  );
  assert.deepEqual(
    Array.from(pageDoc.querySelectorAll("nav a"), (a) => a.pathname),
    menuPaths,
  );
  window.close();
}
const practice = new JSDOM(
  await (
    await worker.fetch(new Request("https://example.org/in-practice"), {})
  ).text(),
).window.document;
assert.equal(practice.querySelectorAll("#innovation .row").length, 3);
assert.deepEqual(
  Array.from(
    practice.querySelectorAll(".ecosystem > div"),
    (d) => d.textContent,
  ),
  ["Zoho", "QuickBooks", "AWS", "OpenAI", "Slack", "Jira"],
);
assert.equal(practice.querySelectorAll(".ecosystem svg path").length, 6);
console.log("Verified all seven routes and their navigation links.");
const sample = new JSDOM(page, {
  url: "https://example.org/?preview=partners",
  pretendToBeVisual: true,
  runScripts: "outside-only",
});
const sw = sample.window;
sw.IntersectionObserver = sw.ResizeObserver = w.ResizeObserver;
sw.matchMedia = () => ({ matches: true });
sw.HTMLCanvasElement.prototype.getContext = () => null;
sw.eval(sw.document.querySelector("script").textContent);
await new Promise((resolve) => setTimeout(resolve, 300));
assert.equal(
  sw.document.querySelector(".railLabel").textContent,
  "Sample partners",
);
assert.equal(sw.document.querySelectorAll(".railLogos > div").length, 6);
sw.close();

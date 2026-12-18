import fs from "node:fs";
import { build } from "esbuild";
const bundle = async (entry) =>
  (
    await build({
      entryPoints: [entry],
      bundle: true,
      minify: true,
      write: false,
      loader: { ".woff": "dataurl", ".woff2": "dataurl" },
      jsx: "automatic",
      define: { "process.env.NODE_ENV": '"production"' },
    })
  ).outputFiles[0].text;
await build({
  entryPoints: ["app.tsx"],
  bundle: true,
  platform: "node",
  packages: "external",
  jsx: "automatic",
  format: "esm",
  outfile: "dist/render.mjs",
});
const { default: App } = await import("./dist/render.mjs");
const { renderToString } = await import("react-dom/server");
const { createElement } = await import("react");
const routes = JSON.parse(fs.readFileSync("pages.json", "utf8"));
const markup = Object.fromEntries(
  Object.entries(routes).map(([route, name]) => [
    route,
    { name, body: renderToString(createElement(App, { route })) },
  ]),
);
fs.unlinkSync("dist/render.mjs");
const photos = Object.fromEntries(
  fs
    .readdirSync("photos")
    .sort()
    .map((path, i) => [
      ["/tower", "/office", "/toronto", "/factory", "/inventory"][i],
      fs.readFileSync("photos/" + path, "base64"),
    ]),
);
for (const file of fs.readdirSync("studies"))
  photos["/studies/" + file] = fs.readFileSync("studies/" + file, "base64");
const page = `<!doctype html><html lang="en-CA"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Metafour | Digital Strategy & Technology Advisory in Ontario</title><meta name="description" content="Independent advice for growing businesses in Ontario. Improve processes, compare business systems and plan your digital investments."><style>${await bundle("style.css")}</style><body style="margin:0"><div id="root"><!--content--></div><script>${await bundle("app.tsx")}</script></body></html>`;
fs.mkdirSync("dist/server", { recursive: true });
fs.cpSync(".openai", "dist/.openai", { recursive: true });
fs.writeFileSync(
  "dist/server/index.js",
  "const photos=" +
    JSON.stringify(photos) +
    ";const routes=" +
    JSON.stringify(markup) +
    ";const page=" +
    JSON.stringify(page) +
    ";" +
    fs.readFileSync("worker.js", "utf8"),
);

// Vercel entry point: serves the unchanged Worker build (pages, images, PDFs).
// No database here: the contact form uses the visitor's email app, so only GET/HEAD are served.
import worker from "../dist/server/index.js";
export default {
  fetch: (req) =>
    ["GET", "HEAD"].includes(req.method)
      ? worker.fetch(req, {})
      : new Response(null, { status: 405 }),
};

// Vercel entry point: runs the unchanged Cloudflare Worker build, with Neon standing in for D1.
import worker from "../dist/server/index.js";
import { DB } from "../neon.js";
export default { fetch: (req) => worker.fetch(req, { DB }) };

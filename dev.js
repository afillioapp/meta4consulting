import http from "node:http";
import worker from "./dist/server/index.js";
import {local, DB} from "./local.js";
http
  .createServer(async (r, s) => {
    const res = await worker.fetch(
      new Request((r.headers.origin || "http://" + r.headers.host) + r.url, {
        method: r.method,
        headers: r.headers,
        body: r.method === "POST" ? r : undefined,
        duplex: "half",
      }),
      { DB },
    );
    s.writeHead(res.status, Object.fromEntries(res.headers));
    s.end(Buffer.from(await res.arrayBuffer()));
  })
  .listen(
    Number(
      process.env.PORT || process.argv[process.argv.indexOf("--port") + 1],
    ) || 3000,
    "0.0.0.0",
  );

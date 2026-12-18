export default {
  async fetch(req, { DB }) {
    const url = new URL(req.url);
    if (Object.hasOwn(photos, url.pathname))
      return new Response(
        Uint8Array.from(atob(photos[url.pathname]), (c) => c.charCodeAt(0)),
        {
          headers: {
            "Content-Type": url.pathname.endsWith(".pdf")
              ? "application/pdf"
              : url.pathname.endsWith(".png") ? "image/png" : "image/jpeg",
            "Cache-Control": "public,max-age=86400",
          },
        },
      );
    const route = url.pathname.replace(/\/$/, "") || "/";
    if (["GET", "HEAD"].includes(req.method) && Object.hasOwn(routes, route)) {
      const { name, body } = routes[route];
      const rendered = page.replace("<!--content-->", () => body);
      return new Response(
        route === "/"
          ? rendered
          : rendered.replace(
              /<title>.*?<\/title>/,
              "<title>" + name + " | Metafour</title>",
            ),
        {
          headers: { "Content-Type": "text/html;charset=utf-8" },
        },
      );
    }
    if (url.pathname != "/contact" || req.method !== "POST")
      return new Response(null, { status: 404 });
    const fail = () => new Response(null, { status: 400 });
    if (req.headers.get("origin") && req.headers.get("origin") !== url.origin)
      return fail();
    if (
      req.headers.get("content-type") !== "application/json" ||
      Number(req.headers.get("content-length")) > 20000
    )
      return fail();
    const data = await req.json().catch(() => null);
    if (
      !Array.isArray(data) ||
      data.length !== 5 ||
      data.some(
        (v, i) =>
          typeof v !== "string" ||
          v.length > (i === 3 ? 3000 : 160) ||
          (!v.trim() && i < 3),
      ) ||
      !/^\S+@\S+\.\S+$/.test(data[1]) ||
      (!data[4] && !data[3].trim()) ||
      (data[4] && !(Date.parse(data[4]) > Date.now()))
    )
      return fail();
    await DB.prepare(
      "CREATE TABLE IF NOT EXISTS enquiries (name TEXT,email TEXT,company TEXT,message TEXT,preferred_utc TEXT,created TEXT DEFAULT CURRENT_TIMESTAMP)",
    ).run();
    await DB.prepare(
      "INSERT INTO enquiries(name,email,company,message,preferred_utc) VALUES(?,?,?,?,?)",
    )
      .bind(...data)
      .run();
    return Response.json({ saved: true });
  },
};

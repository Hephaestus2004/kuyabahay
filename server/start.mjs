import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { handleCms } from "./cmsApi.mjs";

const root = resolve("dist");
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".ico": "image/x-icon",
};
const port = Number(process.env.PORT || 4173);
const host = "127.0.0.1";

createServer(async (request, response) => {
  if (await handleCms(request, response)) return;
  try {
    const pathname = decodeURIComponent(
      new URL(request.url || "/", "http://localhost").pathname,
    );
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      response.writeHead(404, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      response.end(
        JSON.stringify({ error: "API route unavailable in local preview" }),
      );
      return;
    }
    const target = resolve(join(root, pathname.replace(/^\/+/, "")));
    if (target !== root && !target.startsWith(root + sep)) {
      response.writeHead(403).end();
      return;
    }
    let path = target;
    try {
      if (!(await stat(path)).isFile()) path = join(root, "index.html");
    } catch {
      path = join(root, "index.html");
    }
    const file = await readFile(path);
    response.writeHead(200, {
      "Content-Type": contentTypes[extname(path)] || "application/octet-stream",
    });
    response.end(file);
  } catch {
    response.writeHead(500).end("Server error");
  }
}).listen(port, host, () =>
  console.log(`Kuya Bahay preview: http://${host}:${port}`),
);
